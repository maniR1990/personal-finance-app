"use client";

import { useState } from "react";
import { Icon } from "@personalfinance/platform";
import { formatInr } from "../../../lib/metrics";
import { BADGE_CONFIG, resolveState } from "../constants/badges";
import { COPY } from "../constants/copy";
import { fromPaise } from "../utils";
import type { GoalContribution } from "../types";
import { ContributionBadge } from "./ContributionBadge";

interface Props {
  contribution: GoalContribution;
  onUpdate: (
    id: string,
    patch: { amount?: number; status?: "ACTIVE" | "SKIPPED" | "CANCELLED"; note?: string | null },
    updatedAt: string,
  ) => Promise<void>;
}

function formatDate(month: string): string {
  const [y, m] = month.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ContributionRow({ contribution: c, onUpdate }: Props) {
  const state = resolveState(c);
  const config = BADGE_CONFIG[state];

  const [editing, setEditing] = useState(false);
  const [amountStr, setAmountStr] = useState(String(fromPaise(c.amount)));
  const [noteStr, setNoteStr] = useState(c.note ?? "");
  const [setZeroConfirm, setSetZeroConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const cancelEdit = () => {
    setEditing(false);
    setAmountStr(String(fromPaise(c.amount)));
    setNoteStr(c.note ?? "");
    setSetZeroConfirm(false);
  };

  const commitSave = async (overrideAmount?: number) => {
    const rawAmount = overrideAmount ?? Math.round(parseFloat(amountStr) * 100);
    if (isNaN(rawAmount)) return;
    const isSkipping = rawAmount === 0;
    setSaving(true);
    try {
      await onUpdate(
        c.id,
        {
          amount: rawAmount,
          status: isSkipping ? "SKIPPED" : "ACTIVE",
          note:   noteStr.trim() || null,
        },
        c.updatedAt,
      );
      setEditing(false);
      setSetZeroConfirm(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSetZero = () => {
    if (setZeroConfirm) {
      void commitSave(0);
    } else {
      setSetZeroConfirm(true);
    }
  };

  if (editing) {
    const seededRupees = fromPaise(c.seededAmount);
    return (
      <div className="pf-contrib-row pf-contrib-row--editing">
        <div className="pf-contrib__edit-form">
          <div className="pf-contrib__edit-top">
            <input
              className="pf-input pf-input--sm pf-contrib__edit-amount"
              type="number"
              min="0"
              step="any"
              placeholder={COPY.contributions.amountLabel}
              value={amountStr}
              onChange={(e) => { setAmountStr(e.target.value); setSetZeroConfirm(false); }}
              autoFocus
            />
            <input
              className="pf-input pf-input--sm pf-contrib__edit-note"
              type="text"
              placeholder={COPY.contributions.noteLabel}
              value={noteStr}
              onChange={(e) => setNoteStr(e.target.value)}
            />
          </div>

          {config.auditHint && seededRupees > 0 && (
            <p className="pf-contrib__audit-hint">
              {config.auditHint(seededRupees)}
            </p>
          )}

          {setZeroConfirm && (
            <p className="pf-contrib__zero-confirm">
              {COPY.contributions.setZeroConfirm(formatInr(seededRupees))}
            </p>
          )}

          <div className="pf-contrib__edit-actions">
            <button
              type="button"
              className="pf-btn pf-btn--ghost pf-btn--sm pf-contrib__set-zero-btn"
              onClick={handleSetZero}
              disabled={saving}
            >
              {setZeroConfirm ? COPY.contributions.confirmSkipBtn : COPY.contributions.setZeroBtn}
            </button>
            <div className="pf-contrib__edit-primary">
              <button
                type="button"
                className="pf-btn pf-btn--ghost pf-btn--sm"
                onClick={cancelEdit}
                disabled={saving}
              >
                {COPY.contributions.cancelBtn}
              </button>
              <button
                type="button"
                className="pf-btn pf-btn--primary pf-btn--sm"
                onClick={() => void commitSave()}
                disabled={saving}
              >
                {saving ? "…" : COPY.contributions.saveBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isPinned = c.type === "OPENING_BALANCE";
  const amountDisplay = c.status === "SKIPPED" || c.amount === 0
    ? <span className="pf-contrib__amount--muted">₹0</span>
    : <span className={config.amountClass}>+{formatInr(fromPaise(c.amount))}</span>;

  return (
    <div className={`pf-contrib-row${isPinned ? " pf-contrib-row--pinned" : ""}`}>
      <span
        className="pf-contrib__dot"
        style={{ background: `var(${config.dotColorVar})` }}
      />
      <span className="pf-contrib__date">
        {isPinned ? COPY.openingBalance.pinnedLabel : formatDate(c.month)}
      </span>
      <ContributionBadge contribution={c} />
      {c.note && <span className="pf-contrib__note">{c.note}</span>}
      <span className="pf-contrib__amount">{amountDisplay}</span>

      {!isPinned && (
        <div className="pf-contrib__row-actions">
          {config.canEdit && (
            <button
              type="button"
              className="pf-contrib__action-btn"
              aria-label="Edit contribution"
              onClick={() => setEditing(true)}
            >
              <Icon name="pencilSimple" size="xs" />
            </button>
          )}
          {config.canDelete && (
            <button
              type="button"
              className="pf-contrib__action-btn pf-contrib__action-btn--delete"
              aria-label="Delete contribution"
              onClick={() => void onUpdate(c.id, { status: "CANCELLED" }, c.updatedAt)}
            >
              <Icon name="trash" size="xs" />
            </button>
          )}
        </div>
      )}

      {isPinned && (
        <span className="pf-contrib__lock">
          <Icon name="lock" size="xs" />
        </span>
      )}
    </div>
  );
}
