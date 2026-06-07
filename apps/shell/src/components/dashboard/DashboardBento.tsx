"use client";

import { InfoHover } from "@personalfinance/platform";
import { BentoCard, BentoGrid, BentoMetricValue } from "../bento";
import { formatInr } from "../../lib/metrics";
import { useDashboardVitals } from "../../hooks/useDashboardVitals";
import { MonthlyRoutingPanel } from "../wizard/MonthlyRoutingPanel";
import { CashRunwayAlertStrip } from "./CashRunwayAlertStrip";
import { CashflowCalendar } from "./CashflowCalendar";
import { MonthRemainingCard } from "./MonthRemainingCard";

export function DashboardBento() {
  const { data, loading, vitals } = useDashboardVitals();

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
        <MonthRemainingCard />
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
