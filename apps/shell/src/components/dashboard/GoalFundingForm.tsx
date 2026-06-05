"use client";

import { useRef, useState } from "react";
import { Button, Icon } from "@personalfinance/platform";
import { formatInr } from "../../lib/metrics";
import { accountByType } from "../../lib/transaction-rows";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { useTransactionMutations } from "../../hooks/useTransactionMutations";

type GoalFundingFormProps = {
  goalId: string;
  goalName: string;
  monthlyRequired: number | null;
  onFund: () => void;
};

export function GoalFundingForm({
  goalId: _goalId,
  goalName,
  monthlyRequired,
  onFund,
}: GoalFundingFormProps) {
  const [fundOpen, setFundOpen] = useState(false);
  const [fundAmount, setFundAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data } = usePlanBootContext();
  const { transfer } = useTransactionMutations();

  const toggleFund = () => {
    const next = !fundOpen;
    setFundOpen(next);
    if (next) setTimeout(() => inputRef.current?.focus(), 60);
  };

  const handleAdd = async () => {
    const parsed = Number.parseFloat(fundAmount);
    if (Number.isNaN(parsed) || parsed <= 0) return;

    if (data) {
      const bank =
        accountByType(data.accounts, "SAVINGS")[0] ??
        accountByType(data.accounts, "CASH")[0];
      const dest = accountByType(data.accounts, "SAVINGS").find((a) => a.id !== bank?.id);
      if (bank && dest) {
        setSubmitting(true);
        try {
          await transfer({
            source_id: bank.id,
            destination_id: dest.id,
            amount: parsed,
            description: `Fund goal: ${goalName}`,
          });
          setFundAmount("");
          setFundOpen(false);
          return;
        } finally {
          setSubmitting(false);
        }
      }
    }
    onFund();
  };

  return (
    <div className="pf-goal-card__fund-area">
      <button
        type="button"
        className={`pf-goal-fund-btn${fundOpen ? " pf-goal-fund-btn--open" : ""}`}
        onClick={toggleFund}
      >
        <Icon name="target" size="sm" weight="duotone" />
        Fund
        <span className={`pf-goal-fund-btn__caret${fundOpen ? " pf-goal-fund-btn__caret--up" : ""}`}>
          <Icon name="caretDown" size="xs" />
        </span>
      </button>

      <div className={`pf-goal-fund-form${fundOpen ? " pf-goal-fund-form--open" : ""}`}>
        {monthlyRequired !== null && (
          <button
            type="button"
            className="pf-goal-fund-chip"
            onClick={() => setFundAmount(String(monthlyRequired))}
          >
            +{formatInr(monthlyRequired)} monthly
          </button>
        )}
        <div className="pf-goal-fund-row">
          <input
            ref={inputRef}
            type="number"
            min={1}
            step={100}
            className="pf-goal-fund-input"
            placeholder="₹ Amount"
            value={fundAmount}
            onChange={(e) => setFundAmount(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void handleAdd();
              if (e.key === "Escape") setFundOpen(false);
            }}
          />
          <Button
            type="button"
            size="small"
            disabled={submitting || !fundAmount}
            onClick={() => void handleAdd()}
          >
            {submitting ? "…" : "Add"}
          </Button>
        </div>
      </div>
    </div>
  );
}
