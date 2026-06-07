"use client";

import { useState } from "react";
import { Icon, LedgerDatePicker } from "@personalfinance/platform";
import type { TransactionUpdateInput } from "@personalfinance/core";
import { formatInr } from "../../lib/metrics";
import type { CashFlowRow } from "../../lib/dashboard-types";
import { categoryIcon, categoryPalette } from "./utils/category-icon";

type Props = {
  row: CashFlowRow;
  onUpdate: (id: string, patch: TransactionUpdateInput) => Promise<void>;
  onDelete: () => void;
};

export function TransactionItem({ row, onUpdate, onDelete }: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftDesc, setDraftDesc] = useState(row.description);
  const [draftAmount, setDraftAmount] = useState(String(row.amount));
  const [draftDate, setDraftDate] = useState<Date>(row.entryDate);

  const icon = categoryIcon(row.categoryName);
  const palette = categoryPalette(row.categoryName);
  const sub = row.subcategoryName ?? row.categoryName ?? "Uncategorised";

  function startEdit() {
    setDraftDesc(row.description);
    setDraftAmount(String(row.amount));
    setDraftDate(row.entryDate);
    setIsEditing(true);
  }

  function cancelEdit() {
    setIsEditing(false);
  }

  async function saveEdit() {
    const amount = Number.parseFloat(draftAmount.replace(/,/g, ""));
    if (!draftDesc.trim() || Number.isNaN(amount)) return;
    await onUpdate(row.id, { description: draftDesc.trim(), amount, entryDate: draftDate });
    setIsEditing(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") void saveEdit();
    if (e.key === "Escape") cancelEdit();
  }

  if (isEditing) {
    return (
      <div className="pf-txn-item pf-txn-item--editing">
        <div className={`pf-txn-icon pf-txn-icon--${palette}`}>
          <Icon name={icon} size="sm" />
        </div>
        <div className="pf-txn-edit-fields">
          <input
            className="pf-txn-edit-desc"
            value={draftDesc}
            onChange={(e) => setDraftDesc(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            placeholder="Description"
            aria-label="Description"
          />
          <input
            className="pf-txn-edit-amount"
            type="number"
            value={draftAmount}
            min={0}
            step={1}
            onChange={(e) => setDraftAmount(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Amount"
            aria-label="Amount"
          />
          <LedgerDatePicker
            value={draftDate}
            onChange={(d) => { if (d) setDraftDate(d); }}
            onCommit={() => undefined}
            hideCalendarButton
          />
        </div>
        <div className="pf-txn-edit-actions">
          <button
            type="button"
            className="pf-txn-save-btn"
            onClick={() => void saveEdit()}
            aria-label="Save"
          >
            Save
          </button>
          <button
            type="button"
            className="pf-txn-cancel-btn"
            onClick={cancelEdit}
            aria-label="Cancel"
          >
            Cancel
          </button>
        </div>
        <button
          type="button"
          className="pf-txn-del"
          onClick={onDelete}
          aria-label="Delete transaction"
        >
          <Icon name="trash" size="sm" />
        </button>
      </div>
    );
  }

  return (
    <div className="pf-txn-item" onDoubleClick={startEdit}>
      <div className={`pf-txn-icon pf-txn-icon--${palette}`}>
        <Icon name={icon} size="sm" />
      </div>
      <div className="pf-txn-body">
        <span className="pf-txn-name">{row.description}</span>
        <span className="pf-txn-sub">{sub}</span>
        <div className="pf-txn-tags">
          {row.categoryName && (
            <span className="pf-txn-tag pf-txn-tag--category">{row.categoryName}</span>
          )}
          <span className="pf-txn-tag">{row.accountName}</span>
        </div>
      </div>
      <span className={`pf-txn-amount pf-txn-amount--${row.type === "EXPENSE" ? "expense" : "income"}`}>
        {row.type === "EXPENSE" ? "−" : "+"}
        {formatInr(row.amount)}
      </span>
      <button
        type="button"
        className="pf-txn-edit-btn"
        onClick={startEdit}
        aria-label="Edit transaction"
      >
        <Icon name="pencilSimple" size="sm" />
      </button>
      <button
        type="button"
        className="pf-txn-del"
        onClick={onDelete}
        aria-label="Delete transaction"
      >
        <Icon name="trash" size="sm" />
      </button>
    </div>
  );
}
