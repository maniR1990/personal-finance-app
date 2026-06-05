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
import { apiMutate } from "../../lib/api-client";
import { ROUTES } from "../../lib/api-routes";
import { usePlanBootContext } from "../../providers/PlanBootProvider";

type CompleteGoalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemId: string;
  goalName: string;
};

export function CompleteGoalDialog({
  open,
  onOpenChange,
  itemId,
  goalName,
}: CompleteGoalDialogProps) {
  const { refetch } = usePlanBootContext();
  const [actual, setActual] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    const spent = Number.parseFloat(actual);
    if (Number.isNaN(spent)) return;
    setSubmitting(true);
    try {
      await apiMutate(ROUTES.goals.complete(itemId), {
        method: "PATCH",
        body: JSON.stringify({ actual_amount_spent: spent }),
      }, { successMessage: "Goal completed" });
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
          <DialogTitle>Complete {goalName}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <Input
            label="Actual amount spent (₹)"
            type="number"
            value={actual}
            onChange={(e) => setActual(e.target.value)}
          />
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" disabled={submitting} onClick={() => void submit()}>
            Complete purchase
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
