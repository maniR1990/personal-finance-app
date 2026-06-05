"use client";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Icon,
} from "@personalfinance/platform";
import { useState } from "react";
import { formatInr } from "../../lib/metrics";
import { monthsRemaining } from "../../lib/date-utils";
import { goalEmoji } from "../../lib/goal-config";
import {
  computeHealthStatus,
  buildTimePill,
  progressColor,
} from "../../lib/goal-utils";
import type { HealthStatus } from "../../lib/goal-utils";
import type { DashboardBudgetItem } from "../../lib/dashboard-types";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { apiMutate } from "../../lib/api-client";
import { ROUTES } from "../../lib/api-routes";
import { GoalFundingForm } from "./GoalFundingForm";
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

type GoalCardProps = {
  goal: GoalWithCategory;
  onFund: () => void;
};

function formatTargetDate(targetDate: string): string {
  const parts = targetDate.split("-");
  return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

// ── Card ──────────────────────────────────────────────────────────────────────

export function GoalCard({ goal, onFund }: GoalCardProps) {
  const isDraft = goal.status === "DRAFT";
  const target = goal.targetAmount ?? 0;
  const funded = goal.currentAmount ?? 0;
  const pct = target > 0 ? Math.min(100, Math.round((funded / target) * 100)) : 0;
  const isComplete = pct >= 100;
  const emoji = goalEmoji(goal.name);
  const color = isDraft ? "var(--pf-color-text-muted)" : progressColor(pct);

  const health = isDraft ? "none" : computeHealthStatus(pct, goal.targetDate);
  const months = goal.targetDate ? monthsRemaining(goal.targetDate) : null;

  // Draft simulation: pace based on full target ÷ remaining months
  const draftPace =
    isDraft && target > 0 && months !== null && months > 0
      ? Math.ceil((target - funded) / months)
      : null;

  const monthlyRequired =
    !isDraft && goal.targetDate && months !== null && months > 0 && !isComplete
      ? Math.ceil((target - funded) / months)
      : null;

  const timePill = isDraft ? null : buildTimePill(health, months, isComplete);

  const [completeOpen, setCompleteOpen] = useState(false);
  const [abandonOpen, setAbandonOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [activating, setActivating] = useState(false);

  const { refetch } = usePlanBootContext();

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

  return (
    <article
      className={[
        "pf-goal-card",
        isDraft ? "pf-goal-card--draft" : "",
        !isDraft && goal.categoryType === "SINKING_FUND" ? "pf-goal-card--sinking" : "",
        !isDraft && goal.categoryType === "INVESTMENT" ? "pf-goal-card--investment" : "",
        isComplete ? "pf-goal-card--complete" : "",
        health === "overdue" ? "pf-goal-card--overdue" : "",
        health === "at-risk" ? "pf-goal-card--at-risk" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* ── Header: emoji + title (left) | DRAFT badge / time pill + kebab (right) ── */}
      <div className="pf-goal-card__header">
        <div className="pf-goal-card__title-group">
          <span className="pf-goal-card__emoji" role="img" aria-hidden="true">{emoji}</span>
          <div className="pf-goal-card__title-stack">
            <h3 className="pf-goal-card__name" title={goal.name}>{goal.name}</h3>
            {goal.categoryType && (
              <span className={`pf-goal-card__type-tag pf-goal-card__type-tag--${goal.categoryType === "INVESTMENT" ? "investment" : "sinking"}`}>
                {goal.categoryType === "INVESTMENT" ? "Investment" : "Sinking Fund"}
              </span>
            )}
          </div>
        </div>
        <div className="pf-goal-card__header-right">
          {isDraft ? (
            <span className="pf-goal-card__draft-badge">DRAFT</span>
          ) : (
            timePill && (
              <span className={`pf-goal-card__time-pill pf-goal-card__time-pill--${timePill.mod}`}>
                {timePill.label}
              </span>
            )
          )}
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
                <DropdownMenuItem destructive onSelect={() => setDeleteOpen(true)}>
                  <Icon name="trash" size="sm" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* ── Micro progress track ── */}
      <div className="pf-goal-card__progress-wrap">
        <div className="pf-goal-card__progress-track">
          {pct > 0 && (
            <div
              className="pf-goal-card__progress-fill"
              style={{
                width: `${pct}%`,
                background: color,
                transition: "width 0.55s cubic-bezier(.4,0,.2,1)",
              }}
            />
          )}
        </div>
        <span className="pf-goal-card__progress-pct" style={{ color }}>{pct}%</span>
      </div>

      {/* ── Metrics block ── */}
      <div className="pf-goal-card__metrics">
        <p className="pf-goal-card__amounts">
          <span className="pf-goal-card__funded">{formatInr(funded)}</span>
          <span className="pf-goal-card__sep"> / </span>
          <span className="pf-goal-card__target">{formatInr(target)}</span>
        </p>

        {!isDraft && goal.targetDate && (
          <p className="pf-goal-card__deadline-date">Due {formatTargetDate(goal.targetDate)}</p>
        )}

        {isDraft && draftPace !== null && (
          <p className="pf-goal-card__draft-pace">
            ⚡ Draft Simulation: Requires {formatInr(draftPace)}/mo
          </p>
        )}
        {isDraft && draftPace === null && target > 0 && (
          <p className="pf-goal-card__draft-pace pf-goal-card__draft-pace--warn">
            ⚠ Set a target date to simulate pacing
          </p>
        )}

        {!isDraft && monthlyRequired !== null && !isComplete && (
          <p className="pf-goal-card__pace">Required: {formatInr(monthlyRequired)} / mo</p>
        )}
        {!isDraft && isComplete && (
          <p className="pf-goal-card__pace pf-goal-card__pace--sweep">Sweeps from Surplus</p>
        )}
      </div>

      {/* ── Asset location ── */}
      {goal.assetLocation && (
        <p className="pf-goal-card__location">📍 {goal.assetLocation}</p>
      )}

      {/* ── Draft: Activate button ── */}
      {isDraft && (
        <div className="pf-goal-card__fund-area">
          <button
            type="button"
            className="pf-goal-activate-btn"
            disabled={activating}
            onClick={() => void handleActivate()}
          >
            {activating ? "Activating…" : "Activate Goal →"}
          </button>
        </div>
      )}

      {/* ── Active: inline fund flow ── */}
      {goal.status === "ACTIVE" && !isComplete && (
        <GoalFundingForm
          goalId={goal.id}
          goalName={goal.name}
          monthlyRequired={monthlyRequired}
          onFund={onFund}
        />
      )}

      {/* ── Complete badge ── */}
      {isComplete && (
        <div className="pf-goal-card__complete-badge">🎉 Fully Funded!</div>
      )}

      {goal.status === "COMPLETED" && (
        <p className="pf-caption pf-goal-card__completed-label">Completed</p>
      )}

      {/* ── Dialogs ── */}
      <EditGoalDialog open={editOpen} onOpenChange={setEditOpen} goal={goal} />
      <DeleteGoalDialog open={deleteOpen} onOpenChange={setDeleteOpen} itemId={goal.id} goalName={goal.name} />
      <CompleteGoalDialog open={completeOpen} onOpenChange={setCompleteOpen} itemId={goal.id} goalName={goal.name} />
      <AbandonGoalDialog open={abandonOpen} onOpenChange={setAbandonOpen} itemId={goal.id} goalName={goal.name} />
    </article>
  );
}
