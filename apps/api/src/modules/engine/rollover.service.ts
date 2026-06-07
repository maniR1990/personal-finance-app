import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";
import type { RolloverInput } from "@personalfinance/core";
import type { BudgetCategory } from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import { newObjectId } from "../../shared/utils/object-id";
import { roundMoney } from "../../shared/utils/money";
import { GoalContributionSeeder } from "../goal-contributions/goal-contribution.seeder";

@Injectable()
export class RolloverService {
  private readonly logger = new Logger(RolloverService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly seeder: GoalContributionSeeder,
  ) {}

  async rollover(input: RolloverInput) {
    if (input.previous_month === input.new_month) {
      throw new BadRequestException("previous_month and new_month must differ");
    }

    const existing = await this.prisma.monthlyPlan.findUnique({
      where: { id: input.new_month },
    });
    if (existing) {
      throw new ConflictException(`Plan ${input.new_month} already exists`);
    }

    const previous = await this.prisma.monthlyPlan.findUnique({
      where: { id: input.previous_month },
    });
    if (!previous) {
      throw new NotFoundException(
        `Previous plan ${input.previous_month} not found`,
      );
    }

    const categories: BudgetCategory[] = previous.categories.map((cat) => {
      const isSinkingFund = cat.type === "SINKING_FUND";
      // Preserve item IDs for goal categories (SINKING_FUND + INVESTMENT) so
      // GoalDetail and GoalContribution records remain linked across months.
      const isGoalCategory = isSinkingFund || cat.type === "INVESTMENT";

      const items = cat.items.map((item) => ({
        ...item,
        id: isGoalCategory ? item.id : newObjectId(),
        status: isGoalCategory
          ? (item.status as BudgetCategory["items"][number]["status"])
          : ("ACTIVE" as const),
        expenseGroups: item.expenseGroups.map((g) => ({
          ...g,
          id: newObjectId(),
        })),
      }));

      let carryForwardBalance = cat.carryForwardBalance;
      if (isSinkingFund) {
        const pool = items
          .filter((i) => i.status === "ACTIVE")
          .reduce((s, i) => s + i.plannedAmount, 0);
        carryForwardBalance = roundMoney(carryForwardBalance + pool);
        for (const item of items) {
          if (item.status === "ACTIVE") item.plannedAmount = 0;
        }
      }

      return {
        ...cat,
        id: newObjectId(),
        carryForwardBalance,
        items,
      };
    });

    const newPlan = await this.prisma.monthlyPlan.create({
      data: {
        id: input.new_month,
        totalIncome: 0,
        totalExpense: 0,
        isAudited: false,
        categories,
      },
    });

    // Seed contributions for the new month using the PREVIOUS plan's plannedAmounts
    // (before rollover reset them to 0 for sinking funds).
    this.seeder.seedForRollover(previous, input.new_month).catch((err) =>
      this.logger.error("Goal seeder failed during rollover", err),
    );

    return newPlan;
  }
}
