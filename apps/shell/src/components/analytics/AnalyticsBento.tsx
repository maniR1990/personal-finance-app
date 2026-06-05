"use client";

import {
  BudgetVarianceChart,
  Button,
  CashFlowRiverChart,
  LifestyleCreepChart,
  WhereDidItGoChart,
} from "@personalfinance/platform";
import Link from "next/link";
import { BentoCard, BentoGrid } from "../bento";
import { formatInr } from "../../lib/metrics";
import { useAnalyticsData } from "../../hooks/useAnalyticsData";
import { useCrossFilter } from "../../providers/CrossFilterProvider";

export function AnalyticsBento() {
  const {
    loading,
    donut,
    variance,
    lifestyleTrend,
    incomeExpenseTrend,
    river,
    summaries,
  } = useAnalyticsData();
  const { categoryId, setCategoryId, clear } = useCrossFilter();

  if (loading) {
    return (
      <div className="pf-bento-canvas">
        <p className="pf-caption">Loading analytics…</p>
      </div>
    );
  }

  return (
    <div className="pf-bento-canvas">
      <header style={{ marginBottom: "1rem" }}>
        <h1 className="pf-heading-2" style={{ margin: 0 }}>
          Analytics
        </h1>
        <p className="pf-caption" style={{ margin: "0.25rem 0 0" }}>
          Trends use the last {summaries.length || 12} months through your selected month. Click a
          donut slice to filter the dashboard cash-flow grid.
        </p>
        {categoryId ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginTop: "0.75rem",
              flexWrap: "wrap",
            }}
          >
            <span className="pf-caption">Active category filter</span>
            <Button type="button" size="small" variant="outlined" color="secondary" onClick={clear}>
              Clear
            </Button>
            <Link href={`/dashboard?category=${encodeURIComponent(categoryId)}`}>
              <Button type="button" size="small">
                View in cash flow →
              </Button>
            </Link>
          </div>
        ) : null}
      </header>
      <BentoGrid layout="analytics">
        <BentoCard
          variant="primary"
          title="Spending trend"
          description={`${lifestyleTrend.length} month${lifestyleTrend.length === 1 ? "" : "s"}`}
          className="pf-bento-chart-tile pf-bento-span-full"
        >
          {lifestyleTrend.length > 0 ? (
            <LifestyleCreepChart
              points={lifestyleTrend}
              formatCurrency={formatInr}
              tooltipValueLabel="Total spent"
            />
          ) : (
            <p className="pf-caption">Add plans for prior months to see trends.</p>
          )}
        </BentoCard>
        <BentoCard
          variant="primary"
          title="Income vs expense"
          className="pf-bento-chart-tile pf-bento-span-full"
        >
          {incomeExpenseTrend.length > 0 ? (
            <BudgetVarianceChart
              rows={incomeExpenseTrend}
              formatCurrency={formatInr}
              barTrackLabel="Monthly income (planned) vs expense (actual)"
            />
          ) : (
            <p className="pf-caption">Not enough history yet.</p>
          )}
        </BentoCard>
        <BentoCard variant="primary" title="Where did it go? (this month)" className="pf-bento-chart-tile">
          <WhereDidItGoChart
            data={donut}
            formatCurrency={formatInr}
            onSliceSelect={(id) => setCategoryId(id)}
          />
        </BentoCard>
        <BentoCard variant="primary" title="Budget variance (this month)" className="pf-bento-chart-tile">
          <BudgetVarianceChart rows={variance} formatCurrency={formatInr} />
        </BentoCard>
        <BentoCard variant="primary" title="Cash flow (this month)" className="pf-bento-chart-tile">
          {river && river.outflows.length > 0 ? (
            <CashFlowRiverChart
              sourceLabel={river.sourceLabel}
              outflows={river.outflows}
              formatCurrency={formatInr}
            />
          ) : (
            <p className="pf-caption">No income splits yet.</p>
          )}
        </BentoCard>
      </BentoGrid>
    </div>
  );
}
