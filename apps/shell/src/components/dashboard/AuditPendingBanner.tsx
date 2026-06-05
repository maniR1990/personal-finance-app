"use client";

import { Button } from "@personalfinance/platform";

type AuditPendingBannerProps = {
  onDismiss: () => void;
  onReview: () => void;
};

export function AuditPendingBanner({ onDismiss, onReview }: AuditPendingBannerProps) {
  return (
    <div
      role="status"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "1rem",
        padding: "0.75rem 1.25rem",
        background:
          "color-mix(in srgb, var(--pf-color-text-primary) 6%, var(--pf-color-bg-surface))",
        borderBottom: "1px solid var(--pf-color-border)",
      }}
    >
      <p style={{ margin: 0, fontSize: "0.875rem" }}>
        <strong>Audit pending</strong> — Review your monthly rollover and account balances.
      </p>
      <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
        <Button type="button" variant="outlined" color="secondary" size="small" onClick={onReview}>
          Review checklist
        </Button>
        <Button type="button" variant="text" color="secondary" size="small" onClick={onDismiss}>
          Dismiss
        </Button>
      </div>
    </div>
  );
}
