"use client";

import { GoalFundingDndProvider } from "../../../components/dashboard/GoalFundingDnd";
import { GoalsSection } from "../../../components/dashboard/GoalsSection";
import { useDashboardUi } from "../../../providers/DashboardUiProvider";

export function GoalsPageClient() {
  const { openCreateGoal, openTransferForGoal } = useDashboardUi();
  return (
    <GoalFundingDndProvider>
      <div className="pf-bento-canvas">
        <GoalsSection
          onCreateGoal={openCreateGoal}
          onFundGoal={(goalId, goalName) => openTransferForGoal(goalId, goalName)}
        />
      </div>
    </GoalFundingDndProvider>
  );
}
