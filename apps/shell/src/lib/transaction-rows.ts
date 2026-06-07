import type { CashFlowRow, DashboardAccount, PlanBootResponse } from "./dashboard-types";

export function buildCashFlowRows(boot: PlanBootResponse): CashFlowRow[] {
  const accountMap = new Map(boot.accounts.map((a) => [a.id, a.name]));

  const itemMap = new Map<string, { categoryId: string; categoryName: string; itemName: string }>();
  const categoryMap = new Map<string, string>();
  for (const cat of boot.plan.categories) {
    categoryMap.set(cat.id, cat.name);
    for (const item of cat.items) {
      itemMap.set(item.id, { categoryId: cat.id, categoryName: cat.name, itemName: item.name });
    }
  }

  return (boot.plan.transactions ?? [])
    .filter((tx) => tx.type === "EXPENSE" || tx.type === "INCOME")
    .map((tx) => {
      const accountId = tx.sourceAccountId ?? tx.destinationAccountId ?? "";
      const itemInfo = tx.budgetItemId ? itemMap.get(tx.budgetItemId) : null;
      const categoryId = itemInfo?.categoryId ?? tx.budgetCategoryId ?? null;
      const categoryName = itemInfo?.categoryName ?? (tx.budgetCategoryId ? (categoryMap.get(tx.budgetCategoryId) ?? null) : null);
      return {
        id: tx.id,
        entryDate: new Date(tx.entryDate),
        description: tx.description,
        amount: tx.amount,
        type: tx.type,
        accountId,
        accountName: accountMap.get(accountId) ?? "—",
        budgetItemId: tx.budgetItemId,
        categoryId,
        categoryName,
        subcategoryName: itemInfo?.itemName ?? null,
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
