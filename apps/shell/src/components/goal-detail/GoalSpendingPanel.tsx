"use client";

import { useState } from "react";
import { Icon } from "@personalfinance/platform";
import { formatInr } from "../../lib/metrics";
import type { GoalLineItem } from "./types";

interface Props {
  lineItems: GoalLineItem[];
  onSave: (items: GoalLineItem[]) => void;
  onCancelExpense: (lineItemId: string) => Promise<void>;
}

type LineItemStatus = "pending" | "settled" | "cancelled";

function resolveStatus(item: GoalLineItem): LineItemStatus {
  if (item.status === "cancelled") return "cancelled";
  if (item.status === "settled") return "settled";
  return "pending";
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

const EMPTY_FORM = { name: "", notes: "", plannedAmount: "", actualAmount: "" };

function formFromItem(item: GoalLineItem) {
  return {
    name: item.name,
    notes: item.notes ?? "",
    plannedAmount: String(item.plannedAmount),
    actualAmount: item.actualAmount != null ? String(item.actualAmount) : "",
  };
}

export function GoalSpendingPanel({ lineItems, onSave, onCancelExpense }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  // Totals over non-cancelled items only
  const activeItems = lineItems.filter((i) => resolveStatus(i) !== "cancelled");
  const settledItems = activeItems.filter((i) => resolveStatus(i) === "settled");
  const cancelledCount = lineItems.length - activeItems.length;
  const totalPlanned = activeItems.reduce((s, i) => s + i.plannedAmount, 0);
  const totalActual = settledItems.reduce((s, i) => s + (i.actualAmount ?? 0), 0);
  const netVariance = totalActual - totalPlanned;

  const hardDelete = (id: string) => onSave(lineItems.filter((i) => i.id !== id));

  const handleCancel = async (lineItemId: string) => {
    setCancellingId(lineItemId);
    try {
      await onCancelExpense(lineItemId);
    } finally {
      setCancellingId(null);
    }
  };

  const startEdit = (item: GoalLineItem) => {
    if (resolveStatus(item) !== "pending") return;
    setShowForm(false);
    setEditingId(item.id);
    setEditForm(formFromItem(item));
  };

  const cancelEdit = () => setEditingId(null);

  const saveEdit = () => {
    if (editingId === null) return;
    const planned = parseFloat(editForm.plannedAmount);
    const actual = editForm.actualAmount.trim() ? parseFloat(editForm.actualAmount) : null;
    if (!editForm.name.trim() || isNaN(planned)) return;

    const existing = lineItems.find((i) => i.id === editingId);
    const wasPending = resolveStatus(existing!) === "pending";
    const nowHasActual = actual != null && actual > 0;

    onSave(
      lineItems.map((i) =>
        i.id === editingId
          ? {
              ...i, // preserves status, settledAt, cancelledAt
              name: editForm.name.trim(),
              notes: editForm.notes.trim() || null,
              plannedAmount: planned,
              actualAmount: actual,
              // Auto-settle on first actual amount entry
              ...(wasPending && nowHasActual
                ? { status: "settled", settledAt: new Date().toISOString() }
                : {}),
            }
          : i,
      ),
    );
    setEditingId(null);
  };

  const add = () => {
    const planned = parseFloat(form.plannedAmount);
    const actual = form.actualAmount.trim() ? parseFloat(form.actualAmount) : null;
    if (!form.name.trim() || isNaN(planned)) return;
    const hasActual = actual != null && actual > 0;
    onSave([
      ...lineItems,
      {
        id: "",
        name: form.name.trim(),
        notes: form.notes.trim() || null,
        plannedAmount: planned,
        actualAmount: actual,
        ...(hasActual ? { status: "settled", settledAt: new Date().toISOString() } : {}),
      },
    ]);
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  return (
    <div className="pf-goal-panel">
      <div className="pf-goal-panel__header">
        <span className="pf-goal-panel__title">Plan &amp; Spending</span>
        {!showForm && !editingId && (
          <button
            type="button"
            className="pf-btn pf-btn--ghost pf-btn--sm"
            onClick={() => setShowForm(true)}
          >
            + Add item
          </button>
        )}
      </div>
      <div className="pf-goal-panel__body">
        <table className="pf-goal-spend-table">
          <thead>
            <tr>
              <th style={{ textAlign: "left" }}>Line Item</th>
              <th>Planned</th>
              <th>Actual</th>
              <th>Variance</th>
              <th style={{ width: "5rem" }}><span className="pf-sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {lineItems.length === 0 && (
              <tr>
                <td colSpan={5} className="pf-goal-spend-table__empty">
                  No line items yet
                </td>
              </tr>
            )}

            {lineItems.map((item) => {
              const status = resolveStatus(item);

              if (editingId === item.id) {
                return (
                  <tr key={item.id} className="pf-goal-spend-row pf-goal-spend-row--editing">
                    <td colSpan={5}>
                      <div className="pf-goal-add-form__grid pf-goal-add-form__grid--spend">
                        <input
                          className="pf-input pf-input--sm"
                          placeholder="Item name *"
                          value={editForm.name}
                          onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                          autoFocus
                        />
                        <input
                          className="pf-input pf-input--sm"
                          placeholder="Notes (optional)"
                          value={editForm.notes}
                          onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
                        />
                        <input
                          className="pf-input pf-input--sm"
                          type="number"
                          placeholder="Planned ₹ *"
                          value={editForm.plannedAmount}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, plannedAmount: e.target.value }))
                          }
                        />
                        <input
                          className="pf-input pf-input--sm"
                          type="number"
                          placeholder="Actual ₹ — settles the item"
                          value={editForm.actualAmount}
                          onChange={(e) =>
                            setEditForm((f) => ({ ...f, actualAmount: e.target.value }))
                          }
                        />
                      </div>
                      <div className="pf-goal-add-form__actions">
                        <button
                          type="button"
                          className="pf-btn pf-btn--ghost pf-btn--sm"
                          onClick={cancelEdit}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="pf-btn pf-btn--primary pf-btn--sm"
                          onClick={saveEdit}
                        >
                          Save
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }

              const variance =
                item.actualAmount != null ? item.actualAmount - item.plannedAmount : null;

              return (
                <tr
                  key={item.id}
                  className={`pf-goal-spend-row pf-goal-spend-row--${status}`}
                >
                  <td>
                    <span className="pf-goal-spend-row__name">{item.name}</span>
                    {item.notes && (
                      <span className="pf-goal-spend-row__notes">{item.notes}</span>
                    )}
                    {status === "settled" && (
                      <span className="pf-goal-status-chip pf-goal-status-chip--settled">
                        ✓ Settled
                        {item.settledAt && (
                          <span className="pf-goal-spend__settled-date">
                            {formatDate(item.settledAt)}
                          </span>
                        )}
                      </span>
                    )}
                    {status === "cancelled" && (
                      <span className="pf-goal-status-chip pf-goal-status-chip--cancelled">
                        Cancelled
                      </span>
                    )}
                  </td>
                  <td className="pf-goal-spend-row__amount">{formatInr(item.plannedAmount)}</td>
                  <td className="pf-goal-spend-row__amount">
                    {item.actualAmount != null ? (
                      formatInr(item.actualAmount)
                    ) : (
                      <span className="pf-goal-spend__actual--pending">pending</span>
                    )}
                  </td>
                  <td className="pf-goal-spend-row__amount">
                    {status !== "cancelled" && variance != null ? (
                      <span
                        className={
                          variance > 0
                            ? "pf-goal-spend__variance--over"
                            : "pf-goal-spend__variance--under"
                        }
                      >
                        {variance > 0 ? "+" : ""}
                        {formatInr(variance)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td>
                    <div className="pf-goal-spend-row__actions">
                      {status === "pending" && (
                        <>
                          <button
                            type="button"
                            className="pf-goal-spend-row__action-btn"
                            aria-label={`Edit ${item.name}`}
                            onClick={() => startEdit(item)}
                          >
                            <Icon name="pencilSimple" size="xs" />
                          </button>
                          <button
                            type="button"
                            className="pf-goal-spend-row__action-btn pf-goal-spend-row__action-btn--delete"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => hardDelete(item.id)}
                          >
                            <Icon name="trash" size="xs" />
                          </button>
                        </>
                      )}
                      {status === "settled" && (
                        <button
                          type="button"
                          className="pf-goal-spend-row__action-btn pf-goal-spend-row__action-btn--cancel"
                          aria-label={`Cancel expense ${item.name}`}
                          title="Cancel expense — creates a refund contribution"
                          disabled={cancellingId === item.id}
                          onClick={() => handleCancel(item.id)}
                        >
                          {cancellingId === item.id ? (
                            "…"
                          ) : (
                            <Icon name="arrowCounterClockwise" size="xs" />
                          )}
                        </button>
                      )}
                      {status === "cancelled" && (
                        <button
                          type="button"
                          className="pf-goal-spend-row__action-btn pf-goal-spend-row__action-btn--delete"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => hardDelete(item.id)}
                        >
                          <Icon name="trash" size="xs" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {lineItems.length > 0 && (
            <tfoot>
              <tr className="pf-goal-spend-row--totals">
                <td>
                  {settledItems.length} of {activeItems.length} settled
                  {cancelledCount > 0 && (
                    <span className="pf-goal-spend__cancelled-note">
                      {" "}· {cancelledCount} cancelled
                    </span>
                  )}
                </td>
                <td className="pf-goal-spend-row__amount">{formatInr(totalPlanned)}</td>
                <td className="pf-goal-spend-row__amount">
                  {settledItems.length > 0 ? formatInr(totalActual) : "—"}
                </td>
                <td className="pf-goal-spend-row__amount">
                  {settledItems.length > 0 ? (
                    <span
                      className={
                        netVariance > 0
                          ? "pf-goal-spend__variance--over"
                          : "pf-goal-spend__variance--under"
                      }
                    >
                      {netVariance > 0 ? "+" : ""}
                      {formatInr(netVariance)}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>

        {showForm && (
          <div className="pf-goal-add-form">
            <div className="pf-goal-add-form__grid pf-goal-add-form__grid--spend">
              <input
                className="pf-input pf-input--sm"
                placeholder="Item name *"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
              <input
                className="pf-input pf-input--sm"
                placeholder="Notes (optional)"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              />
              <input
                className="pf-input pf-input--sm"
                type="number"
                placeholder="Planned ₹ *"
                value={form.plannedAmount}
                onChange={(e) => setForm((f) => ({ ...f, plannedAmount: e.target.value }))}
              />
              <input
                className="pf-input pf-input--sm"
                type="number"
                placeholder="Actual ₹ — settles the item"
                value={form.actualAmount}
                onChange={(e) => setForm((f) => ({ ...f, actualAmount: e.target.value }))}
              />
            </div>
            <div className="pf-goal-add-form__actions">
              <button
                type="button"
                className="pf-btn pf-btn--ghost pf-btn--sm"
                onClick={() => {
                  setShowForm(false);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="pf-btn pf-btn--primary pf-btn--sm"
                onClick={add}
              >
                Add item
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
