import type { BillingSchedule } from "@personalfinance/core";

export type GroupPayload = { id?: string; name: string; plannedAmount: number };

export type ItemPayload = {
  id: string;
  name: string;
  plannedAmount: number;
  expenseGroups: GroupPayload[];
  billingSchedule: BillingSchedule | null;
};

type MinimalItem = {
  id: string;
  name: string;
  status: string;
  plannedAmount: number;
  expenseGroups?: GroupPayload[] | null;
  billingSchedule?: BillingSchedule | null;
};

/** Finds the URL slug for a category by its display name. */
export function slugByCategoryName(
  categoryDefaults: Record<string, { name: string }>,
  catName: string,
): string | null {
  for (const [slug, def] of Object.entries(categoryDefaults)) {
    if (def.name === catName) return slug;
  }
  return null;
}

/**
 * Maps active category items to the PATCH body shape.
 * - billingScheduleOverrides: per-item billing schedule override (item id → BillingSchedule | null)
 * - appendGroupToItemId + newGroup: appends a new expense group to one specific item
 */
export function buildActiveItemPayloads(
  items: MinimalItem[],
  options: {
    billingScheduleOverrides?: Record<string, BillingSchedule | null>;
    appendGroupToItemId?: string;
    newGroup?: GroupPayload;
  } = {},
): ItemPayload[] {
  const { billingScheduleOverrides, appendGroupToItemId, newGroup } = options;
  return items
    .filter((i) => i.status === "ACTIVE")
    .map((i) => {
      const baseGroups: GroupPayload[] = (i.expenseGroups ?? []).map((g) => ({
        id: g.id,
        name: g.name,
        plannedAmount: g.plannedAmount,
      }));
      const expenseGroups =
        appendGroupToItemId === i.id && newGroup
          ? [...baseGroups, newGroup]
          : baseGroups;
      return {
        id: i.id,
        name: i.name,
        plannedAmount: i.plannedAmount,
        expenseGroups,
        billingSchedule:
          billingScheduleOverrides && i.id in billingScheduleOverrides
            ? (billingScheduleOverrides[i.id] ?? null)
            : (i.billingSchedule ?? null),
      };
    });
}

/** Returns the last N days (today first), each normalized to midnight. */
export function buildRecentDays(count: number): Date[] {
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    return d;
  });
}
