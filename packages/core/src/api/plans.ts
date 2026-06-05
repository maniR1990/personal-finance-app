import { z } from "zod";
import { monthlyPlanIdSchema } from "../domain/monthly-plan";
import { billingScheduleSchema } from "../domain/embedded";

export const goalCreateSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  // Monthly SIP allocation in the budget plan. Defaults to 0 for new goals
  // (the system auto-calculates the required SIP as a display hint, but the
  // user can leave the budget allocation at 0 until they actively fund it).
  plannedAmount: z.number().finite().nonnegative().default(0),
  targetAmount: z.number().finite().positive(),
  targetDate: z.coerce.date().nullable().optional(),
  // Total accumulated toward the goal. Always 0 on creation.
  currentAmount: z.number().finite().nonnegative().default(0),
  frequency: z.string().trim().min(1).max(40).default("ONCE"),
  isAuto: z.boolean().default(false),
  notes: z.string().max(2000).optional(),
});

export const goalCompleteSchema = z.object({
  actual_amount_spent: z.number().finite().nonnegative(),
});

export const goalUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    plannedAmount: z.number().finite().nonnegative().optional(),
    targetAmount: z.number().finite().positive().optional(),
    targetDate: z.coerce.date().nullable().optional(),
    currentAmount: z.number().finite().nonnegative().optional(),
    frequency: z.string().trim().min(1).max(40).optional(),
    isAuto: z.boolean().optional(),
    notes: z.string().max(2000).nullable().optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "At least one field is required",
  });

export type GoalCreateInput = z.infer<typeof goalCreateSchema>;
export type GoalCompleteInput = z.infer<typeof goalCompleteSchema>;
export type GoalUpdateInput = z.infer<typeof goalUpdateSchema>;

export const rolloverSchema = z.object({
  previous_month: monthlyPlanIdSchema,
  new_month: monthlyPlanIdSchema,
});

export type RolloverInput = z.infer<typeof rolloverSchema>;

export const planAuditSchema = z.object({}).optional();

export type PlanAuditInput = z.infer<typeof planAuditSchema>;

export const incomeUpdateSchema = z.object({
  totalIncome: z.number().finite().nonnegative(),
});

export type IncomeUpdateInput = z.infer<typeof incomeUpdateSchema>;

export const planHistoryQuerySchema = z.object({
  months: z.coerce.number().int().min(1).max(24).default(12),
  through: monthlyPlanIdSchema.optional(),
});

export type PlanHistoryQuery = z.infer<typeof planHistoryQuerySchema>;

export const planMonthSummarySchema = z.object({
  monthYear: monthlyPlanIdSchema,
  monthLabel: z.string(),
  totalIncome: z.number(),
  totalExpense: z.number(),
  isAudited: z.boolean(),
});

export type PlanMonthSummary = z.infer<typeof planMonthSummarySchema>;

export const expenseGroupPatchSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1).max(120),
  plannedAmount: z.number().finite().nonnegative(),
});

export const categoryItemPatchSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1).max(120),
  plannedAmount: z.number().finite().nonnegative(),
  expenseGroups: z.array(expenseGroupPatchSchema).default([]),
  billingSchedule: billingScheduleSchema.nullable().optional(),
  fundedByAccountId: z.string().nullable().optional(),
});

export type ExpenseGroupPatch = z.infer<typeof expenseGroupPatchSchema>;
export type CategoryItemPatch = z.infer<typeof categoryItemPatchSchema>;
