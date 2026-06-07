import { z } from "zod";

export const goalLineItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  notes: z.string().nullable().optional(),
  plannedAmount: z.number().min(0),
  actualAmount: z.number().min(0).nullable().optional(),
  // Ledger fields — must be preserved on every PATCH so epoch guard works
  status: z.string().nullable().optional(),
  settledAt: z.string().nullable().optional(),
  cancelledAt: z.string().nullable().optional(),
});

export const goalTaskSchema = z.object({
  id: z.string().optional(),
  task: z.string().min(1),
  dueDate: z.string().nullable().optional(),
  done: z.boolean().default(false),
  doneAt: z.string().nullable().optional(),
});

export const goalContactSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  role: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
});

export const goalKeyInfoSchema = z.object({
  id: z.string().optional(),
  label: z.string().min(1),
  value: z.string().min(1),
});

export const goalExperienceSchema = z.object({
  id: z.string().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  entry: z.string().min(1),
});

export const goalDetailPatchSchema = z.object({
  isTracked: z.boolean().optional(),
  description: z.string().nullable().optional(),
  lineItems: z.array(goalLineItemSchema).optional(),
  tasks: z.array(goalTaskSchema).optional(),
  contacts: z.array(goalContactSchema).optional(),
  keyInfo: z.array(goalKeyInfoSchema).optional(),
  experience: z.array(goalExperienceSchema).optional(),
});

export type GoalLineItemInput = z.infer<typeof goalLineItemSchema>;
export type GoalTaskInput = z.infer<typeof goalTaskSchema>;
export type GoalContactInput = z.infer<typeof goalContactSchema>;
export type GoalKeyInfoInput = z.infer<typeof goalKeyInfoSchema>;
export type GoalExperienceInput = z.infer<typeof goalExperienceSchema>;
export type GoalDetailPatchInput = z.infer<typeof goalDetailPatchSchema>;
