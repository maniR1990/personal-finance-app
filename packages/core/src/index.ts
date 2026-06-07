import { z } from "zod";

export const APP_SLUG = "personalfinance" as const;

export const slugSchema = z.literal(APP_SLUG);

export function appDisplayName(): string {
  return "Personal finance";
}

export {
  accountCreateSchema,
  accountUpdateSchema,
  rolloverPolicySchema,
  type AccountCreateInput,
  type AccountUpdateInput,
  type RolloverPolicy,
} from "./accounts";

export {
  accountTypeSchema,
  budgetCategoryTypeSchema,
  budgetItemStatusSchema,
  transactionTypeSchema,
  type AccountType,
  type BudgetCategoryType,
  type BudgetItemStatus,
  type TransactionType,
} from "./domain/enums";

export {
  expenseGroupSchema,
  billingFrequencySchema,
  billingScheduleSchema,
  budgetItemSchema,
  budgetCategorySchema,
  type ExpenseGroup,
  type BillingFrequency,
  type BillingSchedule,
  type BudgetItem,
  type BudgetCategory,
} from "./domain/embedded";

export {
  monthlyPlanIdSchema,
  monthlyPlanSchema,
  monthlyPlanUpsertSchema,
  type MonthlyPlanId,
  type MonthlyPlan,
} from "./domain/monthly-plan";

export {
  transactionCreateSchema,
  type TransactionCreateInput,
} from "./domain/transaction";

export {
  goalCreateSchema,
  goalCompleteSchema,
  goalUpdateSchema,
  rolloverSchema,
  planAuditSchema,
  planHistoryQuerySchema,
  planMonthSummarySchema,
  incomeUpdateSchema,
  expenseGroupPatchSchema,
  categoryItemPatchSchema,
  type GoalCreateInput,
  type GoalCompleteInput,
  type GoalUpdateInput,
  type RolloverInput,
  type PlanAuditInput,
  type PlanHistoryQuery,
  type PlanMonthSummary,
  type IncomeUpdateInput,
  type ExpenseGroupPatch,
  type CategoryItemPatch,
} from "./api/plans";

export {
  reconcileSchema,
  type ReconcileInput,
} from "./api/accounts";

export {
  ledgerTransactionSchema,
  transferSchema,
  transactionUpdateSchema,
  type LedgerTransactionInput,
  type TransferInput,
  type TransactionUpdateInput,
} from "./api/transactions";

export {
  surplusSweepSchema,
  surplusSweepResultSchema,
  sweepBreakdownItemSchema,
  sweepLogEntrySchema,
  sweepUndoInputSchema,
  sweepUndoResultSchema,
  type SurplusSweepInput,
  type SurplusSweepResult,
  type SweepBreakdownItem,
  type SweepLogEntry,
  type SweepUndoInput,
  type SweepUndoResult,
} from "./api/engine";

export {
  contributionTypeSchema,
  contributionStatusSchema,
  goalContributionCreateSchema,
  goalContributionPatchSchema,
  openingBalanceInputSchema,
  liveBalanceSchema,
  goalAuditEventCreateSchema,
  type ContributionType,
  type ContributionStatus,
  type GoalContributionCreateInput,
  type GoalContributionPatchInput,
  type OpeningBalanceInput,
  type LiveBalance,
  type GoalAuditEventCreateInput,
} from "./api/goal-contributions";

export { computeLiveBalance } from "./api/live-balance";

export {
  goalLineItemSchema,
  goalTaskSchema,
  goalContactSchema,
  goalKeyInfoSchema,
  goalExperienceSchema,
  goalDetailPatchSchema,
  type GoalLineItemInput,
  type GoalTaskInput,
  type GoalContactInput,
  type GoalKeyInfoInput,
  type GoalExperienceInput,
  type GoalDetailPatchInput,
} from "./api/goal-details";

export {
  categorySlugSchema,
  categoryItemDefaultSchema,
  categoryItemAddSchema,
  categoryItemUpdateSchema,
  categoryCreateSchema,
  categoryUpdateSchema,
  categoryListQuerySchema,
  type CategorySlug,
  type CategoryItemDefault,
  type CategoryItemAddInput,
  type CategoryItemUpdateInput,
  type CategoryCreateInput,
  type CategoryUpdateInput,
  type CategoryListQuery,
} from "./api/categories";
