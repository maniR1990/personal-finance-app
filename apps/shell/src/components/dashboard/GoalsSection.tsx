"use client";

import { Button, Icon } from "@personalfinance/platform";
import { useMemo } from "react";
import { useState } from "react";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { monthsRemaining } from "../../lib/date-utils";
import { goalUrgencyScore, computeHealthStatus } from "../../lib/goal-utils";
import { useGoalItems, type GoalItem } from "../../hooks/useGoalItems";
import { formatInr } from "../../lib/metrics";
import { GoalRow } from "./GoalRow";
import { GoalDropTarget } from "./GoalFundingDnd";
import { GoalTrackerPicker } from "./GoalTrackerPicker";

type GoalsSectionProps = {
  onCreateGoal: () => void;
  onFundGoal: (goalId: string, goalName: string) => void;
};

type FilterKey = "all" | "on-track" | "needs-attention" | "funded";

function enrichGoals(items: GoalItem[]) {
  return items.map((g) => {
    const target = g.targetAmount ?? 0;
    const funded = g.currentAmount ?? 0;
    const pct = target > 0 ? Math.min(100, Math.round((funded / target) * 100)) : 0;
    const months = g.targetDate ? monthsRemaining(g.targetDate) : null;
    const health = g.status === "DRAFT" ? ("none" as const) : computeHealthStatus(pct, g.targetDate);
    return { ...g, pct, months, health };
  });
}

function applyFilter(goals: ReturnType<typeof enrichGoals>, filter: FilterKey) {
  return goals
    .filter((g) => {
      if (g.status === "DRAFT") return filter === "all";
      if (filter === "funded") return g.pct >= 100;
      if (filter === "on-track") return g.pct < 100 && g.targetDate && g.months !== null && g.months > 2;
      if (filter === "needs-attention") return g.pct < 100 && g.targetDate && g.months !== null && g.months <= 2;
      return true;
    })
    .sort((a, b) => goalUrgencyScore(a) - goalUrgencyScore(b));
}

type TimelineGroup = {
  key: string;
  label: string;
  monthsFromNow: number | null;
  urgency: string;
  goals: ReturnType<typeof enrichGoals>;
};

function buildTimelineGroups(goals: ReturnType<typeof enrichGoals>): TimelineGroup[] {
  const drafts = goals.filter((g) => g.status === "DRAFT");
  const active = goals.filter((g) => g.status !== "DRAFT");

  const groupMap = new Map<string, ReturnType<typeof enrichGoals>>();
  for (const g of active) {
    const key = g.targetDate ? g.targetDate.substring(0, 7) : "__none__";
    if (!groupMap.has(key)) groupMap.set(key, []);
    groupMap.get(key)!.push(g);
  }

  const now = new Date();

  const groups: TimelineGroup[] = [...groupMap.entries()]
    .sort(([a], [b]) => {
      if (a === "__none__") return 1;
      if (b === "__none__") return -1;
      return a.localeCompare(b);
    })
    .map(([key, gs]) => {
      let label = "Open";
      let monthsFromNow: number | null = null;

      if (key !== "__none__") {
        const [year, month] = key.split("-").map(Number);
        label = new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
          month: "short",
          year: "numeric",
        });
        monthsFromNow = (year - now.getFullYear()) * 12 + (month - 1 - now.getMonth());
      }

      let urgency = "on-track";
      if (gs.some((g) => g.health === "overdue")) urgency = "overdue";
      else if (gs.some((g) => g.health === "at-risk")) urgency = "at-risk";
      else if (gs.every((g) => g.health === "funded" || g.pct >= 100)) urgency = "funded";

      return { key, label, monthsFromNow, urgency, goals: gs };
    });

  if (drafts.length > 0) {
    groups.push({
      key: "__draft__",
      label: "Drafts",
      monthsFromNow: null,
      urgency: "draft",
      goals: drafts,
    });
  }

  return groups;
}

