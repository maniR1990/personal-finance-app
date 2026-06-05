import type { BillingSchedule } from "@personalfinance/core";

export type ExpenseGroupDraft = {
  id?: string;
  name: string;
  plannedAmount: number;
};

/** null = no billing schedule configured (implicitly monthly) */
export type BillingDraft = BillingSchedule | null;

export type DefaultItem = {
  id?: string;
  name: string;
  plannedAmount: number;
  expenseGroups?: ExpenseGroupDraft[];
  billingSchedule?: BillingSchedule | null;
  fundedByAccountId?: string | null;
};

export type DisplayRow = {
  baseIndex: number;
  id?: string;
  name: string;
  planned: number;
  actual: number;
  variance: number;
  originalGroups: ExpenseGroupDraft[];
};

export type AddedDisplayRow = {
  addedIndex: number;
  name: string;
  planned: number;
  actual: number;
  variance: number;
};
