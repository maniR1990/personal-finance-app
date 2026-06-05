"use client";

import { useState, useRef } from "react";
import { monthsRemaining } from "../../lib/date-utils";
import { formatInr } from "../../lib/metrics";
import type { GoalItem } from "../../hooks/useGoalItems";
import type { GoalDetail } from "./types";

interface MetricCardProps {
  label: string;
  value: string;
  sub?: string;
}

function MetricCard({ label, value, sub }: MetricCardProps) {
  return (
    <div className="pf-goal-metrics__card">
      <span className="pf-goal-metrics__label">{label}</span>
      <span className="pf-goal-metrics__value">{value}</span>
      {sub && <span className="pf-goal-metrics__sub">{sub}</span>}
    </div>
  );
}

interface Props {
  goal: GoalItem;
  detail: GoalDetail;
  onSaveTargetDate?: (date: string | null) => Promise<void>;
}

export function GoalMetricsStrip({ goal, detail, onSaveTargetDate }: Props) {
  const [editingDate, setEditingDate] = useState(false);
  const [dateValue, setDateValue] = useState(goal.targetDate ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  const plannedSpend = detail.lineItems.reduce((s, i) => s + i.plannedAmount, 0);
  const spentSoFar = detail.lineItems.reduce((s, i) => s + (i.actualAmount ?? 0), 0);
  const months = goal.targetDate ? monthsRemaining(goal.targetDate) : null;

  const savedPct = goal.targetAmount
    ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
    : 0;

  const commitDate = async () => {
    setEditingDate(false);
    if (!onSaveTargetDate) return;
    const trimmed = dateValue.trim();
    await onSaveTargetDate(trimmed || null);
  };

  const startEditDate = () => {
    if (!onSaveTargetDate) return;
    setDateValue(goal.targetDate ?? "");
    setEditingDate(true);
    setTimeout(() => inputRef.current?.showPicker?.(), 50);
  };

  return (
    <div className="pf-goal-metrics">
      {goal.targetAmount != null && (
        <MetricCard
          label="Saved"
          value={formatInr(goal.currentAmount)}
          sub={`of ${formatInr(goal.targetAmount)} · ${savedPct}%`}
        />
      )}
      <MetricCard
        label="Monthly Plan"
        value={formatInr(goal.plannedAmount)}
        sub={goal.isAuto ? "auto-funded" : "manual"}
      />
      <MetricCard
        label="Planned Spend"
        value={plannedSpend > 0 ? formatInr(plannedSpend) : "—"}
        sub={`${detail.lineItems.length} line item${detail.lineItems.length === 1 ? "" : "s"}`}
      />
      <MetricCard
        label="Spent So Far"
        value={spentSoFar > 0 ? formatInr(spentSoFar) : "—"}
        sub={plannedSpend > 0 ? `${Math.round((spentSoFar / plannedSpend) * 100)}% of plan` : undefined}
      />

      {/* TARGET DATE — click to edit */}
      <div
        className={`pf-goal-metrics__card${onSaveTargetDate ? " pf-goal-metrics__card--editable" : ""}`}
        onClick={!editingDate ? startEditDate : undefined}
        title={onSaveTargetDate ? "Click to set target date" : undefined}
      >
        <span className="pf-goal-metrics__label">Target Date</span>
        {editingDate ? (
          <input
            ref={inputRef}
            className="pf-goal-metrics__date-input"
            type="date"
            value={dateValue}
            onChange={(e) => setDateValue(e.target.value)}
            onBlur={commitDate}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitDate();
              if (e.key === "Escape") { setEditingDate(false); setDateValue(goal.targetDate ?? ""); }
            }}
            onClick={(e) => e.stopPropagation()}
            autoFocus
          />
        ) : (
          <span className="pf-goal-metrics__value">
            {goal.targetDate
              ? new Date(goal.targetDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
              : "—"}
          </span>
        )}
        {!editingDate && months !== null && (
          <span className="pf-goal-metrics__sub">
            {months < 0
              ? `${Math.abs(months)} mo overdue`
              : months === 0
                ? "this month"
                : `${months} mo left`}
          </span>
        )}
        {!editingDate && !goal.targetDate && onSaveTargetDate && (
          <span className="pf-goal-metrics__sub pf-goal-metrics__sub--hint">click to set</span>
        )}
      </div>
    </div>
  );
}
