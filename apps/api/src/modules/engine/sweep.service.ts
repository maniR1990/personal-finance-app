import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "crypto";
import type {
  SurplusSweepInput,
  SurplusSweepResult,
  SweepUndoInput,
  SweepUndoResult,
} from "@personalfinance/core";
import { PrismaService } from "../../config/prisma.service";
import { cloneCategories } from "../../shared/utils/plan-embed";
import { roundMoney } from "../../shared/utils/money";

const SWEEP_TARGET_KEYWORDS = ["emergency", "surplus", "buffer", "reserve", "contingency"];

type SweepLogData = {
  id: string;
  sweptAt: Date;
  undoneAt: Date | null;
  totalSwept: number;
  destinationType: string;
  destinationId: string | null;
  destinationName: string | null;
  breakdown: { itemId: string; itemName: string; amount: number }[];
};

@Injectable()
export class SweepService {
  constructor(private readonly prisma: PrismaService) {}

  async sweep(input: SurplusSweepInput): Promise<SurplusSweepResult> {
    const plan = await this.prisma.monthlyPlan.findUnique({
      where: { id: input.month },
      include: { transactions: true },
    });
    if (!plan) throw new NotFoundException(`Plan ${input.month} not found`);
    if (plan.isAudited) {
      throw new BadRequestException(`Plan ${input.month} is audited and cannot be modified`);
    }

    // Build spent totals per budget item
    const spentByItemId = new Map<string, number>();
    for (const tx of plan.transactions) {
      if (tx.type !== "EXPENSE" || !tx.budgetItemId) continue;
      spentByItemId.set(tx.budgetItemId, roundMoney((spentByItemId.get(tx.budgetItemId) ?? 0) + tx.amount));
    }

    // Calculate surplus from EXPENSE categories
    type BreakdownRow = SurplusSweepResult["breakdown"][number];
    const breakdown: BreakdownRow[] = [];
    const logBreakdown: { itemId: string; itemName: string; amount: number }[] = [];
    let totalSurplus = 0;

    for (const cat of plan.categories) {
      if (cat.type !== "EXPENSE") continue;
      for (const item of cat.items) {
        if (item.status !== "ACTIVE") continue;
        const spent = spentByItemId.get(item.id) ?? 0;
        const surplus = roundMoney(item.plannedAmount - spent);
        if (surplus > 0) {
          breakdown.push({ categoryName: cat.name, itemName: item.name, planned: item.plannedAmount, spent, surplus });
          logBreakdown.push({ itemId: item.id, itemName: item.name, amount: surplus });
          totalSurplus = roundMoney(totalSurplus + surplus);
        }
      }
    }

    if (totalSurplus <= 0) {
      return { month: input.month, totalSwept: 0, destinationType: "none", breakdown: [] };
    }

    const categories = cloneCategories(plan.categories);
    const sweptAt = new Date();
    const logId = randomUUID();
    const existingLogs = (plan.sweepLogs as unknown as SweepLogData[]) ?? [];

    // 3a: Explicit destination item
    if (input.destinationItemId) {
      for (const cat of categories) {
        const item = cat.items.find((i) => i.id === input.destinationItemId);
        if (item) {
          item.currentAmount = roundMoney((item.currentAmount ?? 0) + totalSurplus);
          await this.prisma.monthlyPlan.update({
            where: { id: plan.id },
            data: {
              categories,
              sweepLogs: [
                ...existingLogs,
                { id: logId, sweptAt, undoneAt: null, totalSwept: totalSurplus, destinationType: "item", destinationId: item.id, destinationName: item.name, breakdown: logBreakdown },
              ],
            },
          });
          return { month: input.month, totalSwept: totalSurplus, destinationType: "item", destinationName: item.name, breakdown };
        }
      }
      throw new NotFoundException(`Destination item ${input.destinationItemId} not found in plan ${input.month}`);
    }

    // 3b: Auto-detect SINKING_FUND item by keyword
    for (const cat of categories) {
      if (cat.type !== "SINKING_FUND") continue;
      const dest = cat.items.find(
        (i) => i.status === "ACTIVE" && SWEEP_TARGET_KEYWORDS.some((kw) => i.name.toLowerCase().includes(kw)),
      );
      if (dest) {
        dest.currentAmount = roundMoney((dest.currentAmount ?? 0) + totalSurplus);
        await this.prisma.monthlyPlan.update({
          where: { id: plan.id },
          data: {
            categories,
            sweepLogs: [
              ...existingLogs,
              { id: logId, sweptAt, undoneAt: null, totalSwept: totalSurplus, destinationType: "item", destinationId: dest.id, destinationName: dest.name, breakdown: logBreakdown },
            ],
          },
        });
        return { month: input.month, totalSwept: totalSurplus, destinationType: "item", destinationName: dest.name, breakdown };
      }
    }

    // 3c: Fallback — first SINKING_FUND category carry-forward
    const sinkingCat = categories.find((c) => c.type === "SINKING_FUND");
    if (sinkingCat) {
      sinkingCat.carryForwardBalance = roundMoney(sinkingCat.carryForwardBalance + totalSurplus);
      await this.prisma.monthlyPlan.update({
        where: { id: plan.id },
        data: {
          categories,
          sweepLogs: [
            ...existingLogs,
            { id: logId, sweptAt, undoneAt: null, totalSwept: totalSurplus, destinationType: "category_carry_forward", destinationId: sinkingCat.id, destinationName: sinkingCat.name, breakdown: logBreakdown },
          ],
        },
      });
      return { month: input.month, totalSwept: totalSurplus, destinationType: "category_carry_forward", destinationName: sinkingCat.name, breakdown };
    }

    return { month: input.month, totalSwept: totalSurplus, destinationType: "none", breakdown };
  }

