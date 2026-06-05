import { z } from "@personalfinance/kernel";

function isFutureMonth(yyyyMm: string): boolean {
  const [y, m] = yyyyMm.split("-").map(Number);
  const now = new Date();
  return (y - now.getFullYear()) * 12 + ((m ?? 1) - 1 - now.getMonth()) > 0;
}

export const createGoalInputSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().trim().min(1, "Name is required"),
  targetAmount: z.number().positive("Target must be greater than 0"),
  targetDate: z
    .string()
    .regex(/^\d{4}-\d{2}$/, "Select a target month")
    .refine(isFutureMonth, "Target month must be in the future"),
});

export type CreateGoalInput = z.infer<typeof createGoalInputSchema>;

export const editGoalInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  currentAmount: z.number().min(0),
  targetAmount: z.number().min(0),
  targetDate: z.union([z.string().regex(/^\d{4}-\d{2}$/), z.literal("")]).optional(),
  notes: z.string().optional(),
});

export type EditGoalInput = z.infer<typeof editGoalInputSchema>;
