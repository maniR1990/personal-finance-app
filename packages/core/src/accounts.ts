import { z } from "zod";
import { accountTypeSchema } from "./domain/enums";

export const rolloverPolicySchema = z.enum(["DISCARD", "CARRY_FORWARD"]);
export type RolloverPolicy = z.infer<typeof rolloverPolicySchema>;

export const accountCreateSchema = z.object({
  name: z.string().trim().min(1).max(120),
  type: accountTypeSchema,
  currentBalance: z.number().finite().optional(),
  rolloverPolicy: rolloverPolicySchema.optional(),
});

export type AccountCreateInput = z.infer<typeof accountCreateSchema>;

export const accountUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    rolloverPolicy: rolloverPolicySchema.optional(),
    isSalary: z.boolean().optional(),
  })
  .refine((d) => Object.values(d).some((v) => v !== undefined), {
    message: "At least one field is required",
  });

export type AccountUpdateInput = z.infer<typeof accountUpdateSchema>;
