import { z } from "zod";
import { budgetCategorySchema } from "./embedded";

/** Plan id format aligned with Mongo `_id`, e.g. `May-2026` */
export const monthlyPlanIdSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z]+-\d{4}$/, "Use format like May-2026");

export const monthlyPlanSchema = z.object({
  id: monthlyPlanIdSchema,
  totalIncome: z.number().finite().nonnegative(),
  totalExpense: z.number().finite().nonnegative(),
  isAudited: z.boolean().default(false),
  categories: z.array(budgetCategorySchema).default([]),
});

export const monthlyPlanUpsertSchema = monthlyPlanSchema;

export type MonthlyPlanId = z.infer<typeof monthlyPlanIdSchema>;
export type MonthlyPlan = z.infer<typeof monthlyPlanSchema>;
