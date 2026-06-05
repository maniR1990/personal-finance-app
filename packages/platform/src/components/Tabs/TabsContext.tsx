"use client";

import { createContext, useContext } from "react";
import type { TabsContextValue } from "./TabsContext.types";

export const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabs(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (ctx == null) {
    throw new Error("Tabs subcomponents must be used within <Tabs>");
  }
  return ctx;
}
