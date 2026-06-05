"use client";

import useSWR from "swr";
import { apiFetch, apiMutate } from "../../../lib/api-client";
import { ROUTES } from "../../../lib/api-routes";
import type { GoalDetail } from "../types";

const emptyDetail = (itemId: string): GoalDetail => ({
  itemId,
  description: null,
  lineItems: [],
  tasks: [],
  contacts: [],
  keyInfo: [],
  experience: [],
});

export function useGoalDetail(itemId: string) {
  const { data, mutate, isLoading } = useSWR(
    `goal-detail:${itemId}`,
    () => apiFetch<GoalDetail>(ROUTES.goalDetails.get(itemId)),
    { revalidateOnFocus: false },
  );

  const save = async (patch: Partial<GoalDetail>) => {
    await apiMutate<GoalDetail>(
      ROUTES.goalDetails.patch(itemId),
      { method: "PATCH", body: JSON.stringify(patch) },
      { successMessage: undefined },
    );
    await mutate();
  };

  return {
    detail: data ?? emptyDetail(itemId),
    loading: isLoading,
    save,
  };
}
