import { z } from "zod";
import { monthlyPlanIdSchema } from "../domain/monthly-plan";
import { transactionTypeSchema } from "../domain/enums";

export const ledgerTransactionSchema = z.object({
  planMonthYear: monthlyPlanIdSchema,
  type: z.enum(["EXPENSE", "INCOME"]),
  accountId: z.string().min(1),
  amount: z.number().finite().positive(),
  description: z.string().trim().min(1).max(500),
  merchantPayee: z.string().trim().max(200).optional(),
  entryDate: z.coerce.date().optional(),
  budgetItemId: z.string().min(1).optional(),
  budgetCategoryId: z.string().min(1).optional(),
  expenseGroupId: z.string().min(1).optional(),
});

export const transferSchema = z.object({
  source_id: z.string().min(1),
  destination_id: z.string().min(1),
  amount: z.number().finite().positive(),
  planMonthYear: monthlyPlanIdSchema,
  description: z.string().trim().min(1).max(500).optional(),
  entryDate: z.coerce.date().optional(),
});

export const transactionUpdateSchema = z.object({
  description: z.string().trim().min(1).max(500).optional(),
  amount: z.number().finite().positive().optional(),
  entryDate: z.coerce.date().optional(),
});

export type LedgerTransactionInput = z.infer<typeof ledgerTransactionSchema>;
export type TransferInput = z.infer<typeof transferSchema>;
export type TransactionUpdateInput = z.infer<typeof transactionUpdateSchema>;
