"use client";

import { Pie, PieChart, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { joinClasses } from "../../utils/joinClasses";
import { donutColorForIndex } from "./donutColors";
import { formatCurrencyINR } from "./formatCurrencyINR";
import type { WhereDidItGoChartProps } from "./charts.types";

export function WhereDidItGoChart({
  data,
  onSliceSelect,
  centerLabel = "Total spent",
  formatCurrency = formatCurrencyINR,
  className,
  title,
  innerRadiusRatio = "68%",
  outerRadiusRatio = "88%",
}: WhereDidItGoChartProps) {
  const filtered = data.filter((d) => d.actual > 0);
  const total = filtered.reduce((s, d) => s + d.actual, 0);
  const chartData = filtered.map((d, i) => ({
    ...d,
    idx: i,
    value: d.actual,
    name: d.label,
  }));

  if (chartData.length === 0) {
    return (
      <div
        className={joinClasses("pf-chart pf-chart--donut", className)}
        role="status"
      >
        {title != null ? <div className="pf-chart__title">{title}</div> : null}
        <p className="pf-caption" style={{ margin: 0 }}>
          No spending in selected categories yet.
        </p>
      </div>
    );
  }
  return (
    <div
      className={joinClasses("pf-chart pf-chart--donut", className)}
      role="img"
      aria-label={`Spending donut. ${centerLabel} ${formatCurrency(total)}`}
    >
      {title != null ? <div className="pf-chart__title">{title}</div> : null}
      <div className="pf-chart__donut-wrap">
        <ResponsiveContainer width="100%" height={280} debounce={50}>
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={innerRadiusRatio}
              outerRadius={outerRadiusRatio}
              paddingAngle={1.8}
              cornerRadius={2}
              stroke="var(--pf-color-bg-base)"
              strokeWidth={2}
              label={false}
              labelLine={false}
              isAnimationActive
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={`${entry.name}-${index}`}
                  fill={donutColorForIndex(index)}
                  stroke="var(--pf-color-bg-base)"
                  style={onSliceSelect ? { cursor: "pointer" } : undefined}
                  onClick={() => {
                    onSliceSelect?.(entry.id ?? entry.label);
                  }}
                />
              ))}
            </Pie>
            <Tooltip
              cursor={false}
              content={(p) => (
                <DonutTooltipInner
                  active={p.active}
                  payload={p.payload}
                  formatCurrency={formatCurrency}
                />
              )}
              wrapperClassName="pf-chart-tooltip-wrapper"
              contentStyle={{
                borderRadius: 8,
                border: "1px solid var(--pf-color-border)",
                background: "var(--pf-color-bg-surface)",
                color: "var(--pf-color-text-primary)",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pf-chart__donut-center">
          <span className="pf-chart__donut-center-label">{centerLabel}</span>
          <span className="pf-chart__donut-center-value pf-amount">
            {formatCurrency(total)}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Recharts Tooltip `content` renderer. */
function DonutTooltipInner({
  active,
  payload,
  formatCurrency,
}: {
  active?: boolean;
  payload?:
    | ReadonlyArray<{ payload?: { name?: string; value?: number } }>
    | undefined;
  formatCurrency: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const pt = payload[0] as {
    payload?: { name?: string; value?: number };
    value?: number;
    name?: string;
  };
  const p = pt?.payload ?? pt;
  const name =
    typeof p?.name === "string" ? p.name : String(pt?.name ?? "");
  const val =
    typeof p?.value === "number"
      ? p.value
      : typeof pt?.value === "number"
        ? pt.value
        : 0;
  return (
    <div className="pf-chart-tooltip-inner">
      <div className="pf-chart-tooltip__label">{name}</div>
      <div className="pf-chart-tooltip__value pf-amount">
        {formatCurrency(val)}
      </div>
    </div>
  );
}
