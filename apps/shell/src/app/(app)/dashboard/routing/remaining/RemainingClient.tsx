"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Icon, donutColorForIndex } from "@personalfinance/platform";
import { usePlanBootContext } from "../../../../../providers/PlanBootProvider";
import { useMonth } from "../../../../../providers/MonthProvider";
import { formatInr } from "../../../../../lib/metrics";
import { ROUTING_SLOTS } from "../../../../../lib/category-routing";
import { sumActive } from "../../../../../components/wizard/lib/wizard-config";

export function RemainingClient() {
  const { data, loading } = usePlanBootContext();
  const { planMonthYear } = useMonth();

  const { totals, totalIncome, committed, remaining } = useMemo(() => {
    const cats = data?.plan.categories ?? [];
    const defaults = data?.categoryDefaults ?? {};
    const income = data?.plan.totalIncome ?? 0;

    const values = ROUTING_SLOTS.map((slot) => {
      const filtered = slot.filter(cats);
      return sumActive(filtered) || (defaults[slot.slug]?.plannedTotal ?? 0);
    });

    const sum = values.reduce((a, v) => a + v, 0);
    return {
      totals: values,
      totalIncome: income,
      committed: sum,
      remaining: income - sum,
    };
  }, [data]);

  const isSurplus = remaining >= 0;

  return (
    <div className="pf-bento-canvas">
      <Link href="/dashboard" className="pf-routing-detail__back">
        <Icon name="arrowLeft" size="sm" />
        Back to Dashboard
      </Link>

      <header className="pf-routing-detail__header">
        <span className="pf-routing-detail__icon" style={{ color: donutColorForIndex(5) }}>
          <Icon name="target" size="lg" weight="duotone" />
        </span>
        <div>
          <h1 className="pf-heading-2" style={{ margin: 0, color: donutColorForIndex(5) }}>
            Remaining Budget
          </h1>
          <p className="pf-caption" style={{ margin: "0.25rem 0 0" }}>
            {planMonthYear} — unallocated money after all categories
          </p>
        </div>
      </header>

      {loading && (
        <p className="pf-caption" style={{ marginTop: "2rem" }}>Loading…</p>
      )}

      {!loading && (
        <div className="pf-remaining">
          <div className="pf-remaining__summary">
            <div className="pf-remaining__stat">
              <span className="pf-remaining__stat-label">Total Income</span>
              <span className="pf-remaining__stat-value">{formatInr(totalIncome)}</span>
            </div>
            <div className="pf-remaining__stat">
              <span className="pf-remaining__stat-label">Committed</span>
              <span className="pf-remaining__stat-value">{formatInr(committed)}</span>
            </div>
            <div className={`pf-remaining__stat ${isSurplus ? "pf-remaining__stat--surplus" : "pf-remaining__stat--deficit"}`}>
              <span className="pf-remaining__stat-label">{isSurplus ? "Surplus" : "Over Budget"}</span>
              <span className="pf-remaining__stat-value">
                {isSurplus ? "" : "−"}{formatInr(Math.abs(remaining))}
              </span>
            </div>
          </div>

          {totalIncome > 0 && (
            <div className="pf-remaining__bar-wrap">
              {ROUTING_SLOTS.map((slot, i) => {
                const pct = Math.min(((totals[i] ?? 0) / totalIncome) * 100, 100);
                return (
                  <div
                    key={slot.slug}
                    className="pf-remaining__bar-seg"
                    style={{ width: `${pct}%`, background: donutColorForIndex(i) }}
                  />
                );
              })}
            </div>
          )}

          <div className="pf-remaining__breakdown">
            {ROUTING_SLOTS.map((slot, i) => {
              const val = totals[i] ?? 0;
              const pct = totalIncome > 0 ? Math.round((val / totalIncome) * 100) : 0;
              return (
                <div key={slot.slug} className="pf-remaining__row">
                  <span
                    className="pf-remaining__row-dot"
                    style={{ background: donutColorForIndex(i) }}
                  />
                  <span className="pf-remaining__row-label">{slot.title}</span>
                  <span className="pf-remaining__row-pct">{pct}%</span>
                  <span className="pf-remaining__row-amount">{formatInr(val)}</span>
                </div>
              );
            })}
            <div className="pf-remaining__row">
              <span
                className="pf-remaining__row-dot"
                style={{ background: isSurplus ? donutColorForIndex(5) : "var(--pf-color-error)" }}
              />
              <span className="pf-remaining__row-label" style={{ fontWeight: 600 }}>
                {isSurplus ? "Surplus" : "Over Budget"}
              </span>
              <span className="pf-remaining__row-pct">
                {totalIncome > 0 ? Math.abs(Math.round((remaining / totalIncome) * 100)) : 0}%
              </span>
              <span
                className="pf-remaining__row-amount"
                style={{ color: isSurplus ? "var(--pf-color-success)" : "var(--pf-color-error)" }}
              >
                {isSurplus ? "" : "−"}{formatInr(Math.abs(remaining))}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
