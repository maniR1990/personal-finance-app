import { z } from "zod";
import { budgetCategoryTypeSchema, budgetItemStatusSchema } from "./enums";

export const expenseGroupSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  plannedAmount: z.number().finite(),
});

export const billingFrequencySchema = z.enum([
  "MONTHLY",
  "EVERY_TWO_MONTHS",
  "QUARTERLY",
  "HALF_YEARLY",
  "ANNUAL",
]);

export const billingScheduleSchema = z.object({
  frequency: billingFrequencySchema,
  dayOfMonth: z.number().int().min(1).max(28),
  anchorMonth: z.number().int().min(1).max(12).nullable().optional(),
  billingAmount: z.number().min(0),
  isAutoDebit: z.boolean().default(false),
  gracePeriodDays: z.number().int().min(0).max(14).default(0),
});

export const budgetItemSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  plannedAmount: z.number().finite(),
  frequency: z.string().trim().min(1).max(40),
  isAuto: z.boolean(),
  targetAmount: z.number().finite().nullable().optional(),
  targetDate: z.coerce.date().nullable().optional(),
  currentAmount: z.number().finite().nonnegative().nullable().optional(),
  status: budgetItemStatusSchema,
  notes: z.string().max(2000).nullable().optional(),
  expenseGroups: z.array(expenseGroupSchema).default([]),
  billingSchedule: billingScheduleSchema.nullable().optional(),
  fundedByAccountId: z.string().nullable().optional(),
});

export const budgetCategorySchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(80),
  type: budgetCategoryTypeSchema,
  carryForwardBalance: z.number().finite().default(0),
  items: z.array(budgetItemSchema).default([]),
});

export type ExpenseGroup = z.infer<typeof expenseGroupSchema>;
export type BillingFrequency = z.infer<typeof billingFrequencySchema>;
export type BillingSchedule = z.infer<typeof billingScheduleSchema>;
export type BudgetItem = z.infer<typeof budgetItemSchema>;
export type BudgetCategory = z.infer<typeof budgetCategorySchema>;
