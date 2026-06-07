"use client";

import { useMemo } from "react";
import { InfoHover } from "@personalfinance/platform";
import { BentoCard } from "../bento";
import { formatInr, compactInr } from "../../lib/metrics";
import { useDashboardVitals } from "../../hooks/useDashboardVitals";
import { computeMonthRemainingMetrics } from "../../lib/month-remaining-metrics";

const RING_SIZE = 60;
const RING_CX = 30;
const RING_RADIUS = 24;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function DayProgressRing({ elapsed, total }: { elapsed: number; total: number }) {
  const pct = Math.min(elapsed / Math.max(total, 1), 1);
  const dashOffset = RING_CIRCUMFERENCE * (1 - pct);

  return (
    <svg
      width={RING_SIZE}
      height={RING_SIZE}
      className="pf-month-rem__ring"
      aria-label={`Day ${elapsed} of ${total}`}
      role="img"
    >
      {/* track */}
      <circle
        cx={RING_CX}
        cy={RING_CX}
        r={RING_RADIUS}
        fill="none"
        className="pf-month-rem__ring-track"
        strokeWidth={4}
      />
      {/* progress arc */}
      <circle
        cx={RING_CX}
        cy={RING_CX}
        r={RING_RADIUS}
        fill="none"
        className="pf-month-rem__ring-arc"
        strokeWidth={4}
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${RING_CX} ${RING_CX})`}
      />
      {/* day number */}
      <text
        x={RING_CX}
        y={26}
        textAnchor="middle"
        className="pf-month-rem__ring-day"
      >
        {elapsed}
      </text>
      {/* /total */}
      <text
        x={RING_CX}
        y={40}
        textAnchor="middle"
        className="pf-month-rem__ring-total"
      >
        /{total}
      </text>
    </svg>
  );
}

export function MonthRemainingCard() {
  const { data, loading, actualSpent, actualRemaining, expenseByCategory, vitals } =
    useDashboardVitals();

  const metrics = useMemo(
    () => (data ? computeMonthRemainingMetrics(data) : null),
    [data],
  );

  const isDeficit = metrics !== null && metrics.fullMonthBalance < 0;

  return (
    <BentoCard
      variant="metric"
      title="Month remaining"
      areaClassName="pf-bento-area-v3"
      action={
        <div className="pf-month-rem__header-right">
          <InfoHover
            label="How Month Remaining is calculated"
            align="end"
            content={
              <div className="pf-vitals-info">
                {data && (
                  <>
                    <p className="pf-vitals-info__formula">Budget − Spent</p>
                    <table className="pf-vitals-info__table">
                      <tbody>
                        <tr>
                          <td>Total planned</td>
                          <td>{formatInr(data.plan.totalExpense)}</td>
                        </tr>
                        <tr>
                          <td>Actual spent</td>
                          <td>− {formatInr(actualSpent)}</td>
                        </tr>
                        <tr className="pf-vitals-info__row--total">
                          <td>Budget remaining</td>
                          <td>{actualRemaining !== null ? formatInr(actualRemaining) : "—"}</td>
                        </tr>
                      </tbody>
                    </table>
                    <div className="pf-vitals-info__breakdown">
                      <p className="pf-vitals-info__breakdown-label">Projected end balance</p>
                      <table className="pf-vitals-info__table pf-vitals-info__table--muted">
                        <tbody>
                          <tr>
                            <td>Bank cash</td>
                            <td>{vitals ? formatInr(vitals.bankCash) : "—"}</td>
                          </tr>
                          <tr>
                            <td>Total planned</td>
                            <td>− {formatInr(data.plan.totalExpense)}</td>
                          </tr>
                          <tr className="pf-vitals-info__row--total">
                            <td>After plan</td>
                            <td>{vitals ? formatInr(vitals.monthRemaining) : "—"}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    {expenseByCategory.length > 0 && (
                      <div className="pf-vitals-info__breakdown">
                        <p className="pf-vitals-info__breakdown-label">Expenses by category</p>
                        <table className="pf-vitals-info__table pf-vitals-info__table--muted">
                          <tbody>
                            {expenseByCategory.map((row) => (
                              <tr key={row.name}>
                                <td>{row.name}</td>
                                <td>{formatInr(row.amount)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                )}
              </div>
            }
          />
          {metrics && (
            <DayProgressRing elapsed={metrics.daysElapsed} total={metrics.daysInMonth} />
          )}
        </div>
      }
    >
      {loading ? (
        <span className="pf-month-rem__loading">…</span>
      ) : metrics ? (
        <div className="pf-month-rem">
          {/* ── Two metric rows ── */}
          <div className="pf-month-rem__metrics">
            <div className="pf-month-rem__row">
              <span className="pf-month-rem__label">TO DATE</span>
              <span
                className={[
                  "pf-month-rem__value",
                  metrics.toDateBalance < 0
                    ? "pf-month-rem__value--neg"
                    : "pf-month-rem__value--pos",
                ].join(" ")}
              >
                {metrics.toDateBalance < 0 ? "−" : "+"}
                {formatInr(Math.abs(metrics.toDateBalance))}
              </span>
            </div>
            <div className="pf-month-rem__row">
              <span className="pf-month-rem__label">FULL MONTH</span>
              <span
                className={[
                  "pf-month-rem__value",
                  metrics.fullMonthBalance < 0
                    ? "pf-month-rem__value--neg"
                    : "pf-month-rem__value--pos",
                ].join(" ")}
              >
                {metrics.fullMonthBalance < 0 ? "−" : "+"}
                {formatInr(Math.abs(metrics.fullMonthBalance))}
              </span>
            </div>
          </div>

          {/* ── Deficit warning footer ── */}
          {isDeficit && (
            <div className="pf-month-rem__warning">
              <span className="pf-month-rem__warning-dot" aria-hidden="true" />
              <span className="pf-month-rem__warning-text">
                Spend exceeds income — gap funded from bank cash
                {metrics.investmentTotal > 0 &&
                  ` (incl. ${compactInr(metrics.investmentTotal)} investments)`}
              </span>
            </div>
          )}
        </div>
      ) : null}
    </BentoCard>
  );
}
