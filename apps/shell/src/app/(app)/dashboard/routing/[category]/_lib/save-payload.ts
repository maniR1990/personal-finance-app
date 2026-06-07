import type { BillingSchedule } from "@personalfinance/core";
import type { DisplayRow, AddedDisplayRow, DefaultItem, ExpenseGroupDraft, BillingDraft } from "./types";

type SaveItem = {
  id?: string;
  name: string;
  plannedAmount: number;
  expenseGroups: { id?: string; name: string; plannedAmount: number }[];
  billingSchedule: BillingSchedule | null;
  fundedByAccountId: string | null;
};

export function buildSaveItems(
  displayRows: DisplayRow[],
  addedDisplayRows: AddedDisplayRow[],
  uncommittedName: string,
  uncommittedAmount: number,
  baseRows: DefaultItem[],
  editedBilling: Record<number, BillingDraft>,
  editedFunding: Record<number, string | null>,
  editedGroups: Record<number, ExpenseGroupDraft[]>,
  editedAddedBilling: Record<number, BillingDraft> = {},
  editedAddedFunding: Record<number, string | null> = {},
): SaveItem[] {
  const fromDisplay: SaveItem[] = displayRows.map((r) => {
    const baseRow = baseRows[r.baseIndex] ?? { name: r.name, plannedAmount: r.planned };
    const billing = r.baseIndex in editedBilling
      ? editedBilling[r.baseIndex]
      : (baseRow.billingSchedule ?? null);
    const groups = editedGroups[r.baseIndex] ?? r.originalGroups;
    return {
      id: r.id,
      name: r.name,
      plannedAmount: r.planned,
      expenseGroups: groups.map((g) => ({ id: g.id, name: g.name, plannedAmount: g.plannedAmount })),
      billingSchedule: billing ? { ...billing, billingAmount: r.planned } : null,
      fundedByAccountId: r.baseIndex in editedFunding
        ? editedFunding[r.baseIndex]
        : (baseRow.fundedByAccountId ?? null),
    };
  });

  const fromAdded: SaveItem[] = addedDisplayRows.map((r) => {
    const billing = editedAddedBilling[r.addedIndex] ?? null;
    return {
      name: r.name,
      plannedAmount: r.planned,
      expenseGroups: [],
      billingSchedule: billing ? { ...billing, billingAmount: r.planned } : null,
      fundedByAccountId: editedAddedFunding[r.addedIndex] ?? null,
    };
  });

  const uncommitted: SaveItem[] = uncommittedName.trim()
    ? [{ name: uncommittedName.trim(), plannedAmount: Math.max(0, uncommittedAmount), expenseGroups: [], billingSchedule: null, fundedByAccountId: null }]
    : [];

  return [...fromDisplay, ...fromAdded, ...uncommitted];
}
