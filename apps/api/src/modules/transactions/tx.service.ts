import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  LedgerTransactionInput,
  TransactionUpdateInput,
  TransferInput,
} from "@personalfinance/core";
import type { Prisma, Transaction } from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import {
  inflowDelta,
  outflowDelta,
  reverseDelta,
} from "../../shared/utils/account-balance";
import { roundMoney } from "../../shared/utils/money";

type TxClient = Prisma.TransactionClient;

@Injectable()
export class TxService {
  constructor(private readonly prisma: PrismaService) {}

  async recordLedger(input: LedgerTransactionInput) {
    await this.assertPlan(input.planMonthYear);

    return this.prisma.$transaction(async (tx) => {
      const account = await tx.account.findUnique({
        where: { id: input.accountId },
      });
      if (!account) {
        throw new NotFoundException(`Account ${input.accountId} not found`);
      }

      const amount = roundMoney(input.amount);
      const entryDate = input.entryDate ?? new Date();
      const delta =
        input.type === "EXPENSE"
          ? outflowDelta(account.type, amount)
          : inflowDelta(account.type, amount);

      const updated = await tx.account.update({
        where: { id: account.id },
        data: {
          currentBalance: roundMoney(account.currentBalance + delta),
        },
      });

      const txData = {
        type: input.type,
        planMonthYear: input.planMonthYear,
        amount,
        description: input.description,
        merchantPayee: input.merchantPayee ?? null,
        entryDate,
        sourceAccountId: input.type === "EXPENSE" ? account.id : null,
        destinationAccountId: input.type === "INCOME" ? account.id : null,
        budgetItemId: input.budgetItemId ?? null,
        budgetCategoryId: input.budgetCategoryId ?? null,
        expenseGroupId: input.expenseGroupId ?? null,
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const record = await tx.transaction.create({ data: txData as any });

      return { account: updated, transaction: record };
    });
  }

  async recordTransfer(input: TransferInput) {
    await this.assertPlan(input.planMonthYear);

    if (input.source_id === input.destination_id) {
      throw new BadRequestException("Source and destination must differ");
    }

    return this.prisma.$transaction(async (tx) => {
      const source = await tx.account.findUnique({
        where: { id: input.source_id },
      });
      const dest = await tx.account.findUnique({
        where: { id: input.destination_id },
      });
      if (!source) {
        throw new NotFoundException(`Account ${input.source_id} not found`);
      }
      if (!dest) {
        throw new NotFoundException(
          `Account ${input.destination_id} not found`,
        );
      }

      const amount = roundMoney(input.amount);
      const entryDate = input.entryDate ?? new Date();

      const sourceUpdated = await tx.account.update({
        where: { id: source.id },
        data: {
          currentBalance: roundMoney(
            source.currentBalance + outflowDelta(source.type, amount),
          ),
        },
      });

      const destUpdated = await tx.account.update({
        where: { id: dest.id },
        data: {
          currentBalance: roundMoney(
            dest.currentBalance + inflowDelta(dest.type, amount),
          ),
        },
      });

      const record = await tx.transaction.create({
        data: {
          type: "TRANSFER",
          planMonthYear: input.planMonthYear,
          amount,
          description: input.description ?? "Transfer",
          entryDate,
          sourceAccountId: source.id,
          destinationAccountId: dest.id,
        },
      });

      return {
        sourceAccount: sourceUpdated,
        destinationAccount: destUpdated,
        transaction: record,
      };
    });
  }

  async recordReconciliation(params: {
    accountId: string;
    planMonthYear: string;
    difference: number;
    description: string;
    newBalance: number;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const account = await tx.account.update({
        where: { id: params.accountId },
        data: {
          currentBalance: roundMoney(params.newBalance),
          lastReconciledAt: new Date(),
        },
      });

      const record = await tx.transaction.create({
        data: {
          type: "RECONCILIATION",
          planMonthYear: params.planMonthYear,
          amount: roundMoney(Math.abs(params.difference)),
          description: params.description,
          entryDate: new Date(),
          sourceAccountId: params.difference < 0 ? account.id : null,
          destinationAccountId: params.difference >= 0 ? account.id : null,
        },
      });

      return { account, transaction: record };
    });
  }

  async updateTransaction(txId: string, input: TransactionUpdateInput) {
    const existing = await this.prisma.transaction.findUnique({
      where: { id: txId },
    });
    if (!existing) {
      throw new NotFoundException(`Transaction ${txId} not found`);
    }

    return this.prisma.$transaction(async (db) => {
      await this.reverseInDb(db, existing);

      const next: Transaction = {
        ...existing,
        description: input.description ?? existing.description,
        amount: input.amount ?? existing.amount,
        entryDate: input.entryDate ?? existing.entryDate,
      };

      await this.applyInDb(db, next);

      return db.transaction.update({
        where: { id: txId },
        data: {
          description: next.description,
          amount: roundMoney(next.amount),
          entryDate: next.entryDate,
        },
      });
    });
  }

