import type { DonutChartSlice, BudgetBarRow, LifestyleCreepPoint } from "@personalfinance/platform";
import type { PlanBootResponse } from "./dashboard-types";
import type { PlanMonthSummary } from "./plan-history-types";

export function buildDonutSlices(boot: PlanBootResponse): DonutChartSlice[] {
  const byCategory = new Map<string, { label: string; actual: number; id: string }>();

  for (const tx of (boot.plan.transactions ?? [])) {
    if (tx.type !== "EXPENSE") continue;
    const item = boot.plan.categories
      .flatMap((c) => c.items.map((i) => ({ ...i, categoryId: c.id, categoryName: c.name })))
      .find((i) => i.id === tx.budgetItemId);
    const label = item?.name ?? item?.categoryName ?? "Uncategorized";
    const id = item?.categoryId ?? "uncategorized";
    const prev = byCategory.get(id) ?? { label, actual: 0, id };
    prev.actual += tx.amount;
    byCategory.set(id, prev);
  }

  return [...byCategory.values()]
    .sort((a, b) => b.actual - a.actual)
    .map((row) => ({ id: row.id, label: row.label, actual: row.actual }));
}

export function buildVarianceRows(boot: PlanBootResponse): BudgetBarRow[] {
  const actualByItem = new Map<string, number>();
  for (const tx of (boot.plan.transactions ?? [])) {
    if (tx.type !== "EXPENSE" || !tx.budgetItemId) continue;
    actualByItem.set(
      tx.budgetItemId,
      (actualByItem.get(tx.budgetItemId) ?? 0) + tx.amount,
    );
  }

  const byName = new Map<string, BudgetBarRow>();
  for (const c of boot.plan.categories) {
    for (const item of c.items) {
      const actual = actualByItem.get(item.id) ?? 0;
      const existing = byName.get(item.name);
      if (existing) {
        existing.actual += actual;
      } else {
        byName.set(item.name, {
          category: item.name,
          planned: item.plannedAmount,
          actual,
        });
      }
    }
  }
  return [...byName.values()]
    .filter((r) => r.planned > 0 || r.actual > 0)
    .slice(0, 12);
}

/** Multi-month spending trend for lifestyle area chart. */
export function buildLifestylePointsFromHistory(
  summaries: PlanMonthSummary[],
): LifestyleCreepPoint[] {
  return summaries.map((s) => ({
    month: s.monthLabel,
    expense: s.totalExpense,
  }));
}

/** Income (planned bar) vs expense (actual bar) by month. */
export function buildIncomeExpenseTrendRows(
  summaries: PlanMonthSummary[],
): BudgetBarRow[] {
  return summaries.map((s) => ({
    category: s.monthLabel,
    planned: s.totalIncome,
    actual: s.totalExpense,
  }));
}

/** Fallback when history is empty — current boot month only. */
export function buildLifestylePointsFromBoot(boot: PlanBootResponse): LifestyleCreepPoint[] {
  const txs = boot.plan.transactions ?? [];
  const expense = txs
    .filter((t) => t.type === "EXPENSE")
    .reduce((s, t) => s + t.amount, 0);
  const monthYear = txs[0]?.planMonthYear;
  return [{ month: monthYear ?? "This month", expense }];
}

export function buildIncomeOutflows(boot: PlanBootResponse) {
  const txs = boot.plan.transactions ?? [];
  const income = txs
    .filter((t) => t.type === "INCOME")
    .reduce((s, t) => s + t.amount, 0);
  const expense = txs
    .filter((t) => t.type === "EXPENSE")
    .reduce((s, t) => s + t.amount, 0);
  const savings = txs
    .filter((t) => t.type === "TRANSFER")
    .reduce((s, t) => s + t.amount, 0);

  return {
    sourceLabel: "Total income",
    outflows: [
      { label: "Expenses", value: expense },
      { label: "Transfers & savings", value: savings },
      { label: "Remaining", value: Math.max(0, income - expense - savings) },
    ].filter((o) => o.value > 0),
    income,
  };
}
