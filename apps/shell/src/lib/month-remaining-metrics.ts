import type { PlanBootResponse } from "./dashboard-types";

export type MonthRemainingMetrics = {
  /** Day-of-month cursor (1-based). */
  daysElapsed: number;
  /** Total days in the current calendar month. */
  daysInMonth: number;
  /**
   * Sum of INCOME transactions minus EXPENSE transactions logged so far.
   * Negative means cash outflow exceeds income received to date.
   */
  toDateBalance: number;
  /**
   * Planned total income minus planned total expense for the month.
   * Negative means the plan itself runs at a deficit (funded from savings).
   */
  fullMonthBalance: number;
  /**
   * Sum of planned amounts across ACTIVE items in INVESTMENT categories.
   * Used in the "gap funded from bank cash (incl. ₹X investments)" note.
   */
  investmentTotal: number;
};

export function computeMonthRemainingMetrics(
  data: PlanBootResponse,
  today: Date = new Date(),
): MonthRemainingMetrics {
  const toDateIncome = data.plan.transactions
    .filter((tx) => tx.type === "INCOME")
    .reduce((s, tx) => s + tx.amount, 0);

  const toDateExpense = data.plan.transactions
    .filter((tx) => tx.type === "EXPENSE")
    .reduce((s, tx) => s + tx.amount, 0);

  const investmentTotal = data.plan.categories
    .filter((c) => c.type === "INVESTMENT")
    .flatMap((c) => c.items)
    .filter((item) => item.status === "ACTIVE")
    .reduce((s, item) => s + item.plannedAmount, 0);

  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const totalDays = new Date(year, month, 0).getDate();

  return {
    daysElapsed: today.getDate(),
    daysInMonth: totalDays,
    toDateBalance: toDateIncome - toDateExpense,
    fullMonthBalance: data.plan.totalIncome - data.plan.totalExpense,
    investmentTotal,
  };
}
