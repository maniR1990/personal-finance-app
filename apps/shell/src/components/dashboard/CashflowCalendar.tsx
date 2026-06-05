"use client";

import { useMemo } from "react";
import { Timeline, TimelineGroup, TimelineDateLabel } from "@personalfinance/platform";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { formatInr, totalBankCash } from "../../lib/metrics";
import { toTitleCase } from "../../lib/format-utils";
import { getDueDaysThisMonth } from "../../lib/runway-engine";

const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type CalendarItem = {
  id: string;
  name: string;
  categoryName: string;
  billingAmount: number;
  isAutoDebit: boolean;
};

type DayEntry = {
  day: number;
  items: CalendarItem[];
};

export function CashflowCalendar() {
  const { data, loading } = usePlanBootContext();
  const today = new Date();
  const todayDay = today.getDate();
  const currentMonth = today.getMonth() + 1;

  const dayEntries = useMemo<DayEntry[]>(() => {
    if (!data) return [];
    const map: Record<number, CalendarItem[]> = {};
    for (const cat of data.plan.categories) {
      for (const item of cat.items) {
        const s = item.billingSchedule;
        if (s == null) continue;
        if (item.status !== null && item.status !== undefined && item.status !== "ACTIVE") continue;

        const dueDays = getDueDaysThisMonth(s, currentMonth);
        for (const day of dueDays) {
          if (!map[day]) map[day] = [];
          map[day].push({
            id: `${item.id}-${day}`,
            name: item.name,
            categoryName: cat.name,
            billingAmount: s.billingAmount,
            isAutoDebit: s.isAutoDebit,
          });
        }
      }
    }
    return Object.entries(map)
      .map(([d, items]) => ({ day: Number(d), items }))
      .sort((a, b) => a.day - b.day);
  }, [data, currentMonth]);

  const bankCash = data ? totalBankCash(data.accounts) : 0;

  const totalScheduled = dayEntries.reduce(
    (s, e) => s + e.items.reduce((ss, i) => ss + i.billingAmount, 0),
    0,
  );

  const runningBalances = useMemo(() => {
    let balance = bankCash;
    return dayEntries.map((entry) => {
      balance -= entry.items.reduce((s, i) => s + i.billingAmount, 0);
      return balance;
    });
  }, [dayEntries, bankCash]);

  const todayLabel = `${DOW[today.getDay()]}, ${MONTHS[today.getMonth()]} ${todayDay}`;

  function dayHint(day: number): string {
    const diff = day - todayDay;
    if (diff === 0) return "today";
    if (diff === 1) return "tomorrow";
    if (diff < 0) return `${Math.abs(diff)} day${Math.abs(diff) !== 1 ? "s" : ""} ago`;
    return `in ${diff} days`;
  }

  function dayDow(day: number): string {
    return DOW[new Date(today.getFullYear(), today.getMonth(), day).getDay()];
  }

  if (loading) {
    return (
      <div className="pf-cashflow-cal">
        <p className="pf-cashflow-cal__empty">Loading…</p>
      </div>
    );
  }

  if (dayEntries.length === 0) {
    return (
      <div className="pf-cashflow-cal">
        <p className="pf-cashflow-cal__empty">
          No bills with due dates this month. Set due dates in the routing page.
        </p>
      </div>
    );
  }

  return (
    <div className="pf-cashflow-cal">
      <div className="pf-cashflow-cal__meta">
        <span className="pf-cashflow-cal__meta-total">
          {formatInr(totalScheduled)} · {dayEntries.length} payment{" "}
          {dayEntries.length === 1 ? "date" : "dates"}
        </span>
      </div>
      <div className="pf-cashflow-cal__today-strip">
        <span className="pf-cashflow-cal__today-icon" aria-hidden="true">⇄</span>
        <span className="pf-cashflow-cal__today-label">Today</span>
        <span className="pf-cashflow-cal__today-sep" aria-hidden="true">·</span>
        <span className="pf-cashflow-cal__today-date">{todayLabel}</span>
        <span className="pf-cashflow-cal__today-sep" aria-hidden="true">·</span>
        <span className="pf-cashflow-cal__today-balance">balance {formatInr(bankCash)}</span>
      </div>
      <Timeline aria-label="Monthly payment timeline">
        {dayEntries.map(({ day, items }, idx) => {
          const isToday = day === todayDay;
          const isOverdue = day < todayDay;
          const dayTotal = items.reduce((s, i) => s + i.billingAmount, 0);
          const balanceAfter = runningBalances[idx];
          const hint = dayHint(day);

          return (
            <TimelineGroup
              key={day}
              isToday={isToday}
              isOverdue={isOverdue}
              dateSlot={
                <TimelineDateLabel
                  dow={dayDow(day)}
                  day={String(day).padStart(2, "0")}
                  hint={hint}
                  isOverdue={isOverdue}
                />
              }
              summarySlot={
                <div className="pf-cashflow-cal__summary">
                  <span>subtotal {formatInr(dayTotal)}</span>
                  <span className="pf-cashflow-cal__summary-gap" />
                  <span>balance after {formatInr(balanceAfter)}</span>
                </div>
              }
            >
              {items.map((item) => (
                <div key={item.id} className="pf-cashflow-cal__item">
                  <span
                    className={[
                      "pf-cashflow-cal__dot",
                      item.isAutoDebit
                        ? "pf-cashflow-cal__dot--auto"
                        : "pf-cashflow-cal__dot--manual",
                    ].join(" ")}
                    aria-hidden="true"
                  />
                  <span className="pf-cashflow-cal__item-name">{toTitleCase(item.name)}</span>
                  {!item.isAutoDebit && (
                    <span className="pf-cashflow-cal__pay-badge">PAY</span>
                  )}
                  <span className="pf-cashflow-cal__item-amount">
                    {formatInr(item.billingAmount)}
                  </span>
                </div>
              ))}
            </TimelineGroup>
          );
        })}
      </Timeline>
    </div>
  );
}
