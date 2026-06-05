import { z } from "zod";
import { monthlyPlanIdSchema } from "../domain/monthly-plan";

// ── Surplus Sweep ─────────────────────────────────────────────────────────────
//
// Called at month-end before rollover. Calculates positive variance (planned
// minus actual spend) across all EXPENSE categories and deposits the total into
// a designated SINKING_FUND goal item — or into the first sinking-fund
// category's carryForwardBalance when no explicit destination is given.

export const surplusSweepSchema = z.object({
  month: monthlyPlanIdSchema,

  /**
   * ID of the SINKING_FUND budget item to receive the swept surplus.
   * When omitted the service searches for an item whose name contains
   * "emergency", "surplus", "buffer", or "reserve" (case-insensitive) inside
   * any SINKING_FUND category, then falls back to the first sinking-fund
   * category's carryForwardBalance.
   */
  destinationItemId: z.string().min(1).optional(),
});

export type SurplusSweepInput = z.infer<typeof surplusSweepSchema>;

export const sweepBreakdownItemSchema = z.object({
  categoryName: z.string(),
  itemName: z.string(),
  planned: z.number(),
  spent: z.number(),
  surplus: z.number(),
});

export const surplusSweepResultSchema = z.object({
  month: monthlyPlanIdSchema,
  totalSwept: z.number(),
  /** Where the surplus landed */
  destinationType: z.enum(["item", "category_carry_forward", "none"]),
  destinationName: z.string().optional(),
  breakdown: z.array(sweepBreakdownItemSchema),
});

export type SurplusSweepResult = z.infer<typeof surplusSweepResultSchema>;
export type SweepBreakdownItem = z.infer<typeof sweepBreakdownItemSchema>;

// ── Sweep Log Entry (stored in MonthlyPlan.sweepLogs[]) ───────────────────────

export const sweepLogBreakdownSchema = z.object({
  itemId: z.string(),
  itemName: z.string(),
  amount: z.number(),
});

export const sweepLogEntrySchema = z.object({
  id: z.string(),
  sweptAt: z.string(),
  undoneAt: z.string().nullable(),
  totalSwept: z.number(),
  destinationType: z.enum(["item", "category_carry_forward", "none"]),
  destinationId: z.string().nullable(),
  destinationName: z.string().nullable(),
  breakdown: z.array(sweepLogBreakdownSchema),
});

export type SweepLogEntry = z.infer<typeof sweepLogEntrySchema>;

// ── Sweep Undo ────────────────────────────────────────────────────────────────

export const sweepUndoInputSchema = z.object({
  month: monthlyPlanIdSchema,
  sweepLogId: z.string().min(1),
});
export type SweepUndoInput = z.infer<typeof sweepUndoInputSchema>;

export const sweepUndoResultSchema = z.object({
  month: monthlyPlanIdSchema,
  undoneAmount: z.number(),
  destinationName: z.string().optional(),
});
export type SweepUndoResult = z.infer<typeof sweepUndoResultSchema>;
