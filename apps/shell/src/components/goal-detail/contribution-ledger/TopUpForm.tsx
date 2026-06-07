"use client";

import { useState } from "react";
import { COPY } from "../constants/copy";
import { currentMonthValue } from "./date-utils";

interface Props {
  onAdd: (input: { month: string; amount: number; note?: string | null }) => Promise<void>;
  onCancel: () => void;
}

export function TopUpForm({ onAdd, onCancel }: Props) {
  const maxMonth = currentMonthValue();
  const [month, setMonth]   = useState(maxMonth);
  const [amount, setAmount] = useState("");
  const [note, setNote]     = useState("");
  const [saving, setSaving] = useState(false);

  const canSubmit = month.length === 7 && parseFloat(amount) > 0;

  const handleAdd = async () => {
    if (!canSubmit) return;
    const paise = Math.round(parseFloat(amount) * 100);
    setSaving(true);
    try {
      await onAdd({ month, amount: paise, note: note.trim() || null });
      setAmount("");
      setNote("");
      setMonth(maxMonth);
      onCancel();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pf-topup-form">
      <div className="pf-topup-form__grid">
        <div>
          <label className="pf-label pf-label--xs">{COPY.contributions.monthLabel}</label>
          <input
            className="pf-input pf-input--sm"
            type="month"
            value={month}
            max={maxMonth}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>
        <div>
          <label className="pf-label pf-label--xs">{COPY.contributions.amountLabel}</label>
          <input
            className="pf-input pf-input--sm"
            type="number"
            min="0"
            step="any"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
          />
        </div>
        <div className="pf-topup-form__note">
          <label className="pf-label pf-label--xs">{COPY.contributions.noteLabel}</label>
          <input
            className="pf-input pf-input--sm"
            type="text"
            placeholder="Optional"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
      </div>
      <div className="pf-topup-form__actions">
        <button
          type="button"
          className="pf-btn pf-btn--ghost pf-btn--sm"
          onClick={onCancel}
          disabled={saving}
        >
          {COPY.contributions.cancelBtn}
        </button>
        <button
          type="button"
          className="pf-btn pf-btn--primary pf-btn--sm"
          onClick={() => void handleAdd()}
          disabled={!canSubmit || saving}
        >
          {saving ? "…" : COPY.contributions.topUpBtn}
        </button>
      </div>
    </div>
  );
}
