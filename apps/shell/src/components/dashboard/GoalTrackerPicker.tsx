"use client";

import { useMemo, useState } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@personalfinance/platform";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { goalEmoji } from "../../lib/goal-config";
import { useGoalTracker } from "../../hooks/useGoalTracker";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function GoalTrackerPicker({ open, onOpenChange }: Props) {
  const { data } = usePlanBootContext();
  const { track } = useGoalTracker();
  const [tracking, setTracking] = useState<string | null>(null);

  const untracked = useMemo(() => {
    if (!data) return [];
    const tracked = new Set(data.trackedGoalItemIds);
    return data.plan.categories
      .filter((c) => c.type === "SINKING_FUND" || c.type === "INVESTMENT")
      .flatMap((c) =>
        c.items
          .filter((i) => !tracked.has(i.id) && (i.status === "DRAFT" || i.status === "ACTIVE"))
          .map((item) => ({
            ...item,
            categoryName: c.name,
            categoryType: c.type as "SINKING_FUND" | "INVESTMENT",
          })),
      );
  }, [data]);

  const handleTrack = async (itemId: string, name: string) => {
    setTracking(itemId);
    try {
      await track(itemId, name);
    } finally {
      setTracking(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Track as Goal</DialogTitle>
        </DialogHeader>
        <DialogBody>
          {untracked.length === 0 ? (
            <p className="pf-caption pf-tracker-picker__empty">
              All your sinking fund and investment items are already tracked.
            </p>
          ) : (
            <div className="pf-tracker-picker">
              {untracked.map((item) => (
                <div key={item.id} className="pf-tracker-picker__row">
                  <span className="pf-tracker-picker__emoji" role="img" aria-hidden="true">
                    {goalEmoji(item.name)}
                  </span>
                  <div className="pf-tracker-picker__info">
                    <span className="pf-tracker-picker__name">{item.name}</span>
                    <span className="pf-tracker-picker__meta">
                      {item.categoryName}
                      {" · "}
                      {item.categoryType === "INVESTMENT" ? "Investment" : "Sinking Fund"}
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="small"
                    variant="outlined"
                    disabled={tracking === item.id}
                    onClick={() => void handleTrack(item.id, item.name)}
                  >
                    {tracking === item.id ? "Adding…" : "Track →"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
