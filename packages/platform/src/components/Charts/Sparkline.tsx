"use client";

import { Line, LineChart, ResponsiveContainer } from "recharts";
import { joinClasses } from "../../utils/joinClasses";
import type { SparklineProps } from "./charts.types";

/**
 * Label-free micro line chart for dense tables — no axes, tooltip, or grid.
 */
export function Sparkline({
  values,
  width = 60,
  height = 25,
  className,
}: SparklineProps) {
  const data = values.map((v, i) => ({ i, v }));

  if (values.length === 0) {
    return (
      <span
        className={joinClasses("pf-sparkline pf-sparkline--empty", className)}
        style={{ width, height }}
        aria-hidden
      />
    );
  }

  return (
    <span
      className={joinClasses("pf-sparkline", className)}
      aria-hidden
      style={{ width, height }}
    >
      <ResponsiveContainer width={width} height={height} debounce={50}>
        <LineChart data={data} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
          <Line
            type="monotone"
            dataKey="v"
            dot={false}
            strokeWidth={1.75}
            stroke="var(--pf-color-text-muted)"
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </span>
  );
}
