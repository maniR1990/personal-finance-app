"use client";

import useSWR from "swr";
import { apiFetch } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import type { SalarySuggestion } from "../lib/dashboard-types";

const fetcher = () => apiFetch<SalarySuggestion>(ROUTES.accounts.salarySuggestion);

/**
 * Fetches the most recent INCOME credit to the designated salary account.
 * Returns null when no salary account is configured or no matching transaction exists.
 */
export function useSalarySuggestion() {
  const { data, isLoading, mutate } = useSWR<SalarySuggestion>(
    ROUTES.accounts.salarySuggestion,
    fetcher,
    { revalidateOnFocus: false },
  );

  return {
    suggestion: data ?? null,
    loading: isLoading,
    refresh: mutate,
  };
}
