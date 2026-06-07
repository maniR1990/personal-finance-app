import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  CategoryItemPatch,
  GoalCompleteInput,
  GoalCreateInput,
  GoalUpdateInput,
  IncomeUpdateInput,
} from "@personalfinance/core";
import type { BudgetCategory, BudgetItem, MonthlyPlan } from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import { newObjectId } from "../../shared/utils/object-id";
import {
  cloneCategories,
  findItemInPlan,
} from "../../shared/utils/plan-embed";
import {
  formatPlanMonthLabel,
  parsePlanMonthYear,
  planIdToMonthString,
} from "../../shared/utils/plan-month-year";
import { CategoryService } from "../categories/category.service";
import { GoalContributionSeeder } from "../goal-contributions/goal-contribution.seeder";
import { GoalAuditService } from "../goal-audit/goal-audit.service";
import { AUDITABLE_FIELDS } from "../goal-audit/goal-audit.constants";
import { SEEDABLE_FREQUENCIES, GOAL_CATEGORY_TYPES } from "../goal-contributions/goal-contribution.constants";

@Injectable()
export class PlanService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categories: CategoryService,
    private readonly seeder: GoalContributionSeeder,
    private readonly audit: GoalAuditService,
  ) {}

  async listHistory(months: number, throughMonth?: string) {
    const plans = await this.prisma.monthlyPlan.findMany({
      select: {
        id: true,
        totalIncome: true,
        totalExpense: true,
        isAudited: true,
        transactions: { select: { type: true, amount: true } },
      },
    });

    const throughDate = throughMonth ? parsePlanMonthYear(throughMonth) : null;

    const enriched = plans
      .map((plan) => {
        const incomeFromTx = plan.transactions
          .filter((t) => t.type === "INCOME")
          .reduce((s, t) => s + t.amount, 0);
        const expenseFromTx = plan.transactions
          .filter((t) => t.type === "EXPENSE")
          .reduce((s, t) => s + t.amount, 0);
        return {
          monthYear: plan.id,
          monthLabel: formatPlanMonthLabel(plan.id),
          totalIncome: incomeFromTx > 0 ? incomeFromTx : plan.totalIncome,
          totalExpense: expenseFromTx > 0 ? expenseFromTx : plan.totalExpense,
          isAudited: plan.isAudited,
          sortKey: parsePlanMonthYear(plan.id)?.getTime() ?? 0,
        };
      })
      .filter((p) => {
        if (!throughDate) return true;
        const d = parsePlanMonthYear(p.monthYear);
        return d != null && d.getTime() <= throughDate.getTime();
      })
      .sort((a, b) => a.sortKey - b.sortKey);

    return enriched.slice(-months).map(({ sortKey: _s, ...row }) => row);
  }

  async getBoot(monthYear: string) {
    // Templates must be resolved before the upsert so the `create` path can
    // embed category snapshots. They also drive `categoryDefaults` for the UI.
    const templates = await this.categories.list();

    const seedCategories: BudgetCategory[] = templates.map((t) => ({
      id: newObjectId(),
      name: t.name,
      type: t.type as BudgetCategory["type"],
      carryForwardBalance: 0,
      items: t.defaultItems.map((item) => ({
        id: newObjectId(),
        name: item.name,
        plannedAmount: item.plannedAmount,
        frequency: "MONTHLY" as BudgetItem["frequency"],
        isAuto: false,
        targetAmount: null,
        targetDate: null,
        currentAmount: null,
        status: "ACTIVE" as BudgetItem["status"],
        notes: null,
        expenseGroups: ((item.expenseGroups as { name: string; plannedAmount: number }[] | undefined) ?? []).map((g) => ({
          id: newObjectId(),
          name: g.name,
          plannedAmount: g.plannedAmount,
        })),
        billingSchedule: null,
        fundedByAccountId: null,
      })),
    }));

    let [plan, accounts] = await Promise.all([
      this.prisma.monthlyPlan.upsert({
        where: { id: monthYear },
        create: {
          id: monthYear,
          totalIncome: 220000,
          totalExpense: 0,
          isAudited: false,
          categories: seedCategories,
        },
        update: {},
        include: { transactions: { orderBy: { entryDate: "desc" } } },
      }),
      this.prisma.account.findMany({ orderBy: { name: "asc" } }),
    ]);

    // Backfill existing plans created before category seeding was introduced
    if (plan.categories.length === 0) {
      plan = await this.prisma.monthlyPlan.update({
        where: { id: monthYear },
        data: { categories: seedCategories },
        include: { transactions: { orderBy: { entryDate: "desc" } } },
      });
    }

    // Backfill new categories added to the catalog after this plan was created
    const existingNames = new Set(plan.categories.map((c) => c.name));
    const missingCategories = seedCategories.filter((c) => !existingNames.has(c.name));
    if (missingCategories.length > 0) {
      plan = await this.prisma.monthlyPlan.update({
        where: { id: monthYear },
        data: { categories: [...(plan.categories as BudgetCategory[]), ...missingCategories] },
        include: { transactions: { orderBy: { entryDate: "desc" } } },
      });
    }

    const categoryDefaults = Object.fromEntries(
      templates.map((t) => [
        t.slug,
        {
          name: t.name,
          plannedTotal: t.defaultItems.reduce((s, i) => s + i.plannedAmount, 0),
          items: t.defaultItems.map((i) => ({
            name: i.name,
            plannedAmount: i.plannedAmount,
          })),
        },
      ]),
    );

    // plan.totalIncome is the source of truth (set via PATCH /income).
    // The salary suggestion feature (GET /salary-suggestion) handles auto-detection.
    const derivedPlan = plan;

    const trackedGoals = await this.prisma.goalDetail.findMany({
      where: { isTracked: true },
      select: { itemId: true },
    });

    return {
      plan: derivedPlan,
      accounts,
      categoryDefaults,
      trackedGoalItemIds: trackedGoals.map((g) => g.itemId),
    };
  }

  async addGoal(monthYear: string, input: GoalCreateInput) {
    const plan = await this.requirePlan(monthYear);
    const categories = cloneCategories(plan.categories);
    const cat = categories.find((c) => c.id === input.categoryId);
    if (!cat) {
      throw new NotFoundException(`Category ${input.categoryId} not found`);
    }

    const goal: BudgetItem = {
      id: newObjectId(),
      name: input.name,
      plannedAmount: input.plannedAmount,
      frequency: input.frequency,
      isAuto: input.isAuto,
      targetAmount: input.targetAmount,
      targetDate: input.targetDate ?? null,
      currentAmount: input.currentAmount,
      status: "DRAFT",
      notes: input.notes ?? null,
      expenseGroups: [],
      billingSchedule: null,
      fundedByAccountId: null,
    };

    cat.items = [...cat.items, goal];

    const [updatedPlan] = await Promise.all([
      this.prisma.monthlyPlan.update({
        where: { id: monthYear },
        data: { categories },
      }),
      this.prisma.goalDetail.upsert({
        where: { itemId: goal.id },
        create: { itemId: goal.id, isTracked: true },
        update: { isTracked: true },
      }),
    ]);

    return updatedPlan;
  }

  async completeGoal(itemId: string, input: GoalCompleteInput) {
    const located = await this.locateItem(itemId);
    const categories = cloneCategories(located.plan.categories);
    const cat = categories[located.categoryIndex];
    const item = cat?.items[located.itemIndex];
    if (!cat || !item) {
      throw new NotFoundException(`Goal ${itemId} not found`);
    }

    item.status = "COMPLETED";
    item.notes = [
      item.notes,
      `Completed; actual spent: ${input.actual_amount_spent}`,
    ]
      .filter(Boolean)
      .join(" | ");

    return this.prisma.monthlyPlan.update({
      where: { id: located.plan.id },
      data: { categories },
    });
  }

  async markAudited(monthYear: string) {
    await this.requirePlan(monthYear);
    return this.prisma.monthlyPlan.update({
      where: { id: monthYear },
      data: { isAudited: true },
    });
  }

  async updateGoal(itemId: string, input: GoalUpdateInput) {
    const located = await this.locateItem(itemId);
    const categories = cloneCategories(located.plan.categories);
    const item = categories[located.categoryIndex]?.items[located.itemIndex];
    if (!item) {
      throw new NotFoundException(`Goal ${itemId} not found`);
    }
    if (item.status !== "ACTIVE" && item.status !== "DRAFT") {
      throw new BadRequestException("Only active or draft goals can be edited");
    }

    if (input.name !== undefined) item.name = input.name;
    if (input.plannedAmount !== undefined && input.plannedAmount !== item.plannedAmount) {
      const oldValue = String(item.plannedAmount);
      item.plannedAmount = input.plannedAmount;
      this.audit.write({
        goalId: itemId,
        field: AUDITABLE_FIELDS.PLANNED_AMOUNT,
        oldValue,
        newValue: String(input.plannedAmount),
      }).catch(() => {
        // Non-critical: audit failure does not block the update
      });
    } else if (input.plannedAmount !== undefined) {
      item.plannedAmount = input.plannedAmount;
    }
    if (input.targetAmount !== undefined) item.targetAmount = input.targetAmount;
    if (input.targetDate !== undefined) item.targetDate = input.targetDate;
    if (input.currentAmount !== undefined) item.currentAmount = input.currentAmount;
    if (input.frequency !== undefined) item.frequency = input.frequency;
    if (input.isAuto !== undefined) item.isAuto = input.isAuto;
    if (input.notes !== undefined) item.notes = input.notes;

    return this.prisma.monthlyPlan.update({
      where: { id: located.plan.id },
      data: { categories },
    });
  }

  async deleteGoal(itemId: string) {
    const located = await this.locateItem(itemId);
    const linkedCount = await this.prisma.transaction.count({
      where: { budgetItemId: itemId },
    });
    if (linkedCount > 0) {
      throw new ConflictException(
        "Goal has ledger transactions; cancel the goal instead of deleting",
      );
    }

    const categories = cloneCategories(located.plan.categories);
    const cat = categories[located.categoryIndex];
    if (!cat) {
      throw new NotFoundException(`Goal ${itemId} not found`);
    }

    const item = cat.items[located.itemIndex];
    if (!item) {
      throw new NotFoundException(`Goal ${itemId} not found`);
    }
    if (item.status !== "ACTIVE" && item.status !== "DRAFT") {
      throw new BadRequestException("Only active or draft goals can be deleted");
    }

    cat.items = cat.items.filter((i) => i.id !== itemId);

    return this.prisma.monthlyPlan.update({
      where: { id: located.plan.id },
      data: { categories },
    });
  }

  async revertToDraft(itemId: string) {
    const located = await this.locateItem(itemId);
    const categories = cloneCategories(located.plan.categories);
    const item = categories[located.categoryIndex]?.items[located.itemIndex];
    if (!item) throw new NotFoundException(`Goal ${itemId} not found`);
    if (item.status !== "ACTIVE") {
      throw new BadRequestException("Only active goals can be moved back to draft");
    }

    item.status = "DRAFT";
    item.plannedAmount = 0;

    const totalExpense = categories
      .filter((c) => c.type !== "INVESTMENT")
      .flatMap((c) => c.items)
      .filter((i) => i.status === "ACTIVE")
      .reduce((s, i) => s + i.plannedAmount, 0);

    return this.prisma.monthlyPlan.update({
      where: { id: located.plan.id },
      data: { categories, totalExpense },
    });
  }

  async abandonGoal(itemId: string) {
    const located = await this.locateItem(itemId);
    const categories = cloneCategories(located.plan.categories);
    const item = categories[located.categoryIndex]?.items[located.itemIndex];
    if (!item) {
      throw new NotFoundException(`Goal ${itemId} not found`);
    }

    item.status = "ABANDONED";

    return this.prisma.monthlyPlan.update({
      where: { id: located.plan.id },
      data: { categories },
    });
  }

  async activateGoal(itemId: string) {
    const located = await this.locateItem(itemId);
    const categories = cloneCategories(located.plan.categories);
    const item = categories[located.categoryIndex]?.items[located.itemIndex];
    if (!item) throw new NotFoundException(`Goal ${itemId} not found`);
    if (item.status !== "DRAFT") {
      throw new BadRequestException("Only draft goals can be activated");
    }

    // Calculate pace at activation time using current target & timeline
    let pace = 0;
    if (item.targetAmount && item.targetDate) {
      const now = new Date();
      const target = new Date(item.targetDate);
      const monthsLeft =
        (target.getFullYear() - now.getFullYear()) * 12 +
        (target.getMonth() - now.getMonth());
      if (monthsLeft > 0) {
        const remaining = item.targetAmount - (item.currentAmount ?? 0);
        pace = Math.ceil(remaining / monthsLeft);
      }
    }

    item.status = "ACTIVE";
    item.plannedAmount = pace;

    const totalExpense = categories
      .filter((c) => c.type !== "INVESTMENT")
      .flatMap((c) => c.items)
      .filter((i) => i.status === "ACTIVE")
      .reduce((s, i) => s + i.plannedAmount, 0);

    const updatedPlan = await this.prisma.monthlyPlan.update({
      where: { id: located.plan.id },
      data: { categories, totalExpense },
    });

    // Seed a contribution for the current month if the goal is MONTHLY
    const cat = updatedPlan.categories
      .flatMap((c) => (GOAL_CATEGORY_TYPES as readonly string[]).includes(c.type) ? [c] : [])
      .find((c) => c.items.some((i) => i.id === itemId));

    if (cat && (SEEDABLE_FREQUENCIES as readonly string[]).includes(item.frequency) && pace > 0) {
      const month = planIdToMonthString(located.plan.id);
      if (month) {
        this.seeder.seedOne(itemId, month, pace).catch(() => {
          // Non-critical: catchup seeder will retry on next startup
        });
      }
    }

    return updatedPlan;
  }

  async updateIncome(monthYear: string, input: IncomeUpdateInput) {
    return this.prisma.monthlyPlan.upsert({
      where: { id: monthYear },
      create: {
        id: monthYear,
        totalIncome: input.totalIncome,
        totalExpense: 0,
        isAudited: false,
        categories: [],
      },
      update: { totalIncome: input.totalIncome },
    });
  }

  async patchCategoryItems(
    monthYear: string,
    slug: string,
    items: CategoryItemPatch[],
  ) {
    const template = await this.categories.get(slug);

    const plan = await this.requirePlan(monthYear);
    const categories = cloneCategories(plan.categories);

    const templateNameLower = template.name.toLowerCase();
    let cat = categories.find((c) => c.name.toLowerCase() === templateNameLower);

    if (!cat) {
      const newCat: BudgetCategory = {
        id: newObjectId(),
        name: template.name,
        type: template.type as BudgetCategory["type"],
        carryForwardBalance: 0,
        items: [],
      };
      categories.push(newCat);
      cat = newCat;
    }

    cat.items = items.map((item) => {
      const existing = cat!.items.find((i) => i.id === item.id);
      return {
        id: item.id ?? newObjectId(),
        name: item.name,
        plannedAmount: item.plannedAmount,
        frequency: existing?.frequency ?? ("MONTHLY" as BudgetItem["frequency"]),
        isAuto: existing?.isAuto ?? false,
        targetAmount: existing?.targetAmount ?? null,
        targetDate: existing?.targetDate ?? null,
        currentAmount: existing?.currentAmount ?? null,
        status: existing?.status ?? ("ACTIVE" as BudgetItem["status"]),
        notes: existing?.notes ?? null,
        expenseGroups: (item.expenseGroups ?? []).map((g) => ({
          id: g.id ?? newObjectId(),
          name: g.name,
          plannedAmount: g.plannedAmount,
        })),
        billingSchedule: (() => {
          const s = item.billingSchedule !== undefined ? item.billingSchedule : (existing?.billingSchedule ?? null);
          if (s == null) return null;
          return { ...s, anchorMonth: s.anchorMonth ?? null };
        })(),
        fundedByAccountId: item.fundedByAccountId !== undefined ? item.fundedByAccountId : (existing?.fundedByAccountId ?? null),
      };
    });

    const totalExpense = categories
      .filter((c) => c.type !== "INVESTMENT")
      .flatMap((c) => c.items)
      .filter((i) => i.status === "ACTIVE")
      .reduce((s, i) => s + i.plannedAmount, 0);

    return this.prisma.monthlyPlan.update({
      where: { id: plan.id },
      data: { categories, totalExpense },
    });
  }

  async deletePlanCategory(monthYear: string, categoryId: string) {
    const plan = await this.requirePlan(monthYear);
    const categories = cloneCategories(plan.categories);
    const idx = categories.findIndex((c) => c.id === categoryId);
    if (idx === -1) {
      throw new NotFoundException(`Category ${categoryId} not found in plan ${monthYear}`);
    }
    categories.splice(idx, 1);
    return this.prisma.monthlyPlan.update({
      where: { id: plan.id },
      data: { categories },
    });
  }

  private async requirePlan(monthYear: string): Promise<MonthlyPlan> {
    const plan = await this.prisma.monthlyPlan.findUnique({
      where: { id: monthYear },
    });
    if (!plan) {
      throw new NotFoundException(`Monthly plan ${monthYear} not found`);
    }
    return plan;
  }

  private async locateItem(itemId: string) {
    const plans = await this.prisma.monthlyPlan.findMany();
    for (const plan of plans) {
      const hit = findItemInPlan(plan, itemId);
      if (hit) {
        return { plan, ...hit };
      }
    }
    throw new NotFoundException(`Goal item ${itemId} not found in any plan`);
  }
}