  async undoSweep(input: SweepUndoInput): Promise<SweepUndoResult> {
    const plan = await this.prisma.monthlyPlan.findUnique({ where: { id: input.month } });
    if (!plan) throw new NotFoundException(`Plan ${input.month} not found`);
    if (plan.isAudited) {
      throw new BadRequestException(`Plan ${input.month} is audited and cannot be modified`);
    }

    const logs = (plan.sweepLogs as unknown as SweepLogData[]) ?? [];
    const entry = logs.find((e) => e.id === input.sweepLogId);
    if (!entry) throw new NotFoundException(`Sweep log ${input.sweepLogId} not found in plan ${input.month}`);
    if (entry.undoneAt) throw new BadRequestException(`Sweep log ${input.sweepLogId} has already been undone`);

    const categories = cloneCategories(plan.categories);

    if (entry.destinationType === "item" && entry.destinationId) {
      let found = false;
      for (const cat of categories) {
        const item = cat.items.find((i) => i.id === entry.destinationId);
        if (item) {
          item.currentAmount = roundMoney(Math.max(0, (item.currentAmount ?? 0) - entry.totalSwept));
          found = true;
          break;
        }
      }
      if (!found) throw new NotFoundException(`Sweep destination item no longer exists; cannot undo automatically.`);
    } else if (entry.destinationType === "category_carry_forward" && entry.destinationId) {
      const cat = categories.find((c) => c.id === entry.destinationId);
      if (!cat) throw new NotFoundException(`Sweep destination category no longer exists; cannot undo automatically.`);
      cat.carryForwardBalance = roundMoney(Math.max(0, cat.carryForwardBalance - entry.totalSwept));
    } else {
      throw new BadRequestException(`Cannot undo sweep with destination type "${entry.destinationType}".`);
    }

    const updatedLogs = logs.map((e) => e.id === input.sweepLogId ? { ...e, undoneAt: new Date() } : e);
    await this.prisma.monthlyPlan.update({
      where: { id: plan.id },
      data: { categories, sweepLogs: updatedLogs },
    });

    return { month: input.month, undoneAmount: entry.totalSwept, destinationName: entry.destinationName ?? undefined };
  }
}
