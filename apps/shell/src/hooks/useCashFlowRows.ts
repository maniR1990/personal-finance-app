"use client";

import { useMemo } from "react";
import { buildCashFlowRows } from "../lib/transaction-rows";
import { usePlanBootContext } from "../providers/PlanBootProvider";
import { useCrossFilter } from "../providers/CrossFilterProvider";

export function useCashFlowRows() {
  const { data, loading } = usePlanBootContext();
  const { categoryId } = useCrossFilter();

  const rows = useMemo(() => (data ? buildCashFlowRows(data) : []), [data]);

  const filtered = useMemo(() => {
    if (!categoryId || !data) return rows;
    if (categoryId === "uncategorized") {
      return rows.filter((r) => !r.budgetItemId);
    }
    const itemIds = new Set(
      data.plan.categories
        .filter((c) => c.id === categoryId)
        .flatMap((c) => c.items.map((i) => i.id)),
    );
    return rows.filter((r) => r.budgetItemId != null && itemIds.has(r.budgetItemId));
  }, [rows, categoryId, data]);

  return { data, loading, filtered, isCategoryFiltered: Boolean(categoryId) };
}
