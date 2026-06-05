import { z } from "@personalfinance/kernel";
import { accountTypeSchema } from "@personalfinance/core";

export const createAccountSchema = z.object({
  name: z.string().trim().min(1, "Account name is required"),
  type: accountTypeSchema,
});

export type CreateAccountInput = z.infer<typeof createAccountSchema>;

export const reconcileAccountSchema = z.object({
  balance: z.number().finite("Enter a valid balance"),
});

export type ReconcileAccountInput = z.infer<typeof reconcileAccountSchema>;