  async deleteTransaction(txId: string) {
    const existing = await this.prisma.transaction.findUnique({
      where: { id: txId },
    });
    if (!existing) {
      throw new NotFoundException(`Transaction ${txId} not found`);
    }

    return this.prisma.$transaction(async (db) => {
      await this.reverseInDb(db, existing);
      await db.transaction.delete({ where: { id: txId } });
      return { deleted: true, id: txId };
    });
  }

  async purgeMonthLedger(monthYear: string) {
    return this.prisma.$transaction(async (db) => {
      const txs = await db.transaction.findMany({
        where: { planMonthYear: monthYear },
      });
      for (const tx of txs) {
        await this.reverseInDb(db, tx);
      }
      await db.transaction.deleteMany({ where: { planMonthYear: monthYear } });
      await db.monthlyPlan.updateMany({
        where: { id: monthYear },
        data: { totalIncome: 0 },
      });
      return { purged: txs.length };
    });
  }

  async purgeAllLedger() {
    return this.prisma.$transaction(async (db) => {
      await db.account.updateMany({ data: { currentBalance: 0 } });
      const { count } = await db.transaction.deleteMany({});
      await db.monthlyPlan.updateMany({ data: { totalIncome: 0 } });
      return { purged: count };
    });
  }

  private async assertPlan(monthYear: string) {
    const plan = await this.prisma.monthlyPlan.findUnique({
      where: { id: monthYear },
    });
    if (!plan) {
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

  private async reverseInDb(db: TxClient, tx: Transaction) {
    await this.adjustFromTransaction(db, tx, "reverse");
  }

  private async applyInDb(db: TxClient, tx: Transaction) {
    await this.adjustFromTransaction(db, tx, "apply");
  }

  private async adjustFromTransaction(
    db: TxClient,
    tx: Transaction,
    mode: "apply" | "reverse",
  ) {
    const sign = mode === "apply" ? 1 : -1;

    if (tx.type === "EXPENSE" && tx.sourceAccountId) {
      const acc = await db.account.findUnique({
        where: { id: tx.sourceAccountId },
      });
      if (!acc) return;
      const delta = outflowDelta(acc.type, tx.amount);
      await db.account.update({
        where: { id: acc.id },
        data: {
          currentBalance: roundMoney(
            acc.currentBalance + (sign === 1 ? delta : reverseDelta(delta)),
          ),
        },
      });
      return;
    }

    if (tx.type === "INCOME" && tx.destinationAccountId) {
      const acc = await db.account.findUnique({
        where: { id: tx.destinationAccountId },
      });
      if (!acc) return;
      const delta = inflowDelta(acc.type, tx.amount);
      await db.account.update({
        where: { id: acc.id },
        data: {
          currentBalance: roundMoney(
            acc.currentBalance + (sign === 1 ? delta : reverseDelta(delta)),
          ),
        },
      });
      return;
    }

    if (tx.type === "TRANSFER") {
      if (tx.sourceAccountId) {
        const source = await db.account.findUnique({
          where: { id: tx.sourceAccountId },
        });
        if (source) {
          const d = outflowDelta(source.type, tx.amount);
          await db.account.update({
            where: { id: source.id },
            data: {
              currentBalance: roundMoney(
                source.currentBalance +
                  (sign === 1 ? d : reverseDelta(d)),
              ),
            },
          });
        }
      }
      if (tx.destinationAccountId) {
        const dest = await db.account.findUnique({
          where: { id: tx.destinationAccountId },
        });
        if (dest) {
          const d = inflowDelta(dest.type, tx.amount);
          await db.account.update({
            where: { id: dest.id },
            data: {
              currentBalance: roundMoney(
                dest.currentBalance + (sign === 1 ? d : reverseDelta(d)),
              ),
            },
          });
        }
      }
      return;
    }

    if (tx.type === "RECONCILIATION") {
      const accountId = tx.destinationAccountId ?? tx.sourceAccountId;
      if (!accountId) return;
      const acc = await db.account.findUnique({ where: { id: accountId } });
      if (!acc) return;
      const signed =
        tx.destinationAccountId != null ? tx.amount : -tx.amount;
      await db.account.update({
        where: { id: acc.id },
        data: {
          currentBalance: roundMoney(
            acc.currentBalance + (sign === 1 ? signed : reverseDelta(signed)),
          ),
        },
      });
    }
  }
}
