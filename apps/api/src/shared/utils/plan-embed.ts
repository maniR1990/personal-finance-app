import type { BudgetCategory, BudgetItem, MonthlyPlan } from "../../../generated/prisma";

export function findItemInPlan(
  plan: MonthlyPlan,
  itemId: string,
): { categoryIndex: number; itemIndex: number; item: BudgetItem } | null {
  for (let ci = 0; ci < plan.categories.length; ci++) {
    const cat = plan.categories[ci];
    if (!cat) continue;
    for (let ii = 0; ii < cat.items.length; ii++) {
      const item = cat.items[ii];
      if (item?.id === itemId) {
        return { categoryIndex: ci, itemIndex: ii, item };
      }
    }
  }
  return null;
}

export function cloneCategories(
  categories: BudgetCategory[],
): BudgetCategory[] {
  return structuredClone(categories);
}
