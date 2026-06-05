import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { RolloverInput } from "@personalfinance/core";
import type { BudgetCategory } from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import { newObjectId } from "../../shared/utils/object-id";
import { roundMoney } from "../../shared/utils/money";

@Injectable()
export class RolloverService {
  constructor(private readonly prisma: PrismaService) {}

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
      // EXPENSE items always reset to ACTIVE (zero-based ledger rule).
      // SINKING_FUND / INVESTMENT items preserve their status so that COMPLETED
      // or ABANDONED goals are not silently resurrected each month.
      const isSinkingFund = cat.type === "SINKING_FUND";

      const items = cat.items.map((item) => ({
        ...item,
        id: newObjectId(),
        status: isSinkingFund
          ? (item.status as BudgetCategory["items"][number]["status"])
          : ("ACTIVE" as const),
        expenseGroups: item.expenseGroups.map((g) => ({
          ...g,
          id: newObjectId(),
        })),
      }));

      let carryForwardBalance = cat.carryForwardBalance;
      if (isSinkingFund) {
        // Only pool planned amounts from ACTIVE items; completed goals no longer contribute.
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

    return this.prisma.monthlyPlan.create({
      data: {
        id: input.new_month,
        totalIncome: 0,
        totalExpense: 0,
        isAudited: false,
        categories,
      },
    });
  }
}
