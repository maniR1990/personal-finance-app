"use client";

import {
  Button,
  Checkbox,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@personalfinance/platform";
import Link from "next/link";
import { useMemo, useState } from "react";
import { apiMutate } from "../../lib/api-client";
import { ROUTES } from "../../lib/api-routes";
import { formatInr } from "../../lib/metrics";
import { useMonth } from "../../providers/MonthProvider";
import { usePlanBootContext } from "../../providers/PlanBootProvider";

type AuditChecklistDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAudited?: () => void;
};

const CHECKLIST = [
  {
    id: "balances",
    label: "Account balances match my real-world statements",
  },
  {
    id: "sinking",
    label: "Sinking-fund carry-forward pools look correct",
  },
  {
    id: "goals",
    label: "Active goals and budget lines rolled over as expected",
  },
  {
    id: "transactions",
    label: "No stray transactions need moving to this month",
  },
] as const;

export function AuditChecklistDialog({
  open,
  onOpenChange,
  onAudited,
}: AuditChecklistDialogProps) {
  const { planMonthYear } = useMonth();
  const { data, refetch } = usePlanBootContext();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [submitting, setSubmitting] = useState(false);

  const sinkingPools = useMemo(() => {
    if (!data) return [];
    return data.plan.categories
      .filter((c) => c.type === "SINKING_FUND" && c.carryForwardBalance > 0)
      .map((c) => ({ name: c.name, balance: c.carryForwardBalance }));
  }, [data]);

  const activeGoals = useMemo(() => {
    if (!data) return 0;
    return data.plan.categories
      .filter((c) => c.type === "SINKING_FUND")
      .flatMap((c) => c.items)
      .filter((i) => i.status === "ACTIVE").length;
  }, [data]);

  const allChecked = CHECKLIST.every((item) => checked[item.id]);

  const toggle = (id: string, value: boolean) => {
    setChecked((prev) => ({ ...prev, [id]: value }));
  };

  const completeAudit = async () => {
    if (!allChecked) return;
    setSubmitting(true);
    try {
      await apiMutate(
        ROUTES.plans.audit(planMonthYear),
        { method: "PATCH" },
        { successMessage: "Month marked as audited" },
      );
      await refetch();
      onAudited?.();
      onOpenChange(false);
      setChecked({});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby="audit-checklist-desc">
        <DialogHeader>
          <DialogTitle>Review monthly rollover — {planMonthYear}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p id="audit-checklist-desc" className="pf-caption" style={{ marginTop: 0 }}>
            Confirm each item after rollover, then mark this month audited.
          </p>

          {data ? (
            <div
              className="pf-stack"
              style={{
                margin: "1rem 0",
                padding: "0.75rem 1rem",
                borderRadius: 8,
                border: "1px solid var(--pf-color-border)",
                fontSize: "0.875rem",
              }}
            >
              <p style={{ margin: 0 }}>
                <strong>Accounts</strong> — {data.accounts.length} linked
              </p>
              <ul style={{ margin: "0.5rem 0 0", paddingLeft: "1.25rem" }}>
                {data.accounts.map((a) => (
                  <li key={a.id}>
                    {a.name}: {formatInr(a.currentBalance)}
                  </li>
                ))}
              </ul>
              {sinkingPools.length > 0 ? (
                <p style={{ margin: "0.75rem 0 0" }}>
                  <strong>Sinking pools:</strong>{" "}
                  {sinkingPools
                    .map((p) => `${p.name} (${formatInr(p.balance)})`)
                    .join(" · ")}
                </p>
              ) : null}
              <p style={{ margin: "0.75rem 0 0" }}>
                <strong>Active goals:</strong> {activeGoals}
              </p>
              <Link href="/settings" className="pf-caption">
                Reconcile balances in Settings →
              </Link>
            </div>
          ) : null}

          <ul
            style={{
              listStyle: "none",
              margin: "1rem 0 0",
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
            }}
          >
            {CHECKLIST.map((item) => (
              <li key={item.id}>
                <Checkbox
                  label={item.label}
                  checked={Boolean(checked[item.id])}
                  onChange={(e) => toggle(item.id, e.target.checked)}
                />
              </li>
            ))}
          </ul>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Later
          </Button>
          <Button
            type="button"
            disabled={!allChecked || submitting}
            onClick={() => void completeAudit()}
          >
            Mark month audited
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
