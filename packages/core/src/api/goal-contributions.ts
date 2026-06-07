import { z } from "zod";

const MONTH_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

export const contributionTypeSchema = z.enum(["SEEDED", "MANUAL", "OPENING_BALANCE"]);
export type ContributionType = z.infer<typeof contributionTypeSchema>;

export const contributionStatusSchema = z.enum(["ACTIVE", "SKIPPED", "CANCELLED"]);
export type ContributionStatus = z.infer<typeof contributionStatusSchema>;

/** User-initiated top-up. Type is always forced to MANUAL server-side. */
export const goalContributionCreateSchema = z.object({
  month: z.string().regex(MONTH_REGEX, "Invalid month format — expected YYYY-MM"),
  amount: z.number().int().min(0),
  note: z.string().nullable().optional(),
});
export type GoalContributionCreateInput = z.infer<typeof goalContributionCreateSchema>;

/**
 * PATCH body for editing a SEEDED or MANUAL contribution.
 * seededAmount, type, and itemId are explicitly excluded — they are immutable.
 * updatedAt is the client's last-known timestamp — used as an optimistic concurrency token.
 */
export const goalContributionPatchSchema = z.object({
  amount: z.number().int().min(0).optional(),
  status: contributionStatusSchema.optional(),
  note: z.string().nullable().optional(),
  updatedAt: z.string(),
});
export type GoalContributionPatchInput = z.infer<typeof goalContributionPatchSchema>;

/** Used for the opening balance flow — POST /goal-details/:itemId/opening-balance */
export const openingBalanceInputSchema = z.object({
  amount: z.number().int(), // paise; negative allowed for historically overdrawn goals
  asOfDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date — expected YYYY-MM-DD"),
});
export type OpeningBalanceInput = z.infer<typeof openingBalanceInputSchema>;

/** Derived, never stored. Injected into GET /goal-details/:itemId response. */
export const liveBalanceSchema = z.object({
  openingBalance: z.number().int(),
  totalContributed: z.number().int(),
  totalWithdrawn: z.number().int(),
  balance: z.number().int(),
  isOverdrawn: z.boolean(),
  contributionMonthCount: z.number().int(),
  lastContributionMonth: z.string().nullable(),
  needsAttention: z.boolean(),
  isFunded: z.boolean(),
});
export type LiveBalance = z.infer<typeof liveBalanceSchema>;

/** Written whenever a goal's plannedAmount changes. Append-only. */
export const goalAuditEventCreateSchema = z.object({
  goalId: z.string(),
  field: z.string(),
  oldValue: z.string(),
  newValue: z.string(),
});
export type GoalAuditEventCreateInput = z.infer<typeof goalAuditEventCreateSchema>;
