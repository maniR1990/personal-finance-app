"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { monthsRemaining } from "../../lib/date-utils";
import { goalEmoji } from "../../lib/goal-config";
import { computeHealthStatus } from "../../lib/goal-utils";
import type { GoalItem } from "../../hooks/useGoalItems";
import type { GoalDetail } from "./types";

const STATUS_LABEL: Record<string, string> = {
  funded: "Funded",
  overdue: "Overdue",
  "at-risk": "At Risk",
  "on-track": "On Track",
  none: "No Target",
};

interface Props {
  goal: GoalItem;
  detail: GoalDetail;
  onSaveDescription: (desc: string) => void;
}

export function GoalDetailHeader({ goal, detail, onSaveDescription }: Props) {
  const pct = goal.targetAmount ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const health = computeHealthStatus(pct, goal.targetDate ?? null);
  const emoji = goalEmoji(goal.name);
  const months = goal.targetDate ? monthsRemaining(goal.targetDate) : null;

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(detail.description ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  const commitDesc = () => {
    setEditing(false);
    onSaveDescription(draft.trim());
  };

  return (
    <div className="pf-goal-detail__header-wrap">
      <Link href="/goals" className="pf-goal-detail__back">← Goals</Link>
      <div className="pf-goal-detail__header">
        <div className="pf-goal-detail__icon" aria-hidden>
          {emoji}
        </div>
        <div className="pf-goal-detail__meta">
          <div className="pf-goal-detail__name-row">
            <h1 className="pf-goal-detail__name">{goal.name}</h1>
            <span className={`pf-goal-detail__status pf-goal-detail__status--${health}`}>
              {STATUS_LABEL[health]}
            </span>
            <span className="pf-goal-detail__type-badge">
              {goal.categoryType === "INVESTMENT" ? "Investment" : "Sinking Fund"}
            </span>
          </div>
          {editing ? (
            <input
              ref={inputRef}
              className="pf-goal-detail__desc-input"
              value={draft}
              autoFocus
              placeholder="Add a description…"
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitDesc}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitDesc();
                if (e.key === "Escape") { setEditing(false); setDraft(detail.description ?? ""); }
              }}
            />
          ) : (
            <button
              type="button"
              className="pf-goal-detail__desc"
              onClick={() => { setDraft(detail.description ?? ""); setEditing(true); }}
            >
              {detail.description || <span className="pf-goal-detail__desc--placeholder">Add a description…</span>}
            </button>
          )}
          {months !== null && (
            <p className="pf-goal-detail__timeline">
              {months < 0
                ? `Target was ${Math.abs(months)} month${Math.abs(months) === 1 ? "" : "s"} ago`
                : months === 0
                  ? "Target is this month"
                  : `${months} month${months === 1 ? "" : "s"} remaining`}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
