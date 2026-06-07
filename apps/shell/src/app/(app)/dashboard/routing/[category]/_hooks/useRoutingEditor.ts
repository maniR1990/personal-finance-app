"use client";

import { useState, useMemo } from "react";
import { toast } from "@personalfinance/platform";
import { apiMutate } from "@/lib/api-client";
import { ROUTES } from "@/lib/api-routes";
import type { ExpenseGroupDraft, BillingDraft, DefaultItem, DisplayRow, AddedDisplayRow } from "../_lib/types";
import { buildSaveItems } from "../_lib/save-payload";

export type RoutingEditorState = ReturnType<typeof useRoutingEditor>;

export function useRoutingEditor(
  planId: string,
  category: string,
  categoryTitle: string,
  baseRows: DefaultItem[] | null,
  actualByName: Record<string, number>,
  refetch: () => Promise<void>,
) {
  const [editedAmounts, setEditedAmounts] = useState<Record<number, number>>({});
  const [editedBilling, setEditedBilling] = useState<Record<number, BillingDraft>>({});
  const [editedFunding, setEditedFunding] = useState<Record<number, string | null>>({});
  const [editedAddedBilling, setEditedAddedBilling] = useState<Record<number, BillingDraft>>({});
  const [editedAddedFunding, setEditedAddedFunding] = useState<Record<number, string | null>>({});
  const [deletedIndexes, setDeletedIndexes] = useState<Set<number>>(new Set());
  const [addedRows, setAddedRows] = useState<DefaultItem[]>([]);
  const [newName, setNewName] = useState("");
  const [newAmount, setNewAmount] = useState(0);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [editedGroups, setEditedGroups] = useState<Record<number, ExpenseGroupDraft[]>>({});
  const [newGroupName, setNewGroupName] = useState<Record<number, string>>({});
  const [newGroupAmount, setNewGroupAmount] = useState<Record<number, number>>({});
  const [saving, setSaving] = useState(false);

  const isDirty =
    Object.keys(editedAmounts).length > 0 ||
    Object.keys(editedBilling).length > 0 ||
    Object.keys(editedFunding).length > 0 ||
    deletedIndexes.size > 0 ||
    addedRows.length > 0 ||
    Object.keys(editedGroups).length > 0;

  const displayRows = useMemo<DisplayRow[]>(() => {
    return (baseRows ?? [])
      .map((r, i) => {
        const originalGroups = r.expenseGroups ?? [];
        const groups = editedGroups[i] ?? originalGroups;
        const groupSum = groups.length > 0 ? groups.reduce((s, g) => s + g.plannedAmount, 0) : null;
        return {
          baseIndex: i,
          id: r.id,
          name: r.name,
          planned: groupSum ?? editedAmounts[i] ?? r.plannedAmount,
          actual: actualByName[r.name] ?? 0,
          originalGroups,
        };
      })
      .filter((r) => !deletedIndexes.has(r.baseIndex))
      .map((r) => ({ ...r, variance: r.actual - r.planned }));
  }, [baseRows, editedAmounts, editedGroups, deletedIndexes, actualByName]);

  const addedDisplayRows = useMemo<AddedDisplayRow[]>(() => {
    return addedRows.map((r, i) => ({
      addedIndex: i,
      name: r.name,
      planned: r.plannedAmount,
      actual: 0,
      variance: -r.plannedAmount,
    }));
  }, [addedRows]);

  const allDisplayRows = useMemo(
    () => [...displayRows, ...addedDisplayRows],
    [displayRows, addedDisplayRows],
  );

  // ── Readers ──────────────────────────────────────────────────────────────────

  function getBillingForRow(baseIndex: number): BillingDraft {
    if (baseIndex in editedBilling) return editedBilling[baseIndex];
    return baseRows?.[baseIndex]?.billingSchedule ?? null;
  }

  function getGroupsForRow(baseIndex: number, originalGroups: ExpenseGroupDraft[]): ExpenseGroupDraft[] {
    return editedGroups[baseIndex] ?? originalGroups;
  }

  function getFundingForRow(baseIndex: number): string | null {
    if (baseIndex in editedFunding) return editedFunding[baseIndex];
    return baseRows?.[baseIndex]?.fundedByAccountId ?? null;
  }

  // ── Billing ──────────────────────────────────────────────────────────────────

  function handleBillingChange(baseIndex: number, schedule: BillingDraft) {
    setEditedBilling((prev) => ({ ...prev, [baseIndex]: schedule }));
  }

  // ── Funding ──────────────────────────────────────────────────────────────────

  function handleFundingChange(baseIndex: number, value: string | null) {
    setEditedFunding((prev) => ({ ...prev, [baseIndex]: value }));
  }

  function getBillingForAdded(addedIndex: number): BillingDraft {
    return editedAddedBilling[addedIndex] ?? null;
  }

  function getFundingForAdded(addedIndex: number): string | null {
    return editedAddedFunding[addedIndex] ?? null;
  }

  function handleAddedBillingChange(addedIndex: number, schedule: BillingDraft) {
    setEditedAddedBilling((prev) => ({ ...prev, [addedIndex]: schedule }));
  }

  function handleAddedFundingChange(addedIndex: number, value: string | null) {
    setEditedAddedFunding((prev) => ({ ...prev, [addedIndex]: value }));
  }

  // ── Amounts ──────────────────────────────────────────────────────────────────

  function handleAmountChange(baseIndex: number, value: number) {
    setEditedAmounts((prev) => ({ ...prev, [baseIndex]: value }));
  }

  // ── Groups ───────────────────────────────────────────────────────────────────

  function resolveGroups(baseIndex: number): ExpenseGroupDraft[] {
    return editedGroups[baseIndex] ?? baseRows?.[baseIndex]?.expenseGroups ?? [];
  }

  function handleGroupNameChange(baseIndex: number, groupIndex: number, value: string) {
    setEditedGroups((prev) => {
      const current = prev[baseIndex] ?? resolveGroups(baseIndex);
      return { ...prev, [baseIndex]: current.map((g, i) => i === groupIndex ? { ...g, name: value } : g) };
    });
  }

  function handleGroupAmountChange(baseIndex: number, groupIndex: number, value: number) {
    setEditedGroups((prev) => {
      const current = prev[baseIndex] ?? resolveGroups(baseIndex);
      return { ...prev, [baseIndex]: current.map((g, i) => i === groupIndex ? { ...g, plannedAmount: value } : g) };
    });
  }

  function handleDeleteGroup(baseIndex: number, groupIndex: number) {
    setEditedGroups((prev) => {
      const current = prev[baseIndex] ?? resolveGroups(baseIndex);
      return { ...prev, [baseIndex]: current.filter((_, i) => i !== groupIndex) };
    });
  }

  function handleAddGroup(baseIndex: number) {
    const name = (newGroupName[baseIndex] ?? "").trim();
    if (!name) return;
    const amount = Math.max(0, newGroupAmount[baseIndex] ?? 0);
    setEditedGroups((prev) => {
      const current = prev[baseIndex] ?? resolveGroups(baseIndex);
      return { ...prev, [baseIndex]: [...current, { name, plannedAmount: amount }] };
    });
    setNewGroupName((prev) => ({ ...prev, [baseIndex]: "" }));
    setNewGroupAmount((prev) => ({ ...prev, [baseIndex]: 0 }));
  }

  // ── Rows ─────────────────────────────────────────────────────────────────────

  function toggleExpand(baseIndex: number) {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      next.has(baseIndex) ? next.delete(baseIndex) : next.add(baseIndex);
      return next;
    });
  }

  function handleAddRow() {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setAddedRows((prev) => [...prev, { name: trimmed, plannedAmount: Math.max(0, newAmount) }]);
    setNewName("");
    setNewAmount(0);
  }

  function handleAddedAmountChange(addedIndex: number, value: number) {
    setAddedRows((prev) => prev.map((r, i) => i === addedIndex ? { ...r, plannedAmount: value } : r));
  }

  function handleDeleteBase(baseIndex: number) {
    setDeletedIndexes((prev) => new Set([...prev, baseIndex]));
    setEditedAmounts((prev) => { const next = { ...prev }; delete next[baseIndex]; return next; });
    setEditedBilling((prev) => { const next = { ...prev }; delete next[baseIndex]; return next; });
    setEditedFunding((prev) => { const next = { ...prev }; delete next[baseIndex]; return next; });
    setEditedGroups((prev) => { const next = { ...prev }; delete next[baseIndex]; return next; });
    setExpandedItems((prev) => { const next = new Set(prev); next.delete(baseIndex); return next; });
  }

  function handleDeleteAdded(addedIndex: number) {
    setAddedRows((prev) => prev.filter((_, i) => i !== addedIndex));
    setEditedAddedBilling((prev) => {
      const next: Record<number, BillingDraft> = {};
      for (const [k, v] of Object.entries(prev)) {
        const idx = Number(k);
        if (idx < addedIndex) next[idx] = v;
        else if (idx > addedIndex) next[idx - 1] = v;
      }
      return next;
    });
    setEditedAddedFunding((prev) => {
      const next: Record<number, string | null> = {};
      for (const [k, v] of Object.entries(prev)) {
        const idx = Number(k);
        if (idx < addedIndex) next[idx] = v;
        else if (idx > addedIndex) next[idx - 1] = v;
      }
      return next;
    });
  }

  // ── Save ─────────────────────────────────────────────────────────────────────

  function resetEditState() {
    setEditedAmounts({});
    setEditedBilling({});
    setEditedFunding({});
    setEditedAddedBilling({});
    setEditedAddedFunding({});
    setDeletedIndexes(new Set());
    setAddedRows([]);
    setEditedGroups({});
    setNewName("");
    setNewAmount(0);
  }

  async function handleSave() {
    if (!planId || !baseRows) return;
    const missingAnchor = displayRows.some((r) => {
      const billing = getBillingForRow(r.baseIndex);
      return billing != null && billing.frequency !== "MONTHLY" && billing.anchorMonth == null;
    });
    if (missingAnchor) {
      toast.error("Set an anchor month for all non-monthly billing schedules before saving.");
      return;
    }
    setSaving(true);
    const items = buildSaveItems(
      displayRows,
      addedDisplayRows,
      newName,
      newAmount,
      baseRows,
      editedBilling,
      editedFunding,
      editedGroups,
      editedAddedBilling,
      editedAddedFunding,
    );
    try {
      await apiMutate(
        ROUTES.plans.categoryBySlug(planId, category),
        { method: "PATCH", body: JSON.stringify({ items }) },
        { successMessage: `${categoryTitle} budget saved` },
      );
      resetEditState();
      await refetch();
    } catch {
      // handled by apiMutate toast
    } finally {
      setSaving(false);
    }
  }

  return {
    saving,
    isDirty,
    expandedItems,
    newGroupName,
    newGroupAmount,
    newName,
    newAmount,
    displayRows,
    addedDisplayRows,
    allDisplayRows,
    getBillingForRow,
    getGroupsForRow,
    getFundingForRow,
    getBillingForAdded,
    getFundingForAdded,
    handleBillingChange,
    handleFundingChange,
    handleAddedBillingChange,
    handleAddedFundingChange,
    handleAmountChange,
    toggleExpand,
    handleGroupNameChange,
    handleGroupAmountChange,
    handleDeleteGroup,
    handleAddGroup,
    handleAddRow,
    handleAddedAmountChange,
    handleDeleteBase,
    handleDeleteAdded,
    handleSave,
    setNewName,
    setNewAmount,
    setNewGroupName,
    setNewGroupAmount,
  };
}
