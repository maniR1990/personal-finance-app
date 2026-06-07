"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button, Icon } from "@personalfinance/platform";
import { usePlanBootContext } from "../../../../../providers/PlanBootProvider";
import { useMonth } from "../../../../../providers/MonthProvider";
import { formatInr } from "../../../../../lib/metrics";
import { apiMutate } from "../../../../../lib/api-client";
import { ROUTES } from "../../../../../lib/api-routes";
import { DEFAULT_INCOME } from "../../../../../lib/settings-config";
import { useSalarySuggestion } from "../../../../../hooks/useSalarySuggestion";

export function IncomeClient() {
  const { data, loading, refetch } = usePlanBootContext();
  const { planMonthYear } = useMonth();
  const { suggestion, loading: suggestionLoading } = useSalarySuggestion();

  const currentIncome = data?.plan.totalIncome ?? DEFAULT_INCOME;
  const planId = data?.plan.id ?? "";

  const [amount, setAmount] = useState<number>(DEFAULT_INCOME);
  const [saving, setSaving] = useState(false);
  const [suggestionDismissed, setSuggestionDismissed] = useState(false);

  useEffect(() => {
    if (!loading && data) {
      setAmount(data.plan.totalIncome);
    }
  }, [loading, data]);

  // Show suggestion when: a salary suggestion exists, the user hasn't dismissed it,
  // and the suggested amount is not already the current income.
  const showSuggestion =
    !suggestionLoading &&
    !suggestionDismissed &&
    suggestion !== null &&
    suggestion.amount !== currentIncome;

  const isDirty = amount !== currentIncome;

  async function handleSave() {
    if (!planId || !isDirty) return;
    setSaving(true);
    try {
      await apiMutate(
        ROUTES.plans.income(planId),
        {
          method: "PATCH",
          body: JSON.stringify({ totalIncome: amount }),
        },
        { successMessage: "Income updated" },
      );
      await refetch();
    } catch {
      // error handled by apiMutate toast
    } finally {
      setSaving(false);
    }
  }

  function applySuggestion() {
    if (!suggestion) return;
    setAmount(suggestion.amount);
    setSuggestionDismissed(true);
  }

  return (
    <div className="pf-bento-canvas">
      <Link href="/dashboard" className="pf-routing-detail__back">
        <Icon name="arrowLeft" size="sm" />
        Back to Dashboard
      </Link>

      <header className="pf-routing-detail__header">
        <span className="pf-routing-detail__icon" style={{ color: "var(--pf-color-success)" }}>
          <Icon name="chartLine" size="lg" weight="duotone" />
        </span>
        <div>
          <h1 className="pf-heading-2" style={{ margin: 0, color: "var(--pf-color-success)" }}>
            Monthly Income
          </h1>
          <p className="pf-caption" style={{ margin: "0.25rem 0 0" }}>
            {planMonthYear} — salary or funds available for this month, even if received last month
          </p>
        </div>
      </header>

      {loading && (
        <p className="pf-caption" style={{ marginTop: "2rem" }}>Loading…</p>
      )}

      {!loading && (
        <div className="pf-income-entry">

          {/* ── Salary suggestion banner ── */}
          {showSuggestion && suggestion && (
            <div className="pf-income-suggestion" role="status" aria-live="polite">
              <div className="pf-income-suggestion__body">
                <Icon name="wallet" size="sm" aria-hidden />
                <div className="pf-income-suggestion__text">
                  <span className="pf-income-suggestion__headline">
                    Salary detected from <strong>{suggestion.accountName}</strong>
                  </span>
                  <span className="pf-income-suggestion__detail">
                    {formatInr(suggestion.amount)} credited in {suggestion.planMonthYear}
                    {" — "}
                    <button
                      type="button"
                      className="pf-income-suggestion__link"
                      onClick={applySuggestion}
                    >
                      use as {planMonthYear} income
                    </button>
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="pf-income-suggestion__dismiss"
                aria-label="Dismiss suggestion"
                onClick={() => setSuggestionDismissed(true)}
              >
                <Icon name="x" size="xs" />
              </button>
            </div>
          )}

          <div className="pf-income-entry__card">
            <label className="pf-income-entry__label" htmlFor="income-input">
              Expected Monthly Income
            </label>
            <div className="pf-income-entry__input-row">
              <span className="pf-income-entry__prefix">₹</span>
              <input
                id="income-input"
                type="number"
                className="pf-income-entry__input"
                value={amount}
                min={0}
                step={1000}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
                onKeyDown={(e) => e.key === "Enter" && void handleSave()}
              />
            </div>
            <p className="pf-caption pf-income-entry__hint">
              Enter the salary or funds available for {planMonthYear}, even if received at the end of the previous month.
            </p>
          </div>

          {isDirty && (
            <div className="pf-income-entry__diff">
              <span>
                {amount > currentIncome ? "+" : ""}
                {formatInr(amount - currentIncome)} from current ({formatInr(currentIncome)})
              </span>
            </div>
          )}

          <div className="pf-routing-detail__footer" style={{ marginTop: "1.5rem" }}>
            <Button
              type="button"
              variant="contained"
              color="primary"
              disabled={!isDirty || saving}
              startIcon={<Icon name="floppyDisk" size="sm" />}
              onClick={() => void handleSave()}
            >
              {saving ? "Saving…" : "Save Income"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
