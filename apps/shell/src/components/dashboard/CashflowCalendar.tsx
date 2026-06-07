"use client";

import { useMemo, useState } from "react";
import { Timeline, TimelineGroup, TimelineDateLabel } from "@personalfinance/platform";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { useTransactionMutations } from "../../hooks/useTransactionMutations";
import { formatInr, totalBankCash } from "../../lib/metrics";
import { toTitleCase } from "../../lib/format-utils";
import { getDueDaysThisMonth } from "../../lib/runway-engine";
import { computePaymentMap } from "../../lib/billing-payment-status";
import { calendarChipState } from "../../lib/calendar-chip-state";

const DOW = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type CalendarItem = {
  /** React key — unique per occurrence: `${itemId}-${day}` */
  id: string;
  /** Budget item ID — used for payment status matching and transaction creation */
  itemId: string;
  /** Budget category ID — used as budgetCategoryId when logging payment */
  categoryId: string;
  name: string;
  categoryName: string;
  billingAmount: number;
  isAutoDebit: boolean;
  /** Pre-configured paying account; null means the user picks one inline */
  fundedByAccountId: string | null;
};

type DayEntry = {
  day: number;
  items: CalendarItem[];
};

export function CashflowCalendar() {
  const { data, loading } = usePlanBootContext();
  const { createLedger, deleteTx, planMonthYear } = useTransactionMutations();

  const today = new Date();
  const todayDay = today.getDate();
  const currentMonth = today.getMonth() + 1;

  // PAY form state
  const [payingItemId, setPayingItemId] = useState<string | null>(null);
  const [payAccountId, setPayAccountId] = useState<string>("");
  const [savingItemId, setSavingItemId] = useState<string | null>(null);

  // Undo confirm state — symmetric with PAY form
  const [undoingItemId, setUndoingItemId] = useState<string | null>(null);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);

  // Map<budgetItemId → most-recent txId> — drives both PAID display and undo target
  const paymentMap = useMemo(
    () => computePaymentMap(data?.plan.transactions ?? []),
    [data?.plan.transactions],
  );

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
            itemId: item.id,
            categoryId: cat.id,
            name: item.name,
            categoryName: cat.name,
            billingAmount: s.billingAmount,
            isAutoDebit: s.isAutoDebit,
            fundedByAccountId: item.fundedByAccountId,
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

  function openPayForm(item: CalendarItem) {
    setUndoingItemId(null);
    setPayingItemId(item.id);
    setPayAccountId(item.fundedByAccountId ?? "");
  }

  function cancelPayForm() {
    setPayingItemId(null);
    setPayAccountId("");
  }

  async function handlePay(item: CalendarItem) {
    const accountId = payAccountId || item.fundedByAccountId;
    if (!accountId) return;
    setSavingItemId(item.id);
    try {
      await createLedger({
        planMonthYear,
        type: "EXPENSE",
        accountId,
        amount: item.billingAmount,
        description: item.name,
        budgetItemId: item.itemId,
        budgetCategoryId: item.categoryId,
      });
      setPayingItemId(null);
      setPayAccountId("");
    } finally {
      setSavingItemId(null);
    }
  }

  function openUndoConfirm(item: CalendarItem) {
    setPayingItemId(null);
    setUndoingItemId(item.id);
  }

  async function handleUndo(item: CalendarItem) {
    const txId = paymentMap.get(item.itemId);
    if (!txId) return;
    setDeletingItemId(item.id);
    try {
      await deleteTx(txId);
      setUndoingItemId(null);
    } finally {
      setDeletingItemId(null);
    }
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
              {items.map((item) => {
                const txId = paymentMap.get(item.itemId);
                const isPaid = txId !== undefined;
                const isPaying = payingItemId === item.id;
                const isUndoing = undoingItemId === item.id;
                const isSaving = savingItemId === item.id;
                const isDeleting = deletingItemId === item.id;
                const resolvedAccountId = payAccountId || item.fundedByAccountId;
                const chipState = calendarChipState({ isPaid, isUndoing, isPaying });

                return (
                  <div
                    key={item.id}
                    className={[
                      "pf-cashflow-cal__item",
                      isPaid && !isUndoing ? "pf-cashflow-cal__item--paid" : "",
                      isPaying ? "pf-cashflow-cal__item--paying" : "",
                      isUndoing ? "pf-cashflow-cal__item--undoing" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <span
                      className={[
                        "pf-cashflow-cal__dot",
                        item.isAutoDebit
                          ? "pf-cashflow-cal__dot--auto"
                          : "pf-cashflow-cal__dot--manual",
                      ].join(" ")}
                      aria-hidden="true"
                    />

                    <span className="pf-cashflow-cal__item-name">
                      {toTitleCase(item.name)}
                    </span>

                    {/* ── Status / action badge ── */}
                    {chipState === "paid" ? (
                      <button
                        type="button"
                        className="pf-cashflow-cal__paid-chip"
                        aria-label={`${item.name} is paid — click to undo`}
                        title="Click to undo payment"
                        onClick={() => openUndoConfirm(item)}
                      >
                        PAID
                      </button>
                    ) : chipState === "pay" ? (
                      <button
                        type="button"
                        className="pf-cashflow-cal__pay-btn"
                        aria-label={`Log payment for ${item.name}`}
                        onClick={() => openPayForm(item)}
                      >
                        PAY
                      </button>
                    ) : null}

                    {/* ── PAY inline form ── */}
                    {isPaying && (
                      <div className="pf-cashflow-cal__pay-form">
                        {item.fundedByAccountId ? (
                          <span className="pf-cashflow-cal__pay-acct-name">
                            {data?.accounts.find((a) => a.id === item.fundedByAccountId)?.name ?? ""}
                          </span>
                        ) : (
                          <select
                            className="pf-cashflow-cal__pay-acct-sel"
                            value={payAccountId}
                            onChange={(e) => setPayAccountId(e.target.value)}
                            // biome-ignore lint/a11y/noAutofocus: intentional — user opened this form
                            autoFocus
                          >
                            <option value="">Pick account…</option>
                            {(data?.accounts ?? []).map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.name}
                              </option>
                            ))}
                          </select>
                        )}
                        <button
                          type="button"
                          className="pf-cashflow-cal__pay-confirm"
                          aria-label="Confirm payment"
                          disabled={!resolvedAccountId || isSaving}
                          onClick={() => void handlePay(item)}
                        >
                          {isSaving ? "…" : "✓"}
                        </button>
                        <button
                          type="button"
                          className="pf-cashflow-cal__pay-cancel"
                          aria-label="Cancel"
                          onClick={cancelPayForm}
                        >
                          ✗
                        </button>
                      </div>
                    )}

                    {/* ── Undo inline confirm (symmetric with PAY form) ── */}
                    {isUndoing && (
                      <div className="pf-cashflow-cal__undo-form">
                        <span className="pf-cashflow-cal__undo-label">Undo payment?</span>
                        <button
                          type="button"
                          className="pf-cashflow-cal__undo-confirm"
                          aria-label="Confirm undo"
                          disabled={isDeleting}
                          onClick={() => void handleUndo(item)}
                        >
                          {isDeleting ? "…" : "✓ Undo"}
                        </button>
                        <button
                          type="button"
                          className="pf-cashflow-cal__pay-cancel"
                          aria-label="Keep payment"
                          onClick={() => setUndoingItemId(null)}
                        >
                          ✗
                        </button>
                      </div>
                    )}

                    <span className="pf-cashflow-cal__item-amount">
                      {formatInr(item.billingAmount)}
                    </span>
                  </div>
                );
              })}
            </TimelineGroup>
          );
        })}
      </Timeline>
    </div>
  );
}
