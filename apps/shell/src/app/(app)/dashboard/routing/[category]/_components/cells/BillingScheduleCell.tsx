"use client";

import { Fragment } from "react";
import type { BillingFrequency } from "@personalfinance/core";
import type { BillingDraft } from "../../_lib/types";
import { MONTHS, defaultSchedule, pairedHalfYearlyMonth } from "../../_lib/billing";

type Props = {
  billing: BillingDraft;
  onChange: (next: BillingDraft) => void;
};

export function BillingScheduleCell({ billing, onChange }: Props) {
  return (
    <Fragment>
      {/* Frequency */}
      <td>
        <select
          className="pf-rt__billing-freq"
          value={billing?.frequency ?? ""}
          aria-label="Billing frequency"
          onChange={(e) => {
            const v = e.target.value as BillingFrequency | "";
            onChange(v === "" ? null : (billing ? { ...billing, frequency: v } : defaultSchedule(v)));
          }}
        >
          <option value="">—</option>
          <option value="MONTHLY">Monthly</option>
          <option value="EVERY_TWO_MONTHS">Every 2 mo</option>
          <option value="QUARTERLY">Quarterly</option>
          <option value="HALF_YEARLY">Half-Yrly</option>
          <option value="ANNUAL">Annual</option>
        </select>
      </td>

      {/* Day + Auto-debit toggle */}
      <td>
        {billing != null && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
            <input
              type="number"
              className="pf-rt__billing-day"
              min={1}
              max={28}
              value={billing.dayOfMonth || ""}
              onKeyDown={(e) => ["e", "E", "+", "-", ".", ","].includes(e.key) && e.preventDefault()}
              onChange={(e) => {
                const v = e.target.value === "" ? 0 : Math.min(28, Math.max(0, Number(e.target.value)));
                onChange({ ...billing, dayOfMonth: v });
              }}
              onBlur={() => {
                if (!billing.dayOfMonth) onChange({ ...billing, dayOfMonth: 1 });
              }}
            />
            <button
              type="button"
              className={`pf-rt__due-auto-btn${billing.isAutoDebit ? " pf-rt__due-auto-btn--active" : ""}`}
              title={billing.isAutoDebit ? "Auto-debit on" : "Set auto-debit"}
              onClick={() => onChange({ ...billing, isAutoDebit: !billing.isAutoDebit })}
              aria-label="Toggle auto-debit"
            >
              ⚡
            </button>
          </div>
        )}
      </td>

      {/* Anchor month (non-monthly only) */}
      <td>
        {billing != null && billing.frequency !== "MONTHLY" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <select
              className="pf-rt__billing-month"
              value={billing.anchorMonth ?? ""}
              aria-label="Anchor month"
              style={billing.anchorMonth == null ? { borderColor: "var(--pf-color-error, #e53935)" } : undefined}
              onChange={(e) => {
                const v = e.target.value === "" ? null : Number(e.target.value);
                onChange({ ...billing, anchorMonth: v });
              }}
            >
              <option value="">Pick month</option>
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
            {billing.frequency === "HALF_YEARLY" && billing.anchorMonth != null && (
              <span className="pf-rt__billing-month-hint">
                also {pairedHalfYearlyMonth(billing.anchorMonth)}
              </span>
            )}
          </div>
        )}
      </td>
    </Fragment>
  );
}
