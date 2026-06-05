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

type DeleteGoalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemId: string;
  goalName: string;
};

export function DeleteGoalDialog({
  open,
  onOpenChange,
  itemId,
  goalName,
}: DeleteGoalDialogProps) {
  const { refetch } = usePlanBootContext();
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setSubmitting(true);
    try {
      await apiMutate(ROUTES.goals.delete(itemId), {
        method: "DELETE",
      }, { successMessage: "Goal deleted" });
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
          <DialogTitle>Delete {goalName}?</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="pf-lead">
            This removes the goal from your plan. Goals with transactions must be cancelled
            instead.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Keep
          </Button>
          <Button
            type="button"
            color="error"
            disabled={submitting}
            onClick={() => void submit()}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
