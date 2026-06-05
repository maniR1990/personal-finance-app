import { z } from "zod";

export const accountTypeSchema = z.enum([
  "CASH",
  "SAVINGS",
  "CREDIT_CARD",
  "DEMAT",
  "COUPON_CARD",
]);
export type AccountType = z.infer<typeof accountTypeSchema>;

export const budgetCategoryTypeSchema = z.enum(["EXPENSE", "SINKING_FUND", "INVESTMENT"]);
export type BudgetCategoryType = z.infer<typeof budgetCategoryTypeSchema>;

export const budgetItemStatusSchema = z.enum([
  "DRAFT",
  "ACTIVE",
  "COMPLETED",
  "ABANDONED",
  "FAILED",
]);
export type BudgetItemStatus = z.infer<typeof budgetItemStatusSchema>;

export const transactionTypeSchema = z.enum([
  "EXPENSE",
  "INCOME",
  "TRANSFER",
  "RECONCILIATION",
]);
export type TransactionType = z.infer<typeof transactionTypeSchema>;
