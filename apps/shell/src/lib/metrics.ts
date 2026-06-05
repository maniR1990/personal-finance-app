import type { DashboardAccount, PlanBootResponse } from "./dashboard-types";

/** Sum liquid bank balances (cash + savings). */
export function totalBankCash(accounts: DashboardAccount[]): number {
  return accounts
    .filter((a) => a.type !== "CREDIT_CARD")
    .reduce((sum, a) => sum + a.currentBalance, 0);
}

/** Credit card balances owed (positive = debt). */
export function totalCreditCardDebt(accounts: DashboardAccount[]): number {
  return accounts
    .filter((a) => a.type === "CREDIT_CARD")
    .reduce((sum, a) => sum + Math.max(0, a.currentBalance), 0);
}

export function computeVitals(boot: PlanBootResponse) {
  const bankCash = totalBankCash(boot.accounts);
  return {
    bankCash,
    ccDebt: totalCreditCardDebt(boot.accounts),
    monthRemaining: bankCash - boot.plan.totalExpense,
    cashRunway: boot.plan.totalExpense > 0 ? bankCash / boot.plan.totalExpense : null,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function compactInr(n: number): string {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${Math.round(n / 1000)}k`;
  return `₹${n}`;
}
