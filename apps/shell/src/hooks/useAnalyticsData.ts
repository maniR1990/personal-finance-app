"use client";

import { useMemo } from "react";
import {
  buildDonutSlices,
  buildIncomeExpenseTrendRows,
  buildIncomeOutflows,
  buildLifestylePointsFromBoot,
  buildLifestylePointsFromHistory,
  buildVarianceRows,
} from "../lib/analytics-aggregates";
import { usePlanBootContext } from "../providers/PlanBootProvider";
import { usePlanHistory } from "./usePlanHistory";

export function useAnalyticsData() {
  const { data, loading: bootLoading } = usePlanBootContext();
  const { summaries, loading: historyLoading } = usePlanHistory(12);

  return useMemo(() => {
    const lifestyleTrend =
      summaries.length > 0
        ? buildLifestylePointsFromHistory(summaries)
        : data
          ? buildLifestylePointsFromBoot(data)
          : [];

    const incomeExpenseTrend =
      summaries.length > 0 ? buildIncomeExpenseTrendRows(summaries) : [];

    return {
      loading: bootLoading || historyLoading,
      data,
      summaries,
      donut: data ? buildDonutSlices(data) : [],
      variance: data ? buildVarianceRows(data) : [],
      lifestyleTrend,
      incomeExpenseTrend,
      river: data ? buildIncomeOutflows(data) : null,
    };
  }, [bootLoading, data, historyLoading, summaries]);
}
