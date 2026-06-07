import { Injectable, NotFoundException } from "@nestjs/common";
import type {
  AccountCreateInput,
  AccountUpdateInput,
  ReconcileInput,
} from "@personalfinance/core";
import { PrismaService } from "../../config/prisma.service";
import { TxService } from "../transactions/tx.service";

export type SalarySuggestion = {
  accountId: string;
  accountName: string;
  /** Rupees */
  amount: number;
  /** ISO 8601 */
  entryDate: string;
  /** e.g. "May-2026" */
  planMonthYear: string;
};

@Injectable()
export class AccountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tx: TxService,
  ) {}

  list() {
    return this.prisma.account.findMany({
      orderBy: { createdAt: "desc" },
    });
  }

  create(input: AccountCreateInput) {
    return this.prisma.account.create({
      data: {
        name: input.name,
        type: input.type,
        currentBalance: input.currentBalance ?? 0,
        rolloverPolicy: input.rolloverPolicy ?? "CARRY_FORWARD",
      },
    });
  }

  async update(accountId: string, input: AccountUpdateInput) {
    const account = await this.prisma.account.findUnique({ where: { id: accountId } });
    if (!account) throw new NotFoundException(`Account ${accountId} not found`);

    // isSalary is exclusive: only one account may hold this flag at a time.
    // Clear any existing salary account before setting the new one.
    if (input.isSalary === true) {
      await this.prisma.account.updateMany({
        where: { isSalary: true, id: { not: accountId } },
        data: { isSalary: false },
      });
    }

    return this.prisma.account.update({
      where: { id: accountId },
      data: {
        ...(input.name !== undefined && { name: input.name }),
        ...(input.rolloverPolicy !== undefined && { rolloverPolicy: input.rolloverPolicy }),
        ...(input.isSalary !== undefined && { isSalary: input.isSalary }),
      },
    });
  }

  /**
   * Returns the most recent INCOME transaction credited to the designated
   * salary account, across any plan month. Returns null when no salary
   * account is configured or no income transactions exist for it.
   */
  async getSalarySuggestion(): Promise<SalarySuggestion | null> {
    const salaryAccount = await this.prisma.account.findFirst({
      where: { isSalary: true },
    });
    if (!salaryAccount) return null;

    const tx = await this.prisma.transaction.findFirst({
      where: {
        type: "INCOME",
        destinationAccountId: salaryAccount.id,
      },
      orderBy: { entryDate: "desc" },
    });
    if (!tx) return null;

    return {
      accountId: salaryAccount.id,
      accountName: salaryAccount.name,
      amount: tx.amount,
      entryDate: tx.entryDate.toISOString(),
      planMonthYear: tx.planMonthYear,
    };
  }

  async reconcile(accountId: string, input: ReconcileInput) {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
    });
    if (!account) {
      throw new NotFoundException(`Account ${accountId} not found`);
    }

    const diff = input.actual_bank_balance - account.currentBalance;
    if (diff === 0) {
      return {
        account: await this.prisma.account.update({
          where: { id: accountId },
          data: { lastReconciledAt: new Date() },
        }),
        transaction: null,
        difference: 0,
      };
    }

    const monthYear = currentMonthYearSlug();
    await this.ensurePlanExists(monthYear);

    const { account: updated, transaction } =
      await this.tx.recordReconciliation({
        accountId,
        planMonthYear: monthYear,
        difference: diff,
        description: `Reconciliation (${diff >= 0 ? "+" : ""}${diff.toFixed(2)})`,
        newBalance: input.actual_bank_balance,
      });

    return { account: updated, transaction, difference: diff };
  }

  async remove(accountId: string) {
    const account = await this.prisma.account.findUnique({
      where: { id: accountId },
    });
    if (!account) {
      throw new NotFoundException(`Account ${accountId} not found`);
    }
    await this.prisma.account.delete({ where: { id: accountId } });
    return { deleted: true };
  }

  private async ensurePlanExists(monthYear: string) {
    const exists = await this.prisma.monthlyPlan.findUnique({
      where: { id: monthYear },
    });
    if (!exists) {
      await this.prisma.monthlyPlan.create({
        data: {
          id: monthYear,
          totalIncome: 0,
          totalExpense: 0,
          categories: [],
        },
      });
    }
  }
}

function currentMonthYearSlug(): string {
  const d = new Date();
  const month = d.toLocaleString("en-US", { month: "short" });
  return `${month}-${d.getFullYear()}`;
}
