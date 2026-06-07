"use client";

import { useState } from "react";
import { toast } from "@personalfinance/platform";
import { apiFetch, ApiError } from "../../../lib/api-client";
import { formatInr } from "../../../lib/metrics";
import { ROUTES } from "../../../lib/api-routes";
import { COPY } from "../constants/copy";
import { currentIsoDate } from "./date-utils";

interface Props {
  /** currentAmount from the boot payload (rupees). Used to pre-fill the form. */
  currentAmount: number | null;
  itemId: string;
  /** Called after a successful POST so the parent can revalidate detail + contributions. */
  onConfirmed: () => Promise<void>;
}

export function OpeningBalanceFlow({ currentAmount, itemId, onConfirmed }: Props) {
  const hasLegacyAmount = currentAmount != null && currentAmount > 0;
  const prefillRupees   = hasLegacyAmount ? currentAmount : 0;

  const [dismissed, setDismissed]     = useState(false);
  const [adjusting, setAdjusting]     = useState(false);
  const [amountStr, setAmountStr]     = useState(String(prefillRupees));
  const [asOfDate, setAsOfDate]       = useState(currentIsoDate());
  const [saving, setSaving]           = useState(false);

  if (dismissed) return null;

  const confirm = async (rupees: number, date: string) => {
    setSaving(true);
    try {
      await apiFetch(ROUTES.goalDetails.setOpeningBalance(itemId), {
        method: "POST",
        body: JSON.stringify({
          amount:    Math.round(rupees * 100),
          asOfDate:  date,
        }),
      });
      toast.success(COPY.toasts.saved);
      onConfirmed();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : COPY.toasts.networkError;
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDefault = () => void confirm(prefillRupees, currentIsoDate());

  const handleConfirmAdjusted = () => {
    const rupees = parseFloat(amountStr);
    if (isNaN(rupees)) return;
    void confirm(rupees, asOfDate);
  };

  return (
    <div className="pf-ob-banner">
      <div className="pf-ob-banner__content">
        <p className="pf-ob-banner__heading">{COPY.openingBalance.bannerHeading}</p>
        <p className="pf-ob-banner__body">{COPY.openingBalance.bannerBody}</p>

        {!adjusting ? (
          <div className="pf-ob-banner__actions">
            {hasLegacyAmount && (
              <button
                type="button"
                className="pf-btn pf-btn--primary pf-btn--sm"
                onClick={handleConfirmDefault}
                disabled={saving}
              >
                {saving ? "…" : COPY.openingBalance.confirmCta(formatInr(prefillRupees))}
              </button>
            )}
            <button
              type="button"
              className="pf-btn pf-btn--ghost pf-btn--sm"
              onClick={() => setAdjusting(true)}
              disabled={saving}
            >
              {hasLegacyAmount ? COPY.openingBalance.adjustCta : "Set balance"}
            </button>
            <button
              type="button"
              className="pf-btn pf-btn--ghost pf-btn--sm pf-ob-banner__dismiss"
              onClick={() => setDismissed(true)}
            >
              {COPY.openingBalance.dismissBtn}
            </button>
          </div>
        ) : (
          <div className="pf-ob-banner__adjust-form">
            <div className="pf-ob-banner__adjust-grid">
              <div>
                <label className="pf-label pf-label--xs">{COPY.openingBalance.amountLabel}</label>
                <input
                  className="pf-input pf-input--sm"
                  type="number"
                  step="any"
                  value={amountStr}
                  onChange={(e) => setAmountStr(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="pf-label pf-label--xs">{COPY.openingBalance.asOfLabel}</label>
                <input
                  className="pf-input pf-input--sm"
                  type="date"
                  value={asOfDate}
                  max={currentIsoDate()}
                  onChange={(e) => setAsOfDate(e.target.value)}
                />
              </div>
            </div>
            <div className="pf-ob-banner__actions">
              <button
                type="button"
                className="pf-btn pf-btn--ghost pf-btn--sm"
                onClick={() => setAdjusting(false)}
                disabled={saving}
              >
                {COPY.openingBalance.cancelBtn}
              </button>
              <button
                type="button"
                className="pf-btn pf-btn--primary pf-btn--sm"
                onClick={handleConfirmAdjusted}
                disabled={saving}
              >
                {saving ? "…" : COPY.openingBalance.submitBtn}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
