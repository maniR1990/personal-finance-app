"use client";

import { InfoHover } from "@personalfinance/platform";
import { BentoCard, BentoGrid, BentoMetricValue } from "../bento";
import { formatInr } from "../../lib/metrics";
import { useDashboardVitals } from "../../hooks/useDashboardVitals";
import { MonthlyRoutingPanel } from "../wizard/MonthlyRoutingPanel";
import { CashRunwayAlertStrip } from "./CashRunwayAlertStrip";
import { CashflowCalendar } from "./CashflowCalendar";

export function DashboardBento() {
  const { data, loading, vitals, actualSpent, actualRemaining, expenseByCategory } =
    useDashboardVitals();

  return (
    <div className="pf-bento-canvas">
      <BentoGrid layout="dashboard">
        <BentoCard variant="metric" title="Total bank cash" areaClassName="pf-bento-area-v1">
          <BentoMetricValue
            className={vitals ? (vitals.bankCash >= 0 ? "pf-metric--positive" : "pf-metric--negative") : undefined}
          >
            {loading ? "…" : vitals ? formatInr(vitals.bankCash) : "—"}
          </BentoMetricValue>
        </BentoCard>
        <BentoCard variant="metric" title="Credit card debt" areaClassName="pf-bento-area-v2">
          <BentoMetricValue className={vitals && vitals.ccDebt > 0 ? "pf-metric--negative" : "pf-metric--neutral"}>
            {loading ? "…" : vitals ? formatInr(vitals.ccDebt) : "—"}
          </BentoMetricValue>
        </BentoCard>
        <BentoCard
          variant="metric"
          title="Month remaining"
          areaClassName="pf-bento-area-v3"
          action={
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
                      {data.accounts.length > 0 && (() => {
                        const incomeByAccount = data.accounts
                          .map((acct) => ({
                            acct,
                            received: data.plan.transactions
                              .filter((tx) => tx.type === "INCOME" && tx.destinationAccountId === acct.id)
                              .reduce((s, tx) => s + tx.amount, 0),
                          }))
                          .filter((row) => row.received > 0);
                        if (incomeByAccount.length === 0) return null;
                        return (
                          <div className="pf-vitals-info__breakdown">
                            <p className="pf-vitals-info__breakdown-label">Income by account</p>
                            <table className="pf-vitals-info__table pf-vitals-info__table--muted">
                              <tbody>
                                {incomeByAccount.map(({ acct, received }) => (
                                  <tr key={acct.id}>
                                    <td>
                                      {acct.name}
                                      {acct.type === "COUPON_CARD" && (
                                        <span className="pf-vitals-info__acct-tag"> [restricted]</span>
                                      )}
                                    </td>
                                    <td>{formatInr(received)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      })()}
                    </>
                  )}
                </div>
              }
            />
          }
        >
          <div className="pf-month-remaining">
            <div className="pf-month-remaining__row">
              <span className="pf-month-remaining__tag pf-month-remaining__tag--planned">full plan</span>
              <span className="pf-month-remaining__value pf-month-remaining__value--planned">
                {loading ? "…" : data ? formatInr(data.plan.totalExpense) : "—"}
              </span>
            </div>
            <div className="pf-month-remaining__row">
              <span className="pf-month-remaining__tag pf-month-remaining__tag--spent">to date</span>
              <span className="pf-month-remaining__value pf-month-remaining__value--spent">
                {loading ? "…" : formatInr(actualSpent)}
              </span>
            </div>
            <div className="pf-month-remaining__row">
              <span className="pf-month-remaining__tag">available</span>
              <span
                className={[
                  "pf-month-remaining__value",
                  actualRemaining !== null
                    ? actualRemaining > 0
                      ? "pf-metric--positive"
                      : actualRemaining < 0
                        ? "pf-metric--negative"
                        : "pf-metric--neutral"
                    : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {loading ? "…" : actualRemaining !== null ? formatInr(actualRemaining) : "—"}
              </span>
            </div>
          </div>
        </BentoCard>
        <BentoCard
          variant="metric"
          title="Cash runway"
          areaClassName="pf-bento-area-v4"
          action={
            <InfoHover
              label="How Cash Runway is calculated"
              align="end"
              content={
                <div className="pf-vitals-info">
                  <p className="pf-vitals-info__formula">Bank Cash ÷ Monthly Plan</p>
                  {data && vitals && (
                    <table className="pf-vitals-info__table">
                      <tbody>
                        <tr>
                          <td>Bank cash</td>
                          <td>{formatInr(vitals.bankCash)}</td>
                        </tr>
                        <tr>
                          <td>Monthly planned</td>
                          <td>÷ {formatInr(data.plan.totalExpense)}</td>
                        </tr>
                        <tr className="pf-vitals-info__row--total">
                          <td>Runway</td>
                          <td>{vitals.cashRunway != null ? `${vitals.cashRunway.toFixed(1)} months` : "—"}</td>
                        </tr>
                      </tbody>
                    </table>
                  )}
                  <p className="pf-vitals-info__note">
                    How many months your current bank balance can sustain planned spending without any new income.
                  </p>
                </div>
              }
            />
          }
        >
          <BentoMetricValue>
            {loading ? "…" : vitals?.cashRunway != null ? `${vitals.cashRunway.toFixed(1)} mo` : "—"}
          </BentoMetricValue>
          <p className="pf-cash-runway__hint">bank cash ÷ planned monthly</p>
        </BentoCard>
        <div className="pf-bento-area-al">
          <CashRunwayAlertStrip />
        </div>
        <BentoCard variant="primary" title="Monthly Routing" areaClassName="pf-bento-area-rp">
          <MonthlyRoutingPanel />
        </BentoCard>
        <BentoCard variant="primary" title="Monthly Financial Calendar" areaClassName="pf-bento-area-ca">
          <CashflowCalendar />
        </BentoCard>
      </BentoGrid>
    </div>
  );
}
