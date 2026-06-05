"use client";

import { useMemo } from "react";
import { computeVitals } from "../lib/metrics";
import { usePlanBootContext } from "../providers/PlanBootProvider";

export function useDashboardVitals() {
  const { data, loading } = usePlanBootContext();

  const vitals = data ? computeVitals(data) : null;

  const actualSpent = useMemo(
    () =>
      data
        ? data.plan.transactions
            .filter((tx) => tx.type === "EXPENSE")
            .reduce((sum, tx) => sum + tx.amount, 0)
        : 0,
    [data],
  );

  const actualRemaining = data ? data.plan.totalExpense - actualSpent : null;

  const expenseByCategory = useMemo(
    () =>
      data
        ? data.plan.categories
            .filter((c) => c.type !== "INVESTMENT")
            .map((cat) => ({
              name: cat.name,
              amount: cat.items
                .filter((item) => item.status === "ACTIVE")
                .reduce((sum, item) => sum + item.plannedAmount, 0),
            }))
            .filter((c) => c.amount > 0)
            .sort((a, b) => b.amount - a.amount)
        : [],
    [data],
  );

  return { data, loading, vitals, actualSpent, actualRemaining, expenseByCategory };
}
