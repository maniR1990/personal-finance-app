"use client";

import { apiMutate } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import { usePlanBootContext } from "../providers/PlanBootProvider";

export function useGoalTracker() {
  const { refetch } = usePlanBootContext();

  const track = async (itemId: string, goalName?: string) => {
    await apiMutate(
      ROUTES.goalDetails.patch(itemId),
      { method: "PATCH", body: JSON.stringify({ isTracked: true }) },
      { successMessage: goalName ? `"${goalName}" added to Goal Tracker` : "Added to Goal Tracker" },
    );
    await refetch();
  };

  const untrack = async (itemId: string, goalName?: string) => {
    await apiMutate(
      ROUTES.goalDetails.patch(itemId),
      { method: "PATCH", body: JSON.stringify({ isTracked: false }) },
      { successMessage: goalName ? `"${goalName}" removed from Goal Tracker` : "Removed from Goal Tracker" },
    );
    await refetch();
  };

  return { track, untrack };
}
