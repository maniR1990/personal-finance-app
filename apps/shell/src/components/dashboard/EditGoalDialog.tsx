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
import { useEffect, useState } from "react";
import { apiMutate } from "../../lib/api-client";
import { ROUTES } from "../../lib/api-routes";
import type { DashboardBudgetItem } from "../../lib/dashboard-types";
import { editGoalInputSchema } from "../../lib/goal-schema";
import { usePlanBootContext } from "../../providers/PlanBootProvider";

type EditGoalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: Pick<
    DashboardBudgetItem,
    "id" | "name" | "currentAmount" | "targetAmount" | "targetDate" | "notes"
  >;
};

export function EditGoalDialog({ open, onOpenChange, goal }: EditGoalDialogProps) {
  const { refetch } = usePlanBootContext();
  const [name, setName] = useState(goal.name);
  const [currentAmount, setCurrentAmount] = useState(String(goal.currentAmount ?? 0));
  const [targetAmount, setTargetAmount] = useState(String(goal.targetAmount ?? 0));
  const [targetDate, setTargetDate] = useState(
    goal.targetDate ? goal.targetDate.slice(0, 7) : "",
  );
  const [notes, setNotes] = useState(goal.notes ?? "");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(goal.name);
    setCurrentAmount(String(goal.currentAmount ?? 0));
    setTargetAmount(String(goal.targetAmount ?? 0));
    setTargetDate(goal.targetDate ? goal.targetDate.slice(0, 7) : "");
    setNotes(goal.notes ?? "");
  }, [open, goal]);

  const submit = async () => {
    const current = Number.parseFloat(currentAmount);
    const target = Number.parseFloat(targetAmount);
    const { success } = editGoalInputSchema.safeParse({
      name,
      currentAmount: current,
      targetAmount: target,
      targetDate,
      notes,
    });
    if (!success) return;
    setSubmitting(true);
    try {
      await apiMutate(ROUTES.goals.update(goal.id), {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          currentAmount: current,
          targetAmount: target,
          targetDate: targetDate ? new Date(`${targetDate}-01`).toISOString() : null,
          notes: notes.trim() || null,
        }),
      }, { successMessage: "Goal updated" });
      onOpenChange(false);
      await refetch();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit goal</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <div className="pf-stack">
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input
              label="Funded so far (₹)"
              type="number"
              min={0}
              value={currentAmount}
              onChange={(e) => setCurrentAmount(e.target.value)}
            />
            <Input
              label="Target (₹)"
              type="number"
              min={0}
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
            />
            <Input
              label="Target month (optional)"
              type="month"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
            <Input
              label="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={submitting} onClick={() => void submit()}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
