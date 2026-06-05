"use client";

import { useState } from "react";
import { Icon } from "@personalfinance/platform";
import { SettingsAccountsSection } from "../../../components/settings/SettingsAccountsSection";
import { PaletteSection } from "../../../components/settings/PaletteSection";
import { TypographySection } from "../../../components/settings/TypographySection";
import { NumberFormatSection } from "../../../components/settings/NumberFormatSection";
import { useSettings } from "../../../providers/SettingsProvider";
import { useMonth } from "../../../providers/MonthProvider";
import { useSweepEngine } from "../../../hooks/useSweepEngine";
import { usePlanHistory } from "../../../hooks/usePlanHistory";
import { formatInr } from "../../../lib/metrics";
import { apiMutate } from "../../../lib/api-client";

type SettingsTab = "customization" | "accounts";

// ── Settings page ─────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const { theme, font, fontSize, numberFormat, setTheme, setFont, setFontSize, setNumberFormat } =
    useSettings();
  const { planMonthYear } = useMonth();
  const [activeTab, setActiveTab] = useState<SettingsTab>("customization");
  const { sweeping, undoing, sweepResult, hasUndoableSnapshot, runSweep, undoSweep } =
    useSweepEngine();
  const { summaries } = usePlanHistory(24);
  const [purgeScope, setPurgeScope] = useState<string>("all");
  const [purging, setPurging] = useState(false);

  const handlePurge = () => {
    const scopeLabel =
      purgeScope === "all"
        ? "ALL months"
        : (summaries.find((s) => s.monthYear === purgeScope)?.monthLabel ?? purgeScope);
    const balanceNote =
      purgeScope === "all"
        ? " All account balances will be reset to ₹0."
        : " Account balances will be adjusted to reverse those transactions.";

    if (
      !window.confirm(
        `This will permanently delete all transactions for ${scopeLabel} and clear income entries.${balanceNote}\n\nThis cannot be undone. Continue?`,
      )
    ) {
      return;
    }

    if (purgeScope === "all") {
      const typed = window.prompt('Type "DELETE ALL" to confirm wiping every month\'s data:');
      if (typed?.trim() !== "DELETE ALL") {
        window.alert("Purge cancelled — confirmation text did not match.");
        return;
      }
    }

    setPurging(true);
    const url =
      purgeScope === "all"
        ? "/api/transactions/purge-all"
        : `/api/transactions/purge/${purgeScope}`;
    void apiMutate(url, { method: "DELETE" }, { successMessage: "Ledger data cleared" })
      .then(() => {
        window.location.reload();
      })
      .finally(() => {
        setPurging(false);
      });
  };

  return (
    <div className="pf-bento-canvas">
      <header className="pf-settings-header">
        <h1 className="pf-heading-2" style={{ margin: 0 }}>Settings</h1>
        <p className="pf-caption" style={{ margin: "0.25rem 0 0" }}>
          Manage your account and personalise the app
        </p>
      </header>

      {/* ── Tab strip ── */}
      <div className="pf-settings-tabs" role="tablist" aria-label="Settings sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "customization"}
          aria-controls="panel-customization"
          className={`pf-settings-tab${activeTab === "customization" ? " pf-settings-tab--active" : ""}`}
          onClick={() => setActiveTab("customization")}
        >
          <Icon name="gear" size="sm" aria-hidden />
          App Customization
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "accounts"}
          aria-controls="panel-accounts"
          className={`pf-settings-tab${activeTab === "accounts" ? " pf-settings-tab--active" : ""}`}
          onClick={() => setActiveTab("accounts")}
        >
          <Icon name="wallet" size="sm" aria-hidden />
          Accounts &amp; Ledger
        </button>
      </div>

      {/* ── Customization panel ── */}
      {activeTab === "customization" && (
        <div id="panel-customization" role="tabpanel" className="pf-settings-tab-panel">
          <PaletteSection theme={theme} setTheme={setTheme} />
          <TypographySection
            font={font}
            setFont={setFont}
            fontSize={fontSize}
            setFontSize={setFontSize}
          />
          <NumberFormatSection numberFormat={numberFormat} setNumberFormat={setNumberFormat} />
        </div>
      )}

      {/* ── Accounts panel ── */}
      {activeTab === "accounts" && (
        <div id="panel-accounts" role="tabpanel" className="pf-settings-tab-panel">
          <section className="pf-settings-section">
            <h2 className="pf-settings-section__title">Accounts &amp; Balances</h2>
            <div className="pf-settings-card">
              <SettingsAccountsSection />
            </div>
          </section>

          {/* ── System Maintenance ── */}
          <section className="pf-sys-maintenance">
        <h2 className="pf-settings-section__title">System Maintenance</h2>

        {/* Month-End Sweep */}
        <div className="pf-settings-card" style={{ marginBottom: "1rem" }}>
          <div className="pf-sys-maintenance__body">
            <div className="pf-settings-card__heading">
              <h3 className="pf-settings-card__label">Month-End Surplus Sweep — {planMonthYear}</h3>
              <p className="pf-settings-card__desc">
                Calculates unspent positive variance across all EXPENSE items and transfers the
                aggregate surplus into your Emergency Fund or Surplus goal. Run this before
                navigating to the next month.
              </p>
            </div>
            <div className="pf-sweep-btn-group">
              <button
                type="button"
                className="pf-sweep-action-btn"
                disabled={sweeping || undoing}
                onClick={() => void runSweep()}
              >
                <Icon name="lightning" size="sm" aria-hidden />
                {sweeping ? "Running…" : "Run Sweep"}
              </button>
              {hasUndoableSnapshot && (
                <button
                  type="button"
                  className="pf-sweep-undo-btn"
                  disabled={undoing || sweeping}
                  onClick={() => void undoSweep()}
                  title="Reverse the most recent sweep for this month"
                >
                  <Icon name="arrowsClockwise" size="sm" aria-hidden />
                  {undoing ? "Undoing…" : "Undo Sweep"}
                </button>
              )}
            </div>
          </div>
          {sweepResult && (
            <div className="pf-sweep-result">
              {sweepResult.totalSwept > 0 ? (
                <p className="pf-sweep-result__summary">
                  <span className="pf-sweep-result__total">{formatInr(sweepResult.totalSwept)}</span>
                  {" swept to "}
                  <strong>{sweepResult.destinationName ?? "carry-forward pool"}</strong>
                </p>
              ) : (
                <p className="pf-sweep-result__summary pf-sweep-result__summary--zero">
                  No surplus found — all EXPENSE items are at or over budget.
                </p>
              )}
              {sweepResult.breakdown.length > 0 && (
                <div className="pf-sweep-result__breakdown">
                  {sweepResult.breakdown.map((row) => (
                    <div key={`${row.categoryName}-${row.itemName}`} className="pf-sweep-result__row">
                      <span className="pf-sweep-result__row-name">
                        {row.categoryName} / {row.itemName}
                      </span>
                      <span className="pf-sweep-result__row-surplus">+{formatInr(row.surplus)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pf-settings-card pf-settings-card--danger-zone">
          <div className="pf-sys-maintenance__body">
            <div className="pf-settings-card__heading">
              <h3 className="pf-settings-card__label">Purge / Reset Staged Ledger</h3>
              <p className="pf-settings-card__desc">
                Permanently deletes all transactions for the selected month (or every month),
                resets account balances accordingly, and clears income entries. Cannot be undone.
              </p>
            </div>
            <div className="pf-purge-action-group">
              <select
                className="pf-purge-scope-select"
                value={purgeScope}
                onChange={(e) => setPurgeScope(e.target.value)}
                disabled={purging}
                aria-label="Select purge scope"
              >
                <option value="all">All months</option>
                {summaries.map((s) => (
                  <option key={s.monthYear} value={s.monthYear}>
                    {s.monthLabel}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="pf-danger-action-btn"
                disabled={purging}
                onClick={handlePurge}
              >
                <Icon name="trash" size="sm" aria-hidden />
                {purging ? "Purging…" : "Purge Ledger"}
              </button>
            </div>
          </div>
        </div>
      </section>
        </div>
      )}
    </div>
  );
}
