import { Injectable, OnModuleInit, Logger } from "@nestjs/common";
import type { MonthlyPlan } from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import { toPaise } from "../../shared/utils/money";
import { planIdToMonthString } from "../../shared/utils/plan-month-year";
import {
  SEEDER_BATCH_SIZE,
  GOAL_CATEGORY_TYPES,
  SEEDABLE_FREQUENCIES,
} from "./goal-contribution.constants";

interface GoalSeedEntry {
  itemId: string;
  plannedAmountRupees: number;
}

/**
 * Seeder for GoalContribution records.
 * Separated from GoalContributionService so it can be injected by both
 * EngineModule (rollover) and PlanModule (goal activation) without circular deps.
 */
@Injectable()
export class GoalContributionSeeder implements OnModuleInit {
  private readonly logger = new Logger(GoalContributionSeeder.name);

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit(): void {
    // Fire-and-forget: does not block API startup
    setImmediate(() => {
      this.runCatchup().catch((err) =>
        this.logger.error("Catchup seeder failed", err),
      );
    });
  }

  /**
   * Seeds one contribution record for a goal in a given month.
   * Idempotent: skips if a SEEDED record already exists for (itemId, month).
   * Also skips if the goal is already funded (fundedAt IS NOT NULL).
   */
  async seedOne(
    itemId: string,
    month: string,
    plannedAmountRupees: number,
  ): Promise<void> {
    // fundedAt guard: stop seeding funded goals
    const detail = await this.prisma.goalDetail.findUnique({
      where: { itemId },
      select: { fundedAt: true },
    });
    if (detail?.fundedAt != null) return;

    // Idempotency: one SEEDED record per (itemId, month)
    const existing = await this.prisma.goalContribution.findFirst({
      where: { itemId, month, type: "SEEDED" },
    });
    if (existing) return;

    const amountPaise = toPaise(plannedAmountRupees);
    await this.prisma.goalContribution.create({
      data: {
        itemId,
        month,
        amount: amountPaise,
        seededAmount: amountPaise,
        type: "SEEDED",
        status: "ACTIVE",
        isEdited: false,
        editedAt: null,
        note: null,
      },
    });
  }

  /**
   * Seeds contributions for all eligible goals in a given plan.
   * Uses plannedAmountRupees from the provided entries (caller owns the lookup).
   * Processes in batches to prevent long-running DB locks.
   */
  async seedBatch(entries: GoalSeedEntry[], month: string): Promise<void> {
    for (let i = 0; i < entries.length; i += SEEDER_BATCH_SIZE) {
      const batch = entries.slice(i, i + SEEDER_BATCH_SIZE);
      await Promise.all(
        batch.map((e) => this.seedOne(e.itemId, month, e.plannedAmountRupees)),
      );
    }
  }

  /**
   * Called during rollover. Seeds contributions for the new month using the
   * PREVIOUS plan's plannedAmount values (before rollover resets them to 0).
   */
  async seedForRollover(
    previousPlan: MonthlyPlan,
    newMonthPlanId: string,
  ): Promise<void> {
    const month = planIdToMonthString(newMonthPlanId);
    if (!month) {
      this.logger.warn(`Cannot convert plan ID "${newMonthPlanId}" to month string — skipping seed`);
      return;
    }

    const entries: GoalSeedEntry[] = [];
    for (const cat of previousPlan.categories) {
      if (!(GOAL_CATEGORY_TYPES as readonly string[]).includes(cat.type)) continue;
      for (const item of cat.items) {
        if (item.status !== "ACTIVE") continue;
        if (!(SEEDABLE_FREQUENCIES as readonly string[]).includes(item.frequency)) continue;
        if (item.plannedAmount <= 0) continue;
        entries.push({ itemId: item.id, plannedAmountRupees: item.plannedAmount });
      }
    }

    if (entries.length > 0) {
      await this.seedBatch(entries, month);
      this.logger.log(`Seeded ${entries.length} contributions for ${month}`);
    }
  }

  /**
   * Catchup seeder: runs on startup. Scans all plans and seeds missing
   * contributions for ACTIVE MONTHLY goals. Safe to re-run (idempotent).
   */
  private async runCatchup(): Promise<void> {
    const plans = await this.prisma.monthlyPlan.findMany();
    let seeded = 0;

    for (const plan of plans) {
      const month = planIdToMonthString(plan.id);
      if (!month) continue;

      for (const cat of plan.categories) {
        if (!(GOAL_CATEGORY_TYPES as readonly string[]).includes(cat.type)) continue;
        for (const item of cat.items) {
          if (item.status !== "ACTIVE") continue;
          if (!(SEEDABLE_FREQUENCIES as readonly string[]).includes(item.frequency)) continue;
          if (item.plannedAmount <= 0) continue;

          const existing = await this.prisma.goalContribution.findFirst({
            where: { itemId: item.id, month, type: "SEEDED" },
          });
          if (existing) continue;

          await this.seedOne(item.id, month, item.plannedAmount);
          seeded++;
        }
      }
    }

    if (seeded > 0) {
      this.logger.log(`Catchup seeder: seeded ${seeded} missing contribution(s)`);
    }
  }
}
