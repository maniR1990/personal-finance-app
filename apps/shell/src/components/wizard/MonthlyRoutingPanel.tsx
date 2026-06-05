"use client";

import { useState, useMemo } from "react";
import { donutColorForIndex } from "@personalfinance/platform";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import type { DashboardCategory, DashboardTransaction } from "../../lib/dashboard-types";
import { ROUTING_SLOTS } from "../../lib/category-routing";
import { sumActive } from "./lib/wizard-config";
import { RoutingDonutChart, type RoutingSegment } from "./RoutingDonutChart";
import { BAR_META, TrackCard } from "./TrackCard";

function sumActual(cats: DashboardCategory[], txs: DashboardTransaction[]): number {
  const catIds = new Set(cats.map((c) => c.id));
  return txs
    .filter(
      (tx) =>
        tx.budgetCategoryId !== null &&
        catIds.has(tx.budgetCategoryId) &&
        (tx.type === "EXPENSE" || tx.type === "TRANSFER"),
    )
    .reduce((s, tx) => s + tx.amount, 0);
}

export function MonthlyRoutingPanel() {
  const { data } = usePlanBootContext();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const cats = data?.plan.categories ?? [];
  const defaults = data?.categoryDefaults ?? {};
  const totalIncome = data?.plan.totalIncome ?? 0;
  const transactions = data?.plan.transactions ?? [];

  const { barValues, actualValues, committed } = useMemo(() => {
    const filtered = ROUTING_SLOTS.map((slot) => slot.filter(cats));
    const planned = filtered.map((sc, i) =>
      sumActive(sc) || (defaults[ROUTING_SLOTS[i]!.slug]?.plannedTotal ?? 0),
    );
    const sum = planned.reduce((a, v) => a + v, 0);
    const surplus = totalIncome - sum;
    return {
      barValues: [...planned, Math.max(0, surplus)],
      actualValues: [...filtered.map((sc) => sumActual(sc, transactions)), 0],
      committed: sum,
    };
  }, [cats, defaults, totalIncome, transactions]);

  const surplus = totalIncome - committed;

  const donutSegments: RoutingSegment[] = [
    ...ROUTING_SLOTS.map((slot, i) => ({
      label: slot.title,
      value: barValues[i] ?? 0,
      color: donutColorForIndex(i),
      slug: slot.slug,
    })),
    ...(surplus > 0
      ? [{ label: "Surplus", value: surplus, color: donutColorForIndex(5), slug: "remaining" }]
      : []),
  ].filter((s) => s.value > 0);

  return (
    <div className="pf-rp">
      <div className="pf-rp__chart-wrap">
        <RoutingDonutChart
          segments={donutSegments}
          totalIncome={totalIncome}
          hoveredSlug={hoveredSlug}
          onHoverChange={setHoveredSlug}
        />
      </div>
      <div className="pf-rp__ledger">
        {BAR_META.map((bar, i) => (
          <TrackCard
            key={bar.slug}
            bar={bar}
            planned={barValues[i] ?? 0}
            actual={actualValues[i] ?? 0}
            onHoverChange={setHoveredSlug}
          />
        ))}
      </div>
    </div>
  );
}
