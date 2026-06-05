"use client";

import {
  AmountInput,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  GoalDatePicker,
  Input,
} from "@personalfinance/platform";
import { useEffect, useMemo, useState } from "react";
import { apiMutate } from "../../lib/api-client";
import { ROUTES } from "../../lib/api-routes";
import { createGoalInputSchema } from "../../lib/goal-schema";
import { formatInr } from "../../lib/metrics";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { useMonth } from "../../providers/MonthProvider";

type CreateGoalDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function monthsFromNow(yyyyMm: string): number {
  const now = new Date();
  const [y, m] = yyyyMm.split("-").map(Number);
  return (y - now.getFullYear()) * 12 + ((m ?? 1) - 1 - now.getMonth());
}

export function CreateGoalDialog({ open, onOpenChange }: CreateGoalDialogProps) {
  const { planMonthYear } = useMonth();
  const { data, refetch } = usePlanBootContext();

  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const categoryTypes = useMemo(() => {
    if (!data) return [] as { id: string; label: string }[];
    const seen = new Set<string>();
    const result: { id: string; label: string }[] = [];
    for (const c of data.plan.categories) {
      if ((c.type === "SINKING_FUND" || c.type === "INVESTMENT") && !seen.has(c.type)) {
        seen.add(c.type);
        result.push({ id: c.id, label: c.type === "INVESTMENT" ? "Investment" : "Sinking Fund" });
      }
    }
    return result;
  }, [data]);

  useEffect(() => {
    if (categoryTypes.length === 1 && categoryTypes[0]) {
      setCategoryId(categoryTypes[0].id);
    }
  }, [categoryTypes]);

  useEffect(() => {
    if (!open) {
      setName("");
      setTargetAmount("");
      setTargetDate("");
      if (categoryTypes.length !== 1) setCategoryId("");
    }
  }, [open, categoryTypes.length]);

  const targetNum = Number.parseFloat(targetAmount);
  const months = targetDate ? monthsFromNow(targetDate) : 0;
  const monthlyRequired =
    targetDate && months > 0 && !Number.isNaN(targetNum) && targetNum > 0
      ? Math.ceil(targetNum / months)
      : null;

  const isValid = createGoalInputSchema.safeParse({
    categoryId,
    name,
    targetAmount: targetNum,
    targetDate,
  }).success;

  const submit = async () => {
    if (!isValid) return;
    setSubmitting(true);
    try {
      await apiMutate(
        ROUTES.plans.goals(planMonthYear),
        {
          method: "POST",
          body: JSON.stringify({
            categoryId,
            name: name.trim(),
            targetAmount: targetNum,
            targetDate: new Date(`${targetDate}-01`).toISOString(),
            plannedAmount: monthlyRequired ?? 0,
            frequency: "MONTHLY",
            isAuto: false,
          }),
        },
        { successMessage: "Goal created" },
      );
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
          <DialogTitle>New goal</DialogTitle>
        </DialogHeader>

        <DialogBody>
          {categoryTypes.length > 1 && (
            <div className="pf-goal-type-toggle">
              {categoryTypes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`pf-goal-type-btn${categoryId === t.id ? " pf-goal-type-btn--active" : ""}`}
                  onClick={() => setCategoryId(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          <div className="pf-goal-form-group">
            <Input
              label="Goal name"
              placeholder="e.g. New car, Family vacation"
              value={name}
              onChange={(e) => setName(e.target.value)}
              fullWidth
            />
          </div>

          <div className="pf-goal-form-divider" />

          <div className="pf-goal-form-group">
            <AmountInput
              label="Target amount"
              placeholder="0"
              min={1}
              step={1000}
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              fullWidth
            />

            <div className="pf-goal-form-field">
              <span className="pf-goal-form-field__label">Target timeline</span>
              <GoalDatePicker value={targetDate} onChange={setTargetDate} />
            </div>

            {monthlyRequired !== null && (
              <div className="pf-goal-pace-lock">
                <div className="pf-goal-pace-lock__inner">
                  <span className="pf-goal-pace-lock__label">Monthly commitment</span>
                  <span className="pf-goal-pace-lock__note">auto-calculated</span>
                </div>
                <span className="pf-goal-pace-lock__value">{formatInr(monthlyRequired)}</span>
              </div>
            )}
            {targetDate && months <= 0 && (
              <p className="pf-goal-calc-hint pf-goal-calc-hint--warning">
                Target month must be in the future
              </p>
            )}
          </div>
        </DialogBody>

        <DialogFooter className="pf-goal-dialog-footer">
          <Button type="button" variant="text" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <div className="pf-goal-dialog-footer__actions">
            <Button
              type="button"
              variant="outlined"
              color="secondary"
              disabled={!isValid || submitting}
              onClick={() => void submit()}
            >
              Save as draft
            </Button>
            <Button
              type="button"
              disabled={!isValid || submitting}
              onClick={() => void submit()}
            >
              {submitting ? "Creating…" : "Create goal"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
