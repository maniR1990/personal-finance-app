"use client";

import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@personalfinance/platform";
import { useState } from "react";
import { apiMutate } from "../../lib/api-client";
import { ROUTES } from "../../lib/api-routes";
import { usePlanBootContext } from "../../providers/PlanBootProvider";

type AbandonGoalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemId: string;
  goalName: string;
};

export function AbandonGoalDialog({
  open,
  onOpenChange,
  itemId,
  goalName,
}: AbandonGoalDialogProps) {
  const { refetch } = usePlanBootContext();
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setSubmitting(true);
    try {
      await apiMutate(ROUTES.goals.abandon(itemId), {
        method: "PATCH",
      }, { successMessage: "Goal cancelled" });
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
          <DialogTitle>Cancel {goalName}?</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="pf-lead">Saved cash will return to your general pool.</p>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Keep goal
          </Button>
          <Button
            type="button"
            color="error"
            disabled={submitting}
            onClick={() => void submit()}
          >
            Cancel goal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
