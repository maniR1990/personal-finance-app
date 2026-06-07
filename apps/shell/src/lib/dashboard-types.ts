import type {
  AccountType,
  BillingSchedule,
  BudgetCategoryType,
  BudgetItemStatus,
  RolloverPolicy,
  TransactionType,
} from "@personalfinance/core";

export type DashboardAccount = {
  id: string;
  name: string;
  type: AccountType;
  isSalary: boolean;
  currentBalance: number;
  lastReconciledAt: string | null;
  rolloverPolicy: RolloverPolicy;
  createdAt: string;
};

/** Returned by GET /api/accounts/salary-suggestion */
export type SalarySuggestion = {
  accountId: string;
  accountName: string;
  amount: number;
  entryDate: string;
  planMonthYear: string;
} | null;

export type DashboardTransaction = {
  id: string;
  sourceAccountId: string | null;
  destinationAccountId: string | null;
  planMonthYear: string;
  budgetItemId: string | null;
  budgetCategoryId: string | null;
  expenseGroupId: string | null;
  type: TransactionType;
  description: string;
  amount: number;
  entryDate: string;
  createdAt: string;
};

export type DashboardBudgetItem = {
  id: string;
  name: string;
  plannedAmount: number;
  frequency: string;
  isAuto: boolean;
  targetAmount: number | null;
  targetDate: string | null;
  currentAmount: number | null;
  status: BudgetItemStatus;
  notes: string | null;
  expenseGroups: { id: string; name: string; plannedAmount: number }[];
  billingSchedule: BillingSchedule | null;
  fundedByAccountId: string | null;
};

export type DashboardCategory = {
  id: string;
  name: string;
  type: BudgetCategoryType;
  carryForwardBalance: number;
  items: DashboardBudgetItem[];
};

export type SweepLogBreakdownItem = {
  itemId: string;
  itemName: string;
  amount: number;
};

export type SweepLogEntry = {
  id: string;
  sweptAt: string;
  undoneAt: string | null;
  totalSwept: number;
  destinationType: "item" | "category_carry_forward" | "none";
  destinationId: string | null;
  destinationName: string | null;
  breakdown: SweepLogBreakdownItem[];
};

export type DashboardPlan = {
  id: string;
  totalIncome: number;
  totalExpense: number;
  isAudited: boolean;
  categories: DashboardCategory[];
  transactions: DashboardTransaction[];
  sweepLogs: SweepLogEntry[];
};

export type CategoryDefault = {
  name: string;
  plannedTotal: number;
  items: { name: string; plannedAmount: number }[];
};

export type PlanBootResponse = {
  plan: DashboardPlan;
  accounts: DashboardAccount[];
  categoryDefaults: Record<string, CategoryDefault>;
  trackedGoalItemIds: string[];
};

export type CashFlowRow = {
  id: string;
  entryDate: Date;
  description: string;
  amount: number;
  type: TransactionType;
  accountId: string;
  accountName: string;
  budgetItemId: string | null;
  categoryId: string | null;
  categoryName: string | null;
  subcategoryName: string | null;
};
