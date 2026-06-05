"use client";

import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { getUpcomingObligations } from "../../lib/runway-engine";
import { formatInr } from "../../lib/metrics";

export function CashRunwayAlertStrip() {
  const { data } = usePlanBootContext();

  if (!data) return null;

  const obligations = getUpcomingObligations(data.plan.categories, 5);

  const paidItemIds = new Set(
    data.plan.transactions
      .filter(
        (tx) =>
          tx.type === "EXPENSE" &&
          tx.budgetItemId &&
          obligations.some((o) => o.item.id === tx.budgetItemId),
      )
      .map((tx) => tx.budgetItemId!),
  );

  const visible = obligations.filter((o) => !paidItemIds.has(o.item.id));

  if (visible.length === 0) return null;

  return (
    <div className="pf-runway-alert">
      <p className="pf-runway-alert__title">Upcoming billing deadlines (next 5 days)</p>
      {visible.map((o) => {
        const s = o.item.billingSchedule!;
        const dayNum = String(s.dayOfMonth).padStart(2, "0");
        const whenText =
          o.daysUntilDue === 0
            ? "today"
            : o.daysUntilDue === 1
              ? "tomorrow"
              : `in ${o.daysUntilDue} days`;
        return (
          <div
            key={`${o.item.id}-${o.daysUntilDue}`}
            className={`pf-runway-alert__row${o.daysUntilDue <= 1 ? " pf-runway-alert__row--urgent" : ""}`}
          >
            <div className="pf-runway-alert__day-badge">
              <span className="pf-runway-alert__day-num">{dayNum}</span>
              <span className="pf-runway-alert__day-label">DAY</span>
            </div>
            <div className="pf-runway-alert__info">
              <span className="pf-runway-alert__name">{o.item.name}</span>
              <span className="pf-runway-alert__when">{whenText}</span>
            </div>
            <div className="pf-runway-alert__right">
              <span className="pf-runway-alert__amount">{formatInr(o.billingAmount)}</span>
              {s.isAutoDebit && <span className="pf-runway-alert__auto-badge">AUTO</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
