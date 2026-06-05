import { z } from "zod";

export const reconcileSchema = z.object({
  actual_bank_balance: z.number().finite(),
});

export type ReconcileInput = z.infer<typeof reconcileSchema>;
