"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Icon,
} from "@personalfinance/platform";
import Link from "next/link";
import { useState } from "react";
import { goalEmoji } from "../../lib/goal-config";
import { computeHealthStatus, progressColor } from "../../lib/goal-utils";
import { monthsRemaining } from "../../lib/date-utils";
import type { DashboardBudgetItem } from "../../lib/dashboard-types";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { apiMutate } from "../../lib/api-client";
import { ROUTES } from "../../lib/api-routes";
import { useGoalTracker } from "../../hooks/useGoalTracker";
import { AbandonGoalDialog } from "./AbandonGoalDialog";
import { CompleteGoalDialog } from "./CompleteGoalDialog";
import { DeleteGoalDialog } from "./DeleteGoalDialog";
import { EditGoalDialog } from "./EditGoalDialog";

type GoalWithCategory = DashboardBudgetItem & {
  categoryName: string;
  categoryId: string;
  categoryType?: "SINKING_FUND" | "INVESTMENT";
  priority?: "high" | "medium" | "low";
  assetLocation?: string;
};

type GoalRowProps = {
  goal: GoalWithCategory;
  onFund: () => void;
};

function formatCompact(n: number): string {
  if (n >= 1_00_00_000) return `₹${(n / 1_00_00_000).toFixed(1)}Cr`;
  if (n >= 1_00_000) {
    const l = n / 1_00_000;
    return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(1)}L`;
  }
  if (n >= 1_000) {
    const k = n / 1_000;
    return `₹${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return `₹${n}`;
}

export function GoalRow({ goal, onFund }: GoalRowProps) {
  const isDraft = goal.status === "DRAFT";
  const target = goal.targetAmount ?? 0;
  const funded = goal.currentAmount ?? 0;
  const pct = target > 0 ? Math.min(100, Math.round((funded / target) * 100)) : 0;
  const isComplete = pct >= 100;
  const emoji = goalEmoji(goal.name);
  const color = isDraft ? "var(--pf-color-text-muted)" : progressColor(pct);

  const health = isDraft ? "none" : computeHealthStatus(pct, goal.targetDate);
  const months = goal.targetDate ? monthsRemaining(goal.targetDate) : null;

  const monthlyRequired =
    !isDraft && goal.targetDate && months !== null && months > 0 && !isComplete
      ? Math.ceil((target - funded) / months)
      : null;

  const draftPace =
    isDraft && target > 0 && months !== null && months > 0
      ? Math.ceil((target - funded) / months)
      : null;

  const [completeOpen, setCompleteOpen] = useState(false);
  const [abandonOpen, setAbandonOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [activating, setActivating] = useState(false);
  const [reverting, setReverting] = useState(false);

  const { refetch } = usePlanBootContext();
  const { untrack } = useGoalTracker();

  const handleRevertToDraft = async () => {
    setReverting(true);
    try {
      await apiMutate(
        ROUTES.goals.revertDraft(goal.id),
        { method: "PATCH" },
        { successMessage: `"${goal.name}" moved back to draft — pace removed from budget.` },
      );
      await refetch();
    } finally {
      setReverting(false);
    }
  };

  const handleActivate = async () => {
    setActivating(true);
    try {
      await apiMutate(
        ROUTES.goals.activate(goal.id),
        { method: "PATCH" },
        { successMessage: `"${goal.name}" is now live — pacing injected into your monthly budget.` },
      );
      await refetch();
    } finally {
      setActivating(false);
    }
  };

  const statusLabel =
    isComplete ? "Fully Funded"
    : health === "overdue" ? "Overdue"
    : health === "at-risk" ? "Attention"
    : health === "on-track" ? "On track"
    : "—";

  const statusMod =
    isComplete ? "funded"
    : health === "overdue" || health === "at-risk" ? "attention"
    : health === "on-track" ? "on-track"
    : "none";

  return (
    <>
      <div className={`pf-goal-row${isDraft ? " pf-goal-row--draft" : ""}`}>
        {/* Emoji icon box */}
        <div className="pf-goal-row__icon">
          <span role="img" aria-hidden="true">{emoji}</span>
        </div>

        {/* Name + type tag — links to goal detail page */}
        <Link href={`/goals/${goal.id}`} className="pf-goal-row__info pf-goal-row__info--link">
          <span className="pf-goal-row__name" title={goal.name}>{goal.name}</span>
          {goal.categoryType && (
            <span
              className={`pf-goal-row__type-tag pf-goal-row__type-tag--${
                goal.categoryType === "INVESTMENT" ? "investment" : "sinking"
              }`}
            >
              {goal.categoryType === "INVESTMENT" ? "Investment" : "Sinking"}
            </span>
          )}
        </Link>

        {/* Progress bar + pace */}
        <div className="pf-goal-row__bar-area">
          <div className="pf-goal-row__bar-track">
            {pct > 0 && (
              <div
                className="pf-goal-row__bar-fill"
                style={{ width: `${pct}%`, background: color }}
              />
            )}
          </div>
          {monthlyRequired !== null && (
            <span className="pf-goal-row__pace">
              <span aria-hidden="true">↻</span>
              {formatCompact(monthlyRequired)}/mo
            </span>
          )}
          {isDraft && draftPace !== null && (
            <span className="pf-goal-row__pace pf-goal-row__pace--draft">
              <span aria-hidden="true">↻</span>
              {formatCompact(draftPace)}/mo est.
            </span>
          )}
          {monthlyRequired === null && !(isDraft && draftPace !== null) && goal.plannedAmount > 0 && (
            <span className="pf-goal-row__pace">
              {formatCompact(goal.plannedAmount)}/mo allocated
            </span>
          )}
        </div>

        {/* Funded / Target — stacked: bold funded above, muted "of ₹target" below */}
        <div className="pf-goal-row__amounts">
          <span className="pf-goal-row__funded">{formatCompact(funded)}</span>
          <span className="pf-goal-row__target">of {formatCompact(target)}</span>
        </div>

        {/* Status badge */}
        {!isDraft ? (
          statusMod !== "none" && (
            <span className={`pf-goal-row__status pf-goal-row__status--${statusMod}`}>
              {(health === "at-risk" || health === "overdue") && (
                <span aria-hidden="true">⚠</span>
              )}
              {(health === "on-track" || isComplete) && (
                <span aria-hidden="true">✓</span>
              )}
              {statusLabel}
            </span>
          )
        ) : (
          <span className="pf-goal-row__status pf-goal-row__status--draft">Draft</span>
        )}

        {/* Kebab menu */}
        {(goal.status === "ACTIVE" || goal.status === "DRAFT") && (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <button type="button" className="pf-goal-card__kebab" aria-label="More actions">
                <Icon name="dotsThreeVertical" size="sm" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                <Icon name="pencilSimple" size="sm" />
                Edit
              </DropdownMenuItem>
              {isDraft && (
                <DropdownMenuItem onSelect={() => void handleActivate()} disabled={activating}>
                  {activating ? "Activating…" : "Activate Goal →"}
                </DropdownMenuItem>
              )}
              {!isDraft && (
                <DropdownMenuItem onSelect={() => void handleRevertToDraft()} disabled={reverting}>
                  <Icon name="arrowsClockwise" size="sm" />
                  {reverting ? "Moving to draft…" : "Move to Draft"}
                </DropdownMenuItem>
              )}
              {!isDraft && !isComplete && (
                <DropdownMenuItem onSelect={() => onFund()}>
                  <Icon name="arrowRight" size="sm" />
                  Fund Goal
                </DropdownMenuItem>
              )}
              {!isDraft && (
                <DropdownMenuItem onSelect={() => setCompleteOpen(true)}>
                  <Icon name="checkCircle" size="sm" weight="duotone" />
                  Mark Complete
                </DropdownMenuItem>
              )}
              {!isDraft && (
                <DropdownMenuItem onSelect={() => setAbandonOpen(true)}>
                  Cancel Goal
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => void untrack(goal.id, goal.name)}>
                Remove from goals list
              </DropdownMenuItem>
              <DropdownMenuItem destructive onSelect={() => setDeleteOpen(true)}>
                <Icon name="trash" size="sm" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <EditGoalDialog open={editOpen} onOpenChange={setEditOpen} goal={goal} />
      <DeleteGoalDialog open={deleteOpen} onOpenChange={setDeleteOpen} itemId={goal.id} goalName={goal.name} />
      <CompleteGoalDialog open={completeOpen} onOpenChange={setCompleteOpen} itemId={goal.id} goalName={goal.name} />
      <AbandonGoalDialog open={abandonOpen} onOpenChange={setAbandonOpen} itemId={goal.id} goalName={goal.name} />
    </>
  );
}
