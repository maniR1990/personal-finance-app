"use client";

import { useCallback } from "react";
import useSWR from "swr";
import { apiFetch, ApiError } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import type { PlanBootResponse } from "../lib/dashboard-types";

export type PlanBootState = {
  data: PlanBootResponse | null;
  loading: boolean;
  error: ApiError | Error | null;
  notFound: boolean;
  refetch: () => Promise<void>;
  setData: (updater: (prev: PlanBootResponse | null) => PlanBootResponse | null) => void;
};

export function usePlanBoot(planMonthYear: string): PlanBootState {
  const key = ROUTES.plans.boot(planMonthYear);

  const { data, error, isLoading, mutate } = useSWR<PlanBootResponse, Error>(
    key,
    (url: string) => apiFetch<PlanBootResponse>(url),
    { revalidateOnFocus: false },
  );

  const notFound = error instanceof ApiError && error.status === 404;

  const refetch = useCallback(async () => {
    await mutate();
  }, [mutate]);

  const setData = useCallback(
    (updater: (prev: PlanBootResponse | null) => PlanBootResponse | null) => {
      mutate((current) => updater(current ?? null) ?? undefined, { revalidate: false });
    },
    [mutate],
  );

  return {
    data: data ?? null,
    loading: isLoading,
    error: notFound ? null : (error ?? null),
    notFound,
    refetch,
    setData,
  };
}
