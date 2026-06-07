"use client";

import { useState } from "react";
import { COPY } from "./constants/copy";
import { ContributionLedgerPanel } from "./contribution-ledger";
import { GoalSpendingPanel } from "./GoalSpendingPanel";
import type { GoalContribution, GoalDetail, GoalLineItem } from "./types";
import type { GoalItem } from "../../hooks/useGoalItems";

type Tab = "contributions" | "expenses";

interface Props {
  goal: GoalItem;
  detail: GoalDetail;
  contributions: GoalContribution[];
  contributionsLoading: boolean;
  onAdd: (input: { month: string; amount: number; note?: string | null }) => Promise<void>;
  onUpdate: (
    id: string,
    patch: { amount?: number; status?: "ACTIVE" | "SKIPPED" | "CANCELLED"; note?: string | null },
    updatedAt: string,
  ) => Promise<void>;
  onOpeningBalanceConfirmed: () => Promise<void>;
  onLineItemsSave: (items: GoalLineItem[]) => void;
  onCancelExpense: (lineItemId: string) => Promise<void>;
}

export function TabbedLedgerPanel({
  goal,
  detail,
  contributions,
  contributionsLoading,
  onAdd,
  onUpdate,
  onOpeningBalanceConfirmed,
  onLineItemsSave,
  onCancelExpense,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("contributions");
  const isInvestment = goal.categoryType === "INVESTMENT";

  return (
    <div className="pf-goal-panel pf-goal-tabbed-panel">
      {/* Tab bar */}
      <div className="pf-goal-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "contributions"}
          className={`pf-goal-tab${activeTab === "contributions" ? " pf-goal-tab--active" : ""}`}
          onClick={() => setActiveTab("contributions")}
        >
          {COPY.tabs.contributions}
        </button>

        {!isInvestment && (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "expenses"}
            className={`pf-goal-tab${activeTab === "expenses" ? " pf-goal-tab--active" : ""}`}
            onClick={() => setActiveTab("expenses")}
          >
            {COPY.tabs.expenses}
          </button>
        )}
      </div>

      {/* Tab panels */}
      {activeTab === "contributions" && (
        <ContributionLedgerPanel
          goal={goal}
          detail={detail}
          contributions={contributions}
          loading={contributionsLoading}
          onAdd={onAdd}
          onUpdate={onUpdate}
          onOpeningBalanceConfirmed={onOpeningBalanceConfirmed}
        />
      )}

      {activeTab === "expenses" && !isInvestment && (
        <GoalSpendingPanel
          lineItems={detail.lineItems}
          onSave={onLineItemsSave}
          onCancelExpense={onCancelExpense}
        />
      )}
    </div>
  );
}
