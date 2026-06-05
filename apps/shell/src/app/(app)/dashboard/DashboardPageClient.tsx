"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { DashboardBento } from "../../../components/dashboard/DashboardBento";
import { GoalFundingDndProvider } from "../../../components/dashboard/GoalFundingDnd";
import { useCrossFilter } from "../../../providers/CrossFilterProvider";

export function DashboardPageClient() {
  const searchParams = useSearchParams();
  const { setCategoryId } = useCrossFilter();

  useEffect(() => {
    const category = searchParams.get("category");
    if (category) setCategoryId(category);
  }, [searchParams, setCategoryId]);

  return (
    <GoalFundingDndProvider>
      <DashboardBento />
    </GoalFundingDndProvider>
  );
}
