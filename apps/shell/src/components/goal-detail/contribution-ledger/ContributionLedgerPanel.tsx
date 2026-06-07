"use client";

import { useState } from "react";
import { formatInr } from "../../../lib/metrics";
import { COPY } from "../constants/copy";
import type { GoalContribution, GoalDetail } from "../types";
import type { GoalItem } from "../../../hooks/useGoalItems";
import { MonthGroup } from "./MonthGroup";
import { TopUpForm } from "./TopUpForm";
import { OpeningBalanceFlow } from "./OpeningBalanceFlow";
import { ContributionRow } from "./ContributionRow";

interface Props {
  goal: GoalItem;
  detail: GoalDetail;
  contributions: GoalContribution[];
  loading: boolean;
  onAdd: (input: { month: string; amount: number; note?: string | null }) => Promise<void>;
  onUpdate: (
    id: string,
    patch: { amount?: number; status?: "ACTIVE" | "SKIPPED" | "CANCELLED"; note?: string | null },
    updatedAt: string,
  ) => Promise<void>;
  onOpeningBalanceConfirmed: () => Promise<void>;
}

/** Group regular contributions by month, sorted newest first. */
function groupByMonth(contributions: GoalContribution[]): [string, GoalContribution[]][] {
  const regular = contributions.filter((c) => c.type !== "OPENING_BALANCE");
  const map = new Map<string, GoalContribution[]>();
  for (const c of regular) {
    const arr = map.get(c.month) ?? [];
    arr.push(c);
    map.set(c.month, arr);
  }
  return [...map.entries()].sort(([a], [b]) => b.localeCompare(a));
}

function SkeletonRows() {
  return (
    <div className="pf-contrib__skeleton" aria-hidden>
      {[0, 1, 2].map((i) => (
        <div key={i} className="pf-contrib__skeleton-row" />
      ))}
    </div>
  );
}

export function ContributionLedgerPanel({
  goal,
  detail,
  contributions,
  loading,
  onAdd,
  onUpdate,
  onOpeningBalanceConfirmed,
}: Props) {
  const [showTopUp, setShowTopUp] = useState(false);

  const openingBalanceRow = contributions.find((c) => c.type === "OPENING_BALANCE");
  const monthGroups = groupByMonth(contributions);
  const needsOpeningBalance = detail.openingBalanceSetAt === null;
  const isNonMonthly = goal.frequency !== "MONTHLY";

  const totalContributed = contributions
    .filter((c) => c.type !== "OPENING_BALANCE" && c.status === "ACTIVE")
    .reduce((sum, c) => sum + c.amount, 0);
  const monthCount = new Set(
    contributions
      .filter((c) => c.type !== "OPENING_BALANCE" && c.status === "ACTIVE")
      .map((c) => c.month),
  ).size;
  const summaryChip = monthCount > 0
    ? `${formatInr(Math.floor(totalContributed / 100))} · ${monthCount} month${monthCount === 1 ? "" : "s"}`
    : null;

  return (
    <div className="pf-contrib-panel" id="pf-contributions-panel">
      {/* Panel header */}
      <div className="pf-goal-panel__header">
        <div className="pf-contrib-panel__title-row">
          <span className="pf-goal-panel__title">{COPY.tabs.contributions}</span>
          {summaryChip && (
            <span className="pf-contrib-panel__chip">{summaryChip}</span>
          )}
        </div>
        {!showTopUp && (
          <button
            type="button"
            className="pf-btn pf-btn--ghost pf-btn--sm"
            onClick={() => setShowTopUp(true)}
          >
            {COPY.contributions.topUpBtn}
          </button>
        )}
      </div>

      <div className="pf-goal-panel__body pf-contrib-panel__body">
        {/* Opening balance banner */}
        {needsOpeningBalance && (
          <OpeningBalanceFlow
            currentAmount={goal.currentAmount}
            itemId={goal.id}
            onConfirmed={onOpeningBalanceConfirmed}
          />
        )}

        {/* Inline top-up form */}
        {showTopUp && (
          <TopUpForm
            onAdd={onAdd}
            onCancel={() => setShowTopUp(false)}
          />
        )}

        {/* Non-monthly frequency notice */}
        {isNonMonthly && contributions.filter(c => c.type !== "OPENING_BALANCE").length === 0 && (
          <p className="pf-goal-panel__empty">{COPY.emptyStates.nonMonthlyFrequency}</p>
        )}

        {/* Loading skeleton */}
        {loading && <SkeletonRows />}

        {/* Empty state */}
        {!loading && monthGroups.length === 0 && !isNonMonthly && (
          <p className="pf-goal-panel__empty">{COPY.emptyStates.noContributions}</p>
        )}

        {/* Month-grouped rows */}
        {!loading && monthGroups.map(([month, rows]) => (
          <MonthGroup
            key={month}
            month={month}
            contributions={rows}
            onUpdate={onUpdate}
          />
        ))}

        {/* Pinned opening balance row at the very bottom */}
        {openingBalanceRow && (
          <div className="pf-contrib-panel__pinned-section">
            <hr className="pf-contrib-panel__pinned-divider" />
            <ContributionRow contribution={openingBalanceRow} onUpdate={onUpdate} />
          </div>
        )}
      </div>
    </div>
  );
}
