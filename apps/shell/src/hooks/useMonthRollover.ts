"use client";

import { toPlanMonthYear } from "@personalfinance/platform";
import { addMonths, startOfMonth } from "date-fns";
import { useEffect, useRef, useState } from "react";
import { apiMutate } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import type { PlanBootResponse } from "../lib/dashboard-types";
import { STORAGE_KEYS } from "../lib/storage-keys";
import { usePlanBootContext } from "../providers/PlanBootProvider";
import { useMonth } from "../providers/MonthProvider";

export function useMonthRollover() {
  const { month, planMonthYear, setMonth } = useMonth();
  const { notFound, refetch, data } = usePlanBootContext();
  const [rolling, setRolling] = useState(false);
  const [showAuditBanner, setShowAuditBanner] = useState(false);
  const attemptedRollover = useRef<string | null>(null);

  useEffect(() => {
    if (!notFound || rolling) return;
    if (attemptedRollover.current === planMonthYear) return;

    const run = async () => {
      attemptedRollover.current = planMonthYear;
      setRolling(true);
      const prev = startOfMonth(addMonths(month, -1));
      const previousMonth = toPlanMonthYear(prev);
      try {
        await apiMutate<PlanBootResponse>(ROUTES.engine.rollover, {
          method: "POST",
          body: JSON.stringify({
            previous_month: previousMonth,
            new_month: planMonthYear,
          }),
        });
        await refetch();
      } catch {
        // 409 = plan already exists; user may need seed
      } finally {
        setRolling(false);
      }
    };

    void run();
  }, [notFound, planMonthYear, month, rolling, refetch]);

  useEffect(() => {
    if (data?.plan.isAudited === false) {
      const dismissed = localStorage.getItem(`${STORAGE_KEYS.auditBannerDismissed}-${planMonthYear}`);
      setShowAuditBanner(dismissed !== "1");
    } else {
      setShowAuditBanner(false);
    }
  }, [data?.plan.isAudited, planMonthYear]);

  const dismissAuditBanner = () => {
    localStorage.setItem(`${STORAGE_KEYS.auditBannerDismissed}-${planMonthYear}`, "1");
    setShowAuditBanner(false);
  };

  return { rolling, showAuditBanner, dismissAuditBanner, setMonth };
}
