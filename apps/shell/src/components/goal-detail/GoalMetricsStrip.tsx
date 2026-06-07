"use client";

import { formatInr } from "../../lib/metrics";
import { COPY } from "./constants/copy";
import { fromPaise } from "./utils";
import type { GoalDetail, LiveBalance } from "./types";
import type { GoalItem } from "../../hooks/useGoalItems";

interface CardProps {
  label: string;
  value: React.ReactNode;
  sub?: React.ReactNode;
  modifier?: string;
}

function MetricCard({ label, value, sub, modifier }: CardProps) {
  return (
    <div className={`pf-goal-metrics__card${modifier ? ` ${modifier}` : ""}`}>
      <span className="pf-goal-metrics__label">{label}</span>
      <span className="pf-goal-metrics__value">{value}</span>
      {sub != null && <span className="pf-goal-metrics__sub">{sub}</span>}
    </div>
  );
}

interface Props {
  goal: GoalItem;
  detail: GoalDetail;
}

export function GoalMetricsStrip({ goal, detail }: Props) {
  const lb: LiveBalance | null = detail.liveBalance;
  const isInvestment = goal.categoryType === "INVESTMENT";

  const hasOpeningBalance = detail.openingBalanceSetAt !== null;

  // Pending line items: no actualAmount set (not yet settled)
  const pendingPlannedPaise = detail.lineItems
    .filter((li) => li.actualAmount == null && li.status !== "cancelled")
    .reduce((sum, li) => sum + Math.round(li.plannedAmount * 100), 0);

  const projectedBalance = lb ? lb.balance - pendingPlannedPaise : null;

  const settledCount = detail.lineItems.filter((li) => li.actualAmount != null && li.status !== "cancelled").length;

  // ── LIVE BALANCE card ──────────────────────────────────────
  const liveBalanceValue = (() => {
    if (!hasOpeningBalance || !lb) {
      return <span className="pf-goal-metrics__value--muted">—</span>;
    }
    if (lb.isOverdrawn) {
      return <span className="pf-goal-metrics__value--error">{formatInr(fromPaise(lb.balance))}</span>;
    }
    if (lb.isFunded) {
      return <span className="pf-goal-metrics__value--funded">{formatInr(fromPaise(lb.balance))}</span>;
    }
    return formatInr(fromPaise(lb.balance));
  })();

  const liveBalanceSub = (() => {
    if (!hasOpeningBalance) {
      return (
        <a
          href="#pf-contributions-panel"
          className="pf-goal-metrics__sub--link"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("pf-contributions-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        >
          {COPY.balance.noOpeningBalanceSub}
        </a>
      );
    }
    if (lb?.isOverdrawn) {
      return <span className="pf-goal-metrics__sub--error">{COPY.balance.overdrawnSub}</span>;
    }
    if (lb?.isFunded) {
      return <span className="pf-goal-metrics__sub--funded">{COPY.balance.fundedSub}</span>;
    }
    if (lb?.needsAttention) {
      return <span className="pf-goal-metrics__sub--warning">{COPY.balance.attentionNotice}</span>;
    }
    return isInvestment ? COPY.balance.investmentSub : COPY.balance.contributionsSub;
  })();

  const liveBalanceModifier = lb?.isFunded
    ? " pf-goal-metrics__card--funded"
    : lb?.isOverdrawn
      ? " pf-goal-metrics__card--overdrawn"
      : "";

  return (
    <div className="pf-goal-metrics">

      {/* 1 — Live Balance */}
      <MetricCard
        label="Live Balance"
        value={liveBalanceValue}
        sub={liveBalanceSub}
        modifier={liveBalanceModifier.trim() || undefined}
      />

      {/* 2 — Total Contributed */}
      <MetricCard
        label="Total Contributed"
        value={lb ? formatInr(fromPaise(lb.totalContributed)) : "—"}
        sub={lb ? `${lb.contributionMonthCount} month${lb.contributionMonthCount === 1 ? "" : "s"}` : undefined}
      />

      {/* 3 — Total Spent (Sinking Fund only) */}
      {!isInvestment && (
        <MetricCard
          label="Total Spent"
          value={lb ? formatInr(fromPaise(lb.totalWithdrawn)) : "—"}
          sub={`${settledCount} settled expense${settledCount === 1 ? "" : "s"}`}
        />
      )}

      {/* 4 — Projected (Sinking Fund only) */}
      {!isInvestment && (
        <MetricCard
          label="Balance After Expenses"
          value={projectedBalance != null ? formatInr(fromPaise(projectedBalance)) : "—"}
          sub="after planned spend"
        />
      )}

    </div>
  );
}
