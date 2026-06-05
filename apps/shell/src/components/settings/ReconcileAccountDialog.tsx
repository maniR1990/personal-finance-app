"use client";

import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from "@personalfinance/platform";
import { useState } from "react";
import { reconcileAccountSchema } from "../../lib/account-schema";
import { formatInr } from "../../lib/metrics";

type ReconcileAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountName: string;
  currentBalance: number;
  onSubmit: (actualBalance: number) => Promise<void>;
};

export function ReconcileAccountDialog({
  open,
  onOpenChange,
  accountName,
  currentBalance,
  onSubmit,
}: ReconcileAccountDialogProps) {
  const [balance, setBalance] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    const result = reconcileAccountSchema.safeParse({ balance: Number.parseFloat(balance) });
    if (!result.success) return;
    setSubmitting(true);
    try {
      await onSubmit(result.data.balance);
      onOpenChange(false);
      setBalance("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reconcile {accountName}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="pf-reconcile-current" style={{ marginBottom: "1rem" }}>
            <span className="pf-caption">Current ledger balance:</span>
            <strong style={{ marginLeft: "0.5rem" }}>{formatInr(currentBalance)}</strong>
          </div>
          <Input
            label="Actual bank balance (₹)"
            type="number"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />
          <p className="pf-caption" style={{ marginTop: "0.5rem" }}>
            Sets the ledger balance to match your real-world statement.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={submitting} onClick={() => void handleSubmit()}>
            Reconcile
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
