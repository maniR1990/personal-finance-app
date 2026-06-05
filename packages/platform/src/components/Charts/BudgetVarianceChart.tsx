"use client";

import { joinClasses } from "../../utils/joinClasses";
import { formatCurrencyINR } from "./formatCurrencyINR";
import type { BudgetVarianceChartProps } from "./charts.types";

/** Cap fill width when over budget (visual overflow cue). */
const OVERFLOW_CAP_PCT = 135;

/**
 * Planned vs Actual horizontal bars — light gray track (planned baseline),
 * dark fill for actual under budget, red fill when actual exceeds planned.
 */
export function BudgetVarianceChart({
  rows,
  formatCurrency = formatCurrencyINR,
  className,
  title,
  barTrackLabel,
}: BudgetVarianceChartProps) {
  return (
    <div className={joinClasses("pf-chart pf-chart--budget", className)}>
      {title != null ? <div className="pf-chart__title">{title}</div> : null}
      <div className="pf-chart-budget">
        {rows.map((row) => (
          <BudgetBarRowView
            key={row.category}
            row={row}
            formatCurrency={formatCurrency}
            barTrackLabel={
              barTrackLabel ??
              "Planned baseline full width (light gray track); darker fill shows actual spend"
            }
          />
        ))}
      </div>
    </div>
  );
}

function BudgetBarRowView({
  row,
  formatCurrency,
  barTrackLabel,
}: {
  row: { category: string; planned: number; actual: number };
  formatCurrency: (n: number) => string;
  barTrackLabel: string;
}) {
  const { planned, actual, category } = row;
  const plannedPos = planned > 0;
  const ratio = plannedPos ? actual / planned : 0;
  const over = plannedPos && actual > planned;

  const fillWidthPct = !plannedPos && actual > 0
    ? 100
    : plannedPos
      ? Math.min(Math.max(ratio * 100, actual > 0 ? 2 : 0), OVERFLOW_CAP_PCT)
      : 0;

  const fillBg = over
    ? "var(--pf-color-error)"
    : "var(--pf-color-text-primary)";

  return (
    <div className="pf-chart-budget__row">
      <div className="pf-chart-budget__head">
        <span className="pf-chart-budget__category">{category}</span>
        <span className="pf-chart-budget__amounts pf-amount" aria-live="polite">
          <span className="pf-chart-budget__actual">
            {formatCurrency(actual)}
          </span>
          <span className="pf-chart-budget__sep"> / </span>
          <span className="pf-chart-budget__planned">
            {formatCurrency(planned)}
          </span>
        </span>
      </div>
      <div
        className="pf-chart-budget__trackWrap"
        role="img"
        aria-label={`${category}. Actual ${formatCurrency(actual)} of planned ${formatCurrency(planned)}${over ? ". Over planned." : "."}`}
      >
        <span className="pf-sr-only">{barTrackLabel}</span>
        <div className="pf-chart-budget__track">
          <div
            className={joinClasses(
              "pf-chart-budget__fill",
              over && "pf-chart-budget__fill--over",
            )}
            style={{
              width: `${fillWidthPct}%`,
              backgroundColor: fillBg,
            }}
          />
        </div>
      </div>
    </div>
  );
}
