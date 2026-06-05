"use client";

import { useId } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { joinClasses } from "../../utils/joinClasses";
import { formatCurrencyINR } from "./formatCurrencyINR";
import type { LifestyleCreepChartProps } from "./charts.types";

/**
 * Smooth monotone area chart of total expense over recent months —
 * month labels only, no axis gridlines.
 */
export function LifestyleCreepChart({
  points,
  formatCurrency = formatCurrencyINR,
  className,
  title,
  tooltipValueLabel = "Expense",
}: LifestyleCreepChartProps) {
  const gid = useId().replace(/:/g, "");
  const gradientId = `pf-lifestyle-fill-${gid}`;

  if (points.length === 0) {
    return (
      <div className={joinClasses("pf-chart pf-chart--lifestyle", className)}>
        {title != null ? <div className="pf-chart__title">{title}</div> : null}
        <p className="pf-caption" style={{ margin: 0 }}>
          Add monthly totals to chart lifestyle trends.
        </p>
      </div>
    );
  }

  return (
    <div
      className={joinClasses("pf-chart pf-chart--lifestyle", className)}
      role="figure"
      aria-label="Total expense trend over recent months"
    >
      {title != null ? <div className="pf-chart__title">{title}</div> : null}
      <div className="pf-chart-lifestyle">
        <ResponsiveContainer width="100%" height={240} debounce={50}>
          <AreaChart
            data={points}
            margin={{ top: 12, right: 8, left: -24, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--pf-color-text-primary)"
                  stopOpacity={0.26}
                />
                <stop
                  offset="100%"
                  stopColor="var(--pf-color-text-primary)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <YAxis hide domain={[0, "auto"]} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tick={{
                fill: "var(--pf-color-text-muted)",
                fontSize: 11,
                fontFamily: "var(--pf-font-sans, inherit)",
              }}
            />
            <Tooltip
              cursor={{
                stroke: "var(--pf-color-border)",
                strokeDasharray: "4 4",
              }}
              content={(props) => (
                <LifestyleTooltip
                  active={props.active}
                  label={props.label}
                  payload={props.payload}
                  formatCurrency={formatCurrency}
                  valueLabel={tooltipValueLabel}
                />
              )}
              contentStyle={{
                borderRadius: 8,
                border: "1px solid var(--pf-color-border)",
                background: "var(--pf-color-bg-surface)",
                color: "var(--pf-color-text-primary)",
                fontSize: 12,
              }}
            />
            <Area
              type="monotone"
              dataKey="expense"
              name={tooltipValueLabel}
              stroke="var(--pf-color-text-primary)"
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              fillOpacity={1}
              dot={false}
              activeDot={{
                r: 4,
                strokeWidth: 0,
                fill: "var(--pf-color-text-primary)",
              }}
              isAnimationActive
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

type LifestyleTooltipProps = {
  active?: boolean;
  label?: unknown;
  payload?: ReadonlyArray<{ value?: unknown }>;
  formatCurrency: (n: number) => string;
  valueLabel: string;
};

function LifestyleTooltip({
  active,
  label,
  payload,
  formatCurrency,
  valueLabel,
}: LifestyleTooltipProps) {
  if (!active || !payload?.length) return null;
  const raw = payload[0]?.value;
  const expense = typeof raw === "number" ? raw : Number(raw) || 0;
  return (
    <div className="pf-chart-tooltip-inner">
      <div className="pf-chart-tooltip__label">{String(label ?? "")}</div>
      <div className="pf-chart-tooltip__value pf-amount">
        {valueLabel}: {formatCurrency(expense)}
      </div>
    </div>
  );
}
