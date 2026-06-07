"use client";

import { useState } from "react";
import { useGoalItems } from "../../../../hooks/useGoalItems";
import {
  GoalDetailHeader,
  GoalMetricsStrip,
  GoalProgressBar,
  GoalActionPlanner,
  GoalContactsPanel,
  GoalExperiencePanel,
  TabbedLedgerPanel,
  GoalInfoCard,
} from "../../../../components/goal-detail";
import { useGoalDetail } from "../../../../components/goal-detail/hooks/useGoalDetail";
import { useGoalContributions } from "../../../../components/goal-detail/hooks/useGoalContributions";
import { COPY } from "../../../../components/goal-detail/constants/copy";
import { usePlanBootContext } from "../../../../providers/PlanBootProvider";
import { apiMutate } from "../../../../lib/api-client";
import { ROUTES } from "../../../../lib/api-routes";

interface Props {
  itemId: string;
}

export function GoalDetailClient({ itemId }: Props) {
  const allGoals = useGoalItems();
  const goal = allGoals.find((g) => g.id === itemId);

  // targetAmount from the plan (rupees) → paise for the API query
  const targetAmountPaise =
    goal?.targetAmount != null ? Math.round(goal.targetAmount * 100) : undefined;

  const { detail, loading, save, mutate: mutateDetail } = useGoalDetail(itemId, targetAmountPaise);
  const {
    contributions,
    loading: contributionsLoading,
    add,
    update,
    mutate: mutateContributions,
  } = useGoalContributions(itemId);
  const { refetch } = usePlanBootContext();

  // Funded banner: show once per session; user can dismiss
  const [fundedBannerDismissed, setFundedBannerDismissed] = useState(false);

  const liveBalance = detail.liveBalance;
  const showFundedBanner = liveBalance?.isFunded && !fundedBannerDismissed;
  const showOverdrawnBanner = liveBalance?.isOverdrawn ?? false;

  const saveTargetDate = async (date: string | null) => {
    await apiMutate(ROUTES.goals.update(itemId), {
      method: "PATCH",
      body: JSON.stringify({ targetDate: date }),
    });
    await refetch();
  };

  const onOpeningBalanceConfirmed = async () => {
    await mutateDetail();
    await mutateContributions();
  };

  const handleCancelExpense = async (lineItemId: string) => {
    await apiMutate(
      ROUTES.goalDetails.cancelExpense(itemId, lineItemId),
      { method: "PATCH" },
      { successMessage: undefined },
    );
    // Refresh both detail (liveBalance, lineItem status) and contributions (refund record)
    await Promise.all([mutateDetail(), mutateContributions()]);
  };

  if (!goal) {
    return (
      <div className="pf-bento-canvas">
        <p className="pf-caption">{loading ? "Loading…" : "Goal not found."}</p>
      </div>
    );
  }

  const fundedDate = detail.fundedAt
    ? new Date(detail.fundedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <div className="pf-bento-canvas">
      <GoalDetailHeader
        goal={goal}
        detail={detail}
        onSaveDescription={(desc) => save({ description: desc })}
      />

      {showFundedBanner && (
        <div className="pf-goal-status-banner pf-goal-status-banner--funded" role="status">
          <div className="pf-goal-status-banner__content">
            <strong className="pf-goal-status-banner__title">{COPY.statusBanner.fundedTitle}</strong>
            <span className="pf-goal-status-banner__body">
              {COPY.statusBanner.fundedBody(fundedDate ?? "today")}
            </span>
          </div>
          <button
            type="button"
            className="pf-goal-status-banner__dismiss"
            onClick={() => setFundedBannerDismissed(true)}
          >
            {COPY.statusBanner.fundedDismiss}
          </button>
        </div>
      )}

      {showOverdrawnBanner && (
        <div className="pf-goal-status-banner pf-goal-status-banner--overdrawn" role="alert">
          <div className="pf-goal-status-banner__content">
            <strong className="pf-goal-status-banner__title">{COPY.statusBanner.overdrawnTitle}</strong>
            <span className="pf-goal-status-banner__body">{COPY.statusBanner.overdrawnBody}</span>
          </div>
        </div>
      )}

      <GoalMetricsStrip goal={goal} detail={detail} />
      <GoalProgressBar goal={goal} />
      <div className="pf-goal-detail-grid">
        <div className="pf-goal-detail-left">
          <TabbedLedgerPanel
            goal={goal}
            detail={detail}
            contributions={contributions}
            contributionsLoading={contributionsLoading}
            onAdd={add}
            onUpdate={update}
            onOpeningBalanceConfirmed={onOpeningBalanceConfirmed}
            onLineItemsSave={(items) => save({ lineItems: items })}
            onCancelExpense={handleCancelExpense}
          />
          <GoalActionPlanner
            tasks={detail.tasks}
            onSave={(tasks) => save({ tasks })}
          />
        </div>
        <div className="pf-goal-detail-right">
          <GoalInfoCard
            goal={goal}
            liveBalance={detail.liveBalance}
            onSaveTargetDate={saveTargetDate}
          />
          <GoalContactsPanel
            contacts={detail.contacts}
            keyInfo={detail.keyInfo}
            description={detail.description}
            onSave={(contacts, keyInfo) => save({ contacts, keyInfo })}
            onSaveDescription={(desc) => save({ description: desc })}
          />
          <GoalExperiencePanel
            experience={detail.experience}
            onSave={(experience) => save({ experience })}
          />
        </div>
      </div>
    </div>
  );
}
