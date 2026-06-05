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

export function IncomeClient() {
  const { data, loading, refetch } = usePlanBootContext();
  const { planMonthYear } = useMonth();

  const currentIncome = data?.plan.totalIncome ?? DEFAULT_INCOME;
  const planId = data?.plan.id ?? "";

  const [amount, setAmount] = useState<number>(DEFAULT_INCOME);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && data) {
      setAmount(data.plan.totalIncome);
    }
  }, [loading, data]);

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
            {planMonthYear} — expected salary / income this month
          </p>
        </div>
      </header>

      {loading && (
        <p className="pf-caption" style={{ marginTop: "2rem" }}>Loading…</p>
      )}

      {!loading && (
        <div className="pf-income-entry">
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
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
              />
            </div>
            <p className="pf-caption pf-income-entry__hint">
              Carried forward from the previous month&apos;s plan. Adjust here to override for {planMonthYear}.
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
              onClick={handleSave}
            >
              {saving ? "Saving…" : "Save Income"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
