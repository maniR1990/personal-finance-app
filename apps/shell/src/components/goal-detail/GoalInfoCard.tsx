"use client";

import { useState, useRef } from "react";
import { formatInr } from "../../lib/metrics";
import { monthsRemaining } from "../../lib/date-utils";
import { computeHealthStatus } from "../../lib/goal-utils";
import { COPY } from "./constants/copy";
import type { LiveBalance } from "./types";
import type { GoalItem } from "../../hooks/useGoalItems";

interface Props {
  goal: GoalItem;
  liveBalance: LiveBalance | null;
  onSaveTargetDate: (date: string | null) => Promise<void>;
}

const HEALTH_LABEL: Record<string, string> = {
  funded:   COPY.infoCard.onTrackFunded,
  on_track: COPY.infoCard.onTrackYes,
  at_risk:  COPY.infoCard.onTrackAtRisk,
  overdue:  COPY.infoCard.onTrackOverdue,
  none:     "—",
};

const HEALTH_CLASS: Record<string, string> = {
  funded:   "pf-goal-info__value--funded",
  on_track: "pf-goal-info__value--success",
  at_risk:  "pf-goal-info__value--warning",
  overdue:  "pf-goal-info__value--error",
  none:     "",
};

interface InfoRowProps {
  label: string;
  children: React.ReactNode;
}

function InfoRow({ label, children }: InfoRowProps) {
  return (
    <div className="pf-goal-info__row">
      <span className="pf-goal-info__label">{label}</span>
      <span className="pf-goal-info__value">{children}</span>
    </div>
  );
}

export function GoalInfoCard({ goal, liveBalance, onSaveTargetDate }: Props) {
  const [editingDate, setEditingDate]   = useState(false);
  const [dateValue, setDateValue]       = useState(goal.targetDate ?? "");
  const inputRef                        = useRef<HTMLInputElement>(null);

  const pct = goal.targetAmount && goal.targetAmount > 0
    ? Math.min(100, Math.round(((liveBalance?.balance ?? 0) / 100 / goal.targetAmount) * 100))
    : 0;
  const health  = computeHealthStatus(pct, goal.targetDate);
  const months  = goal.targetDate ? monthsRemaining(goal.targetDate) : null;

  const startEditDate = () => {
    setDateValue(goal.targetDate ?? "");
    setEditingDate(true);
    setTimeout(() => inputRef.current?.showPicker?.(), 50);
  };

  const commitDate = async () => {
    setEditingDate(false);
    const trimmed = dateValue.trim();
    await onSaveTargetDate(trimmed || null);
  };

  const monthsActiveLabel = liveBalance?.contributionMonthCount
    ? `${liveBalance.contributionMonthCount} month${liveBalance.contributionMonthCount === 1 ? "" : "s"}`
    : "—";

  return (
    <div className="pf-goal-panel pf-goal-info-card">
      <div className="pf-goal-panel__header">
        <span className="pf-goal-panel__title">{COPY.infoCard.title}</span>
      </div>
      <div className="pf-goal-panel__body pf-goal-info-card__body">

        <InfoRow label={COPY.infoCard.monthlyTarget}>
          {formatInr(goal.plannedAmount)}
          <span className="pf-goal-info__sub">
            {goal.isAuto ? " · auto-funded" : " · manual"}
          </span>
        </InfoRow>

        <InfoRow label={COPY.infoCard.targetAmount}>
          {goal.targetAmount ? formatInr(goal.targetAmount) : "—"}
        </InfoRow>

        {/* Target date — click to edit */}
        <div className="pf-goal-info__row pf-goal-info__row--editable"
          onClick={!editingDate ? startEditDate : undefined}
          title={COPY.infoCard.clickToSetDate}
        >
          <span className="pf-goal-info__label">{COPY.infoCard.targetDate}</span>
          {editingDate ? (
            <input
              ref={inputRef}
              className="pf-goal-info__date-input"
              type="date"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              onBlur={() => void commitDate()}
              onKeyDown={(e) => {
                if (e.key === "Enter") void commitDate();
                if (e.key === "Escape") { setEditingDate(false); setDateValue(goal.targetDate ?? ""); }
              }}
              onClick={(e) => e.stopPropagation()}
              autoFocus
            />
          ) : (
            <span className="pf-goal-info__value pf-goal-info__value--editable">
              {goal.targetDate
                ? new Date(goal.targetDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
                : <span className="pf-goal-info__hint">{COPY.infoCard.clickToSetDate}</span>}
              {months !== null && goal.targetDate && (
                <span className="pf-goal-info__sub">
                  {" · "}
                  {months < 0 ? `${Math.abs(months)} mo overdue` : months === 0 ? "this month" : `${months} mo left`}
                </span>
              )}
            </span>
          )}
        </div>

        <InfoRow label={COPY.infoCard.monthsContributing}>
          {monthsActiveLabel}
        </InfoRow>

        <InfoRow label={COPY.infoCard.onTrack}>
          <span className={`pf-goal-info__value ${HEALTH_CLASS[health] ?? ""}`}>
            {HEALTH_LABEL[health] ?? "—"}
          </span>
        </InfoRow>

      </div>
    </div>
  );
}