function GoalsTimeline({
  goals,
  onFundGoal,
}: {
  goals: ReturnType<typeof enrichGoals>;
  onFundGoal: (goalId: string, goalName: string) => void;
}) {
  if (goals.length === 0) {
    return (
      <p className="pf-caption" style={{ padding: "0.375rem 0" }}>
        No goals in this group
      </p>
    );
  }

  const groups = buildTimelineGroups(goals);

  return (
    <div className="pf-goals-timeline">
      {groups.map((group, idx) => {
        const isLast = idx === groups.length - 1;
        const isDraftGroup = group.key === "__draft__";
        const hasDate = group.key !== "__none__" && !isDraftGroup;
        const parts = hasDate ? group.label.split(" ") : [];
        const isNow = hasDate && (group.monthsFromNow ?? 1) <= 0;

        return (
          <div
            key={group.key}
            className={`pf-goals-tl-group${!isLast ? " pf-goals-tl-group--line" : ""}`}
          >
            {/* Left: timeline node */}
            <div className="pf-goals-tl-track">
              <div className="pf-goals-tl-node">
                <div className={`pf-goals-tl-dot pf-goals-tl-dot--${group.urgency}`} />
                {hasDate ? (
                  <>
                    <span className="pf-goals-tl-month">
                      {parts[0]}
                      <br />
                      {parts[1]}
                    </span>
                    <span
                      className={`pf-goals-tl-badge pf-goals-tl-badge--${isNow ? "now" : "months"}`}
                    >
                      {isNow ? "NOW" : `${group.monthsFromNow}mo`}
                    </span>
                  </>
                ) : (
                  <span className="pf-goals-tl-month pf-goals-tl-month--label">{group.label}</span>
                )}
              </div>
            </div>

            {/* Right: goal rows */}
            <div className="pf-goals-tl-rows">
              {group.goals.map((goal) => (
                <GoalDropTarget key={goal.id} goalId={goal.id} goalName={goal.name}>
                  <GoalRow goal={goal} onFund={() => onFundGoal(goal.id, goal.name)} />
                </GoalDropTarget>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function GoalsSection({ onCreateGoal, onFundGoal }: GoalsSectionProps) {
  const { loading, data } = usePlanBootContext();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [pickerOpen, setPickerOpen] = useState(false);

  const allGoals = useGoalItems();

  const untrackedCount = useMemo(() => {
    if (!data) return 0;
    const tracked = new Set(data.trackedGoalItemIds);
    return data.plan.categories
      .filter((c) => c.type === "SINKING_FUND" || c.type === "INVESTMENT")
      .flatMap((c) => c.items)
      .filter((i) => !tracked.has(i.id) && (i.status === "DRAFT" || i.status === "ACTIVE"))
      .length;
  }, [data]);

  const filteredGoals = useMemo(() => {
    const enriched = enrichGoals(allGoals);
    return applyFilter(enriched, filter);
  }, [allGoals, filter]);

  const counts = useMemo(() => {
    const enriched = enrichGoals(allGoals).filter((g) => g.status !== "DRAFT");
    return {
      funded: enriched.filter((g) => g.pct >= 100).length,
      onTrack: enriched.filter((g) => g.pct < 100 && g.targetDate && g.months !== null && g.months > 2).length,
      needsAttention: enriched.filter((g) => g.pct < 100 && g.targetDate && g.months !== null && g.months <= 2).length,
    };
  }, [allGoals]);

  const totalMonthlyCommitment = useMemo(
    () => allGoals.filter((g) => g.status === "ACTIVE").reduce((sum, g) => sum + (g.plannedAmount ?? 0), 0),
    [allGoals],
  );

  if (loading) {
    return <p className="pf-caption">Loading goals…</p>;
  }

  if (allGoals.length === 0) {
    return (
      <>
        <div className="pf-goals-empty">
          <p className="pf-lead">No goals tracked yet</p>
          <p className="pf-caption" style={{ marginBottom: "1rem" }}>
            Create a new goal or add an existing sinking fund / investment item to track here.
          </p>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", justifyContent: "center" }}>
            <Button
              type="button"
              startIcon={<Icon name="plus" size="sm" />}
              onClick={onCreateGoal}
            >
              New goal
            </Button>
            {untrackedCount > 0 && (
              <Button
                type="button"
                variant="outlined"
                onClick={() => setPickerOpen(true)}
              >
                Add existing ({untrackedCount})
              </Button>
            )}
          </div>
        </div>
        <GoalTrackerPicker open={pickerOpen} onOpenChange={setPickerOpen} />
      </>
    );
  }

  const pills: { key: FilterKey; label: string; count?: number }[] = [
    { key: "all", label: "All", count: allGoals.length },
    { key: "needs-attention", label: "Needs Attention", count: counts.needsAttention },
    { key: "on-track", label: "On Track", count: counts.onTrack },
    { key: "funded", label: "Fully Funded", count: counts.funded },
  ];

  return (
    <>
    <div className="pf-goals-section">
      <div className="pf-goals-section__header">
        <div className="pf-goals-filters">
          {pills.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`pf-goals-filter-pill${filter === p.key ? " pf-goals-filter-pill--active" : ""}`}
              onClick={() => setFilter(p.key)}
            >
              {p.label}{p.count !== undefined && p.count > 0 ? ` (${p.count})` : ""}
            </button>
          ))}
        </div>
        <div style={{ display: "flex", gap: "0.375rem" }}>
          {untrackedCount > 0 && (
            <Button
              type="button"
              size="small"
              variant="outlined"
              onClick={() => setPickerOpen(true)}
            >
              Add existing
            </Button>
          )}
          <Button
            type="button"
            size="small"
            startIcon={<Icon name="plus" size="sm" />}
            onClick={onCreateGoal}
          >
            New goal
          </Button>
        </div>
      </div>

      {allGoals.length > 0 && (
        <div className="pf-goals-summary">
          {totalMonthlyCommitment > 0 && (
            <span className="pf-goals-summary__stat">
              <strong className="pf-goals-summary__value">{formatInr(totalMonthlyCommitment)}/mo</strong>
              <span className="pf-goals-summary__label">goal commitment</span>
            </span>
          )}
          {totalMonthlyCommitment > 0 && <span className="pf-goals-summary__sep" aria-hidden="true" />}
          <span className="pf-goals-summary__stat">
            <strong className="pf-goals-summary__value">{allGoals.length}</strong>
            <span className="pf-goals-summary__label">{allGoals.length === 1 ? "goal" : "goals"}</span>
          </span>
          {counts.needsAttention > 0 && (
            <>
              <span className="pf-goals-summary__sep" aria-hidden="true" />
              <span className="pf-goals-summary__stat pf-goals-summary__stat--warn">
                <strong className="pf-goals-summary__value">{counts.needsAttention}</strong>
                <span className="pf-goals-summary__label">needs attention</span>
              </span>
            </>
          )}
          {counts.funded > 0 && (
            <>
              <span className="pf-goals-summary__sep" aria-hidden="true" />
              <span className="pf-goals-summary__stat pf-goals-summary__stat--success">
                <strong className="pf-goals-summary__value">{counts.funded}</strong>
                <span className="pf-goals-summary__label">funded</span>
              </span>
            </>
          )}
        </div>
      )}

      <GoalsTimeline goals={filteredGoals} onFundGoal={onFundGoal} />
    </div>
    <GoalTrackerPicker open={pickerOpen} onOpenChange={setPickerOpen} />
    </>
  );
}
