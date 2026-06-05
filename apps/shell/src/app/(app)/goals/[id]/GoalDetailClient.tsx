"use client";

import { useGoalItems } from "../../../../hooks/useGoalItems";
import {
  GoalDetailHeader,
  GoalMetricsStrip,
  GoalProgressBar,
  GoalSpendingPanel,
  GoalActionPlanner,
  GoalContactsPanel,
  GoalExperiencePanel,
} from "../../../../components/goal-detail";
import { useGoalDetail } from "../../../../components/goal-detail/hooks/useGoalDetail";
import { usePlanBootContext } from "../../../../providers/PlanBootProvider";
import { apiMutate } from "../../../../lib/api-client";
import { ROUTES } from "../../../../lib/api-routes";

interface Props {
  itemId: string;
}

export function GoalDetailClient({ itemId }: Props) {
  const allGoals = useGoalItems();
  const goal = allGoals.find((g) => g.id === itemId);
  const { detail, loading, save } = useGoalDetail(itemId);
  const { refetch } = usePlanBootContext();

  const saveTargetDate = async (date: string | null) => {
    await apiMutate(ROUTES.goals.update(itemId), {
      method: "PATCH",
      body: JSON.stringify({ targetDate: date }),
    });
    await refetch();
  };

  if (!goal) {
    return (
      <div className="pf-bento-canvas">
        <p className="pf-caption">{loading ? "Loading…" : "Goal not found."}</p>
      </div>
    );
  }

  return (
    <div className="pf-bento-canvas">
      <GoalDetailHeader
        goal={goal}
        detail={detail}
        onSaveDescription={(desc) => save({ description: desc })}
      />
      <GoalMetricsStrip goal={goal} detail={detail} onSaveTargetDate={saveTargetDate} />
      <GoalProgressBar goal={goal} />
      <div className="pf-goal-detail-grid">
        <div className="pf-goal-detail-left">
          <GoalSpendingPanel
            lineItems={detail.lineItems}
            onSave={(items) => save({ lineItems: items })}
          />
          <GoalActionPlanner
            tasks={detail.tasks}
            onSave={(tasks) => save({ tasks })}
          />
        </div>
        <div className="pf-goal-detail-right">
          <GoalContactsPanel
            contacts={detail.contacts}
            keyInfo={detail.keyInfo}
            onSave={(contacts, keyInfo) => save({ contacts, keyInfo })}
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
