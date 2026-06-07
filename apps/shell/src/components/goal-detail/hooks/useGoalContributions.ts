"use client";

import useSWR, { useSWRConfig } from "swr";
import { toast } from "@personalfinance/platform";
import { apiFetch, ApiError } from "../../../lib/api-client";
import { ROUTES } from "../../../lib/api-routes";
import { COPY } from "../constants/copy";
import type { GoalContribution } from "../types";

interface AddInput {
  month: string;   // "YYYY-MM"
  amount: number;  // paise
  note?: string | null;
}

interface UpdateInput {
  amount?: number;  // paise
  status?: "ACTIVE" | "SKIPPED" | "CANCELLED";
  note?: string | null;
}

export function useGoalContributions(itemId: string) {
  const { mutate: globalMutate } = useSWRConfig();
  const swrKey = `goal-contributions:${itemId}`;
  const detailKey = `goal-detail:${itemId}`;

  const { data, mutate, isLoading } = useSWR<GoalContribution[]>(
    swrKey,
    () => apiFetch<GoalContribution[]>(ROUTES.goalContributions.list(itemId)),
    { revalidateOnFocus: false },
  );

  const add = async (input: AddInput): Promise<void> => {
    const optimistic: GoalContribution = {
      id: `opt-${Date.now()}`,
      itemId,
      month:        input.month,
      amount:       input.amount,
      seededAmount: 0,
      type:         "MANUAL",
      status:       "ACTIVE",
      isEdited:     false,
      editedAt:     null,
      note:         input.note ?? null,
      createdAt:    new Date().toISOString(),
      updatedAt:    new Date().toISOString(),
    };

    try {
      await mutate(
        async (current = []) => {
          const created = await apiFetch<GoalContribution>(
            ROUTES.goalContributions.create(itemId),
            { method: "POST", body: JSON.stringify(input) },
          );
          return [...current.filter((c) => c.type !== "OPENING_BALANCE"), created, ...current.filter((c) => c.type === "OPENING_BALANCE")];
        },
        {
          optimisticData: (current = []) => [
            ...current.filter((c) => c.type !== "OPENING_BALANCE"),
            optimistic,
            ...current.filter((c) => c.type === "OPENING_BALANCE"),
          ],
          rollbackOnError: true,
          revalidate: false,
        },
      );
      void globalMutate(detailKey);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : COPY.toasts.networkError;
      toast.error(msg);
    }
  };

  const update = async (
    id: string,
    patch: UpdateInput,
    updatedAt: string,
  ): Promise<void> => {
    try {
      await mutate(
        async (current = []) => {
          const updated = await apiFetch<GoalContribution>(
            ROUTES.goalContributions.update(id),
            { method: "PATCH", body: JSON.stringify({ ...patch, updatedAt }) },
          );
          return current.map((c) => (c.id === id ? updated : c));
        },
        {
          optimisticData: (current = []) =>
            current.map((c) =>
              c.id === id ? { ...c, ...patch, isEdited: c.type === "SEEDED" || c.isEdited } : c,
            ),
          rollbackOnError: true,
          revalidate: false,
        },
      );
      void globalMutate(detailKey);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : COPY.toasts.networkError;
      toast.error(msg);
      throw err;
    }
  };

  return {
    contributions: data ?? [],
    loading: isLoading,
    add,
    update,
    mutate,
  };
}
