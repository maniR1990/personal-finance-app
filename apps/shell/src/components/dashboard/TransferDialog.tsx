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
  Select,
} from "@personalfinance/platform";
import { useEffect, useState } from "react";
import { accountByType } from "../../lib/transaction-rows";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { useTransactionMutations } from "../../hooks/useTransactionMutations";

export type TransferPreset = "pay-cc" | "sinking-fund" | "custom";

type TransferDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preset?: TransferPreset;
  title?: string;
  fundGoal?: { goalId: string; goalName: string } | null;
};

export function TransferDialog({
  open,
  onOpenChange,
  preset = "custom",
  title,
  fundGoal = null,
}: TransferDialogProps) {
  const { data } = usePlanBootContext();
  const { transfer, planMonthYear } = useTransactionMutations();
  const [sourceId, setSourceId] = useState("");
  const [destId, setDestId] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !data) return;
    // reset all fields on every open
    setSourceId("");
    setDestId("");
    setAmount("");
    setDescription("");

    const bank =
      accountByType(data.accounts, "SAVINGS")[0] ??
      accountByType(data.accounts, "CASH")[0];
    const cc = accountByType(data.accounts, "CREDIT_CARD")[0];
    const savings = accountByType(data.accounts, "SAVINGS").find((a) => a.id !== bank?.id);

    if (preset === "pay-cc" && bank && cc) {
      setSourceId(bank.id);
      setDestId(cc.id);
      setDescription("Credit card payment");
    } else if (preset === "sinking-fund" && bank && savings) {
      setSourceId(bank.id);
      setDestId(savings.id);
      setDescription(
        fundGoal ? `Fund goal: ${fundGoal.goalName}` : "Sinking fund transfer",
      );
    }
  }, [open, data, preset, fundGoal]);

  const accounts =
    data?.accounts.map((a) => ({ value: a.id, label: `${a.name} (${a.type})` })) ?? [];

  const submit = async () => {
    const parsed = Number.parseFloat(amount);
    if (!sourceId || !destId || sourceId === destId || Number.isNaN(parsed) || parsed <= 0) return;
    setSubmitting(true);
    try {
      await transfer({
        source_id: sourceId,
        destination_id: destId,
        amount: parsed,
        description: description.trim() || undefined,
      });
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  };

  const dialogTitle =
    title ??
    (preset === "pay-cc"
      ? "Pay credit card bill"
      : preset === "sinking-fund"
        ? "Transfer to sinking fund"
        : "Transfer between accounts");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="pf-stack">
            <Select
              label="From"
              value={sourceId}
              onChange={(e) => setSourceId(e.target.value)}
              options={accounts}
            />
            <Select
              label="To"
              value={destId}
              onChange={(e) => setDestId(e.target.value)}
              options={accounts}
            />
            <Input
              label="Amount (₹)"
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Input
              label="Note"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <p className="pf-caption">Plan: {planMonthYear}</p>
          </div>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={submitting || !sourceId || !destId || sourceId === destId}
            onClick={() => void submit()}
          >
            Transfer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
