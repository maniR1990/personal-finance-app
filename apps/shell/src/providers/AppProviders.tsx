"use client";

import type { ReactNode } from "react";
import { MonthProvider } from "./MonthProvider";
import { PlanBootProvider } from "./PlanBootProvider";
import { CommandRegistryProvider } from "./CommandRegistryProvider";
import { CrossFilterProvider } from "./CrossFilterProvider";
import { SettingsProvider } from "./SettingsProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <MonthProvider>
        <PlanBootProvider>
          <CrossFilterProvider>
            <CommandRegistryProvider>{children}</CommandRegistryProvider>
          </CrossFilterProvider>
        </PlanBootProvider>
      </MonthProvider>
    </SettingsProvider>
  );
}
