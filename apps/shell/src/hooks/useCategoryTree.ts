"use client";

import { usePlanBootContext } from "../providers/PlanBootProvider";
import { ROUTING_SLOTS } from "../lib/category-routing";
import {
  INCOME_CATEGORIES,
  type Tier1Option,
  type Tier2Option,
  type Tier3Option,
} from "../lib/category-config";

export type { Tier1Option, Tier2Option, Tier3Option };

export function useCategoryTree(txType: "EXPENSE" | "INCOME"): Tier1Option[] {
  const { data } = usePlanBootContext();

  if (txType === "INCOME") return INCOME_CATEGORIES;

  const categories = data?.plan.categories ?? [];

  return ROUTING_SLOTS.flatMap((slot) => {
    const matching = slot.filter(categories);
    if (matching.length === 0) return [];

    const primary = matching[0]!;
    const allItems = matching.flatMap((cat) =>
      cat.items
        .filter((i) => i.status === "ACTIVE")
        .map((item) => ({
          id: item.id,
          name: item.name,
          groups: (item.expenseGroups ?? []).map((g) => ({
            id: g.id,
            name: g.name,
          })),
        })),
    );

    return [
      {
        id: primary.id,
        name: slot.title,
        type: primary.type,
        items: allItems,
      },
    ];
  });
}
