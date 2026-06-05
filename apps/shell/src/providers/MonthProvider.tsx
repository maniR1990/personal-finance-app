"use client";

import { toPlanMonthYear } from "@personalfinance/platform";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { startOfMonth } from "date-fns";
import { STORAGE_KEYS } from "../lib/storage-keys";

type MonthContextValue = {
  month: Date;
  planMonthYear: string;
  setMonth: (date: Date) => void;
};

const MonthContext = createContext<MonthContextValue | null>(null);

export function MonthProvider({ children }: { children: ReactNode }) {
  // Always init with current month so SSR and first client render match.
  // After hydration, restore from localStorage if the user had a different month selected.
  const [month, setMonthState] = useState<Date>(() => startOfMonth(new Date()));

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEYS.selectedMonth);
    if (!raw) return;
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      setMonthState(startOfMonth(parsed));
    }
  }, []);

  const setMonth = useCallback((date: Date) => {
    const next = startOfMonth(date);
    setMonthState(next);
    localStorage.setItem(STORAGE_KEYS.selectedMonth, next.toISOString());
  }, []);

  const value = useMemo(
    () => ({
      month,
      planMonthYear: toPlanMonthYear(month),
      setMonth,
    }),
    [month, setMonth],
  );

  return <MonthContext.Provider value={value}>{children}</MonthContext.Provider>;
}

export function useMonth(): MonthContextValue {
  const ctx = useContext(MonthContext);
  if (ctx == null) {
    throw new Error("useMonth must be used within MonthProvider");
  }
  return ctx;
}
