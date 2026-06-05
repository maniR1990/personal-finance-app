"use client";

import { formatInr } from "../../lib/metrics";
import { progressColor } from "../../lib/goal-utils";
import type { GoalItem } from "../../hooks/useGoalItems";

interface Props {
  goal: GoalItem;
}

export function GoalProgressBar({ goal }: Props) {
  if (!goal.targetAmount) return null;

  const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
  const color = progressColor(pct);

  return (
    <div className="pf-goal-detail__progress-row">
      <span className="pf-goal-detail__progress-label">
        {formatInr(goal.currentAmount)} of {formatInr(goal.targetAmount)}
      </span>
      <span className="pf-goal-detail__progress-pct">{pct}% funded</span>
      <div className="pf-goal-detail__bar">
        <div
          className="pf-goal-detail__bar-fill"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
