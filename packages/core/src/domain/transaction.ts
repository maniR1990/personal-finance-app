import { z } from "zod";
import { transactionTypeSchema } from "./enums";
import { monthlyPlanIdSchema } from "./monthly-plan";

export const transactionCreateSchema = z.object({
  sourceAccountId: z.string().min(1).optional(),
  destinationAccountId: z.string().min(1).optional(),
  planMonthYear: monthlyPlanIdSchema,
  budgetItemId: z.string().min(1).optional(),
  expenseGroupId: z.string().min(1).optional(),
  type: transactionTypeSchema,
  description: z.string().trim().min(1).max(500),
  amount: z.number().finite(),
  entryDate: z.coerce.date(),
});

export type TransactionCreateInput = z.infer<typeof transactionCreateSchema>;
