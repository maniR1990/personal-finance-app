"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import type { PlanMonthSummary } from "../lib/plan-history-types";
import { useMonth } from "../providers/MonthProvider";

const DEFAULT_MONTHS = 12;

export function usePlanHistory(months = DEFAULT_MONTHS) {
  const { planMonthYear } = useMonth();
  const [summaries, setSummaries] = useState<PlanMonthSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        months: String(months),
        through: planMonthYear,
      });
      const data = await apiFetch<PlanMonthSummary[]>(
        ROUTES.plans.history(params),
      );
      setSummaries(data);
    } catch {
      setSummaries([]);
    } finally {
      setLoading(false);
    }
  }, [months, planMonthYear]);

  useEffect(() => {
    void load();
  }, [load]);

  return { summaries, loading, refetch: load };
}
