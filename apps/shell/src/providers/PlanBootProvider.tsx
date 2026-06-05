"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePlanBoot, type PlanBootState } from "../hooks/usePlanBoot";
import { useMonth } from "./MonthProvider";

const PlanBootContext = createContext<PlanBootState | null>(null);

export function PlanBootProvider({ children }: { children: ReactNode }) {
  const { planMonthYear } = useMonth();
  const boot = usePlanBoot(planMonthYear);
  return (
    <PlanBootContext.Provider value={boot}>{children}</PlanBootContext.Provider>
  );
}

export function usePlanBootContext(): PlanBootState {
  const ctx = useContext(PlanBootContext);
  if (ctx == null) {
    throw new Error("usePlanBootContext must be used within PlanBootProvider");
  }
  return ctx;
}
