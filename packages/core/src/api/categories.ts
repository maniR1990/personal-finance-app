import { z } from "zod";
import { budgetCategoryTypeSchema } from "../domain/enums";

// ── Slug ──────────────────────────────────────────────────────────────────────

export const categorySlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/^[a-z][a-z0-9_-]*$/, "Slug must be lowercase alphanumeric with underscores or hyphens");

export type CategorySlug = z.infer<typeof categorySlugSchema>;

// ── Sub-category (default item) schemas ───────────────────────────────────────

export const categoryItemGroupDefaultSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1).max(120),
  plannedAmount: z.number().finite().nonnegative(),
});

export const categoryItemDefaultSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1).max(120),
  plannedAmount: z.number().finite().nonnegative(),
  sortOrder: z.number().int().nonnegative().default(0),
  expenseGroups: z.array(categoryItemGroupDefaultSchema).default([]),
});

export const categoryItemAddSchema = z.object({
  name: z.string().trim().min(1).max(120),
  plannedAmount: z.number().finite().nonnegative(),
  sortOrder: z.number().int().nonnegative().default(0),
});

export const categoryItemUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    plannedAmount: z.number().finite().nonnegative().optional(),
    sortOrder: z.number().int().nonnegative().optional(),
  })
  .refine((d) => Object.values(d).some((v) => v !== undefined), {
    message: "At least one field is required",
  });

// ── Category (template) schemas ───────────────────────────────────────────────

export const categoryCreateSchema = z.object({
  slug: categorySlugSchema,
  name: z.string().trim().min(1).max(120),
  type: budgetCategoryTypeSchema,
  sortOrder: z.number().int().nonnegative().default(0),
  defaultItems: z.array(categoryItemDefaultSchema).default([]),
});

export const categoryUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    type: budgetCategoryTypeSchema.optional(),
    sortOrder: z.number().int().nonnegative().optional(),
    isArchived: z.boolean().optional(),
  })
  .refine((d) => Object.values(d).some((v) => v !== undefined), {
    message: "At least one field is required",
  });

export const categoryListQuerySchema = z.object({
  includeArchived: z.coerce.boolean().default(false),
});

// ── Inferred types ────────────────────────────────────────────────────────────

export type CategoryItemDefault = z.infer<typeof categoryItemDefaultSchema>;
export type CategoryItemAddInput = z.infer<typeof categoryItemAddSchema>;
export type CategoryItemUpdateInput = z.infer<typeof categoryItemUpdateSchema>;
export type CategoryCreateInput = z.infer<typeof categoryCreateSchema>;
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;
export type CategoryListQuery = z.infer<typeof categoryListQuerySchema>;
