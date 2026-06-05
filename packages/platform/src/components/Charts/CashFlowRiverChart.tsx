"use client";

import { useMemo } from "react";
import { ResponsiveContainer, Sankey, Tooltip } from "recharts";
import { joinClasses } from "../../utils/joinClasses";
import type { CashFlowRiverChartProps } from "./charts.types";
import { formatCurrencyINR } from "./formatCurrencyINR";

/**
 * Income → buckets Sankey (“cash flow river”). Single source node splitting into flows.
 */
export function CashFlowRiverChart({
  sourceLabel,
  outflows,
  formatCurrency = formatCurrencyINR,
  className,
  title,
  height = 360,
}: CashFlowRiverChartProps) {
  const graph = useMemo(() => {
    const flows = outflows.filter((x) => x.value > 0);
    const nodes = [{ name: sourceLabel }, ...flows.map((f) => ({ name: f.label }))];
    const links = flows.map((f, i) => ({
      source: 0,
      target: i + 1,
      value: f.value,
    }));
    return { nodes, links };
  }, [sourceLabel, outflows]);

  const total = useMemo(
    () => graph.links.reduce((s, l) => s + l.value, 0),
    [graph.links],
  );

  if (graph.links.length === 0) {
    return (
      <div className={joinClasses("pf-chart pf-chart--sankey", className)}>
        {title != null ? <div className="pf-chart__title">{title}</div> : null}
        <p className="pf-caption" style={{ margin: 0 }}>
          Add outflows with positive amounts to render the diagram.
        </p>
      </div>
    );
  }

  return (
    <div className={joinClasses("pf-chart pf-chart--sankey", className)}>
      {title != null ? <div className="pf-chart__title">{title}</div> : null}
      <div className="pf-chart-sankey__meta" role="status" aria-live="polite">
        <span className="pf-chart-sankey__total-label">Total routed</span>
        <span className="pf-chart-sankey__total pf-amount">
          {formatCurrency(total)}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={height} debounce={50}>
        <Sankey
          margin={{ left: 8, right: 16, top: 8, bottom: 8 }}
          data={graph}
          nodeWidth={14}
          nodePadding={52}
          linkCurvature={0.62}
          iterations={96}
          className="pf-chart-sankey"
          style={{ outline: "none" }}
          link={{ stroke: "var(--pf-color-accent-muted)", opacity: 0.55 }}
        >
          <Tooltip
            cursor={false}
            contentStyle={{
              borderRadius: 8,
              border: "1px solid var(--pf-color-border)",
              background: "var(--pf-color-bg-surface)",
              color: "var(--pf-color-text-primary)",
              fontSize: 12,
            }}
            formatter={(raw: unknown) =>
              typeof raw === "number" ? formatCurrency(raw) : String(raw ?? "")
            }
          />
        </Sankey>
      </ResponsiveContainer>
    </div>
  );
}
