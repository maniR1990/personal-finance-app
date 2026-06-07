"use client";

import { useMemo } from "react";
import { usePlanBootContext } from "../providers/PlanBootProvider";
import type { DashboardBudgetItem, DashboardCategory } from "../lib/dashboard-types";

export type GoalItem = DashboardBudgetItem & {
  categoryName: string;
  categoryId: string;
  categoryType: DashboardCategory["type"];
};

export function useGoalItems(): GoalItem[] {
  const { data } = usePlanBootContext();
  return useMemo(() => {
    if (!data) return [];
    const tracked = new Set(data.trackedGoalItemIds);
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    return data.plan.categories
      .filter((c) => c.type === "SINKING_FUND" || c.type === "INVESTMENT")
      .flatMap((c) =>
        c.items
          .filter(
            (i) =>
              tracked.has(i.id) &&
              (i.status === "DRAFT" || i.status === "ACTIVE" || i.status === "COMPLETED"),
          )
          .map((item) => ({
            ...item,
            categoryName: c.name,
            categoryId: c.id,
            categoryType: c.type,
          })),
      )
      .filter((item) => {
        if (seenIds.has(item.id)) return false;
        seenIds.add(item.id);
        const nameKey = item.name.toLowerCase().trim();
        if (seenNames.has(nameKey)) return false;
        seenNames.add(nameKey);
        return true;
      });
  }, [data]);
}
