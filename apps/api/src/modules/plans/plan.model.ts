/**
 * Domain types for the Plans module (Prisma / Mongo — not Mongoose).
 * Persistence lives in `apps/api/prisma/schema.prisma`.
 */
export type {
  BudgetCategory,
  BudgetItem,
  BudgetCategoryType,
  BudgetItemStatus,
  MonthlyPlan,
} from "../../../generated/prisma";
