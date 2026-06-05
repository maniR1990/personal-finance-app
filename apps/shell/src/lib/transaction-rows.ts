import type { CashFlowRow, DashboardAccount, PlanBootResponse } from "./dashboard-types";

export function buildCashFlowRows(boot: PlanBootResponse): CashFlowRow[] {
  const accountMap = new Map(boot.accounts.map((a) => [a.id, a.name]));

  return (boot.plan.transactions ?? [])
    .filter((tx) => tx.type === "EXPENSE" || tx.type === "INCOME")
    .map((tx) => {
      const accountId = tx.sourceAccountId ?? tx.destinationAccountId ?? "";
      return {
        id: tx.id,
        entryDate: new Date(tx.entryDate),
        description: tx.description,
        amount: tx.amount,
        type: tx.type,
        accountId,
        accountName: accountMap.get(accountId) ?? "—",
        budgetItemId: tx.budgetItemId,
      };
    })
    .sort((a, b) => b.entryDate.getTime() - a.entryDate.getTime());
}

export function accountByType(
  accounts: DashboardAccount[],
  type: DashboardAccount["type"],
) {
  return accounts.filter((a) => a.type === type);
}
