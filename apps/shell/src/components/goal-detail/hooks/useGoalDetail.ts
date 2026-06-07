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
  openingBalance: 0,
  openingBalanceSetAt: null,
  fundedAt: null,
  liveBalance: null,
});

export function useGoalDetail(itemId: string, targetAmountPaise?: number) {
  const swrKey = targetAmountPaise != null
    ? `goal-detail:${itemId}:${targetAmountPaise}`
    : `goal-detail:${itemId}`;

  const url = targetAmountPaise != null
    ? `${ROUTES.goalDetails.get(itemId)}?targetAmount=${targetAmountPaise}`
    : ROUTES.goalDetails.get(itemId);

  const { data, mutate, isLoading } = useSWR(
    swrKey,
    () => apiFetch<GoalDetail>(url),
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
    mutate,
  };
}
