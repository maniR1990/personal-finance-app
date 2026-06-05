"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type TransferPreset = "pay-cc" | "sinking-fund" | "custom";

type FundGoalMeta = { goalId: string; goalName: string } | null;

type DashboardUi = {
  openCreateGoal: () => void;
  openTransfer: (preset?: TransferPreset) => void;
  openTransferForGoal: (goalId: string, goalName: string) => void;
  openQuickAdd: (type?: "EXPENSE" | "INCOME") => void;
  goalOpen: boolean;
  setGoalOpen: (open: boolean) => void;
  transferOpen: boolean;
  setTransferOpen: (open: boolean) => void;
  transferPreset: TransferPreset;
  fundGoalMeta: FundGoalMeta;
  quickOpen: boolean;
  setQuickOpen: (open: boolean) => void;
  quickType: "EXPENSE" | "INCOME";
};

const DashboardUiContext = createContext<DashboardUi | null>(null);

export function DashboardUiProvider({ children }: { children: ReactNode }) {
  const [goalOpen, setGoalOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferPreset, setTransferPreset] = useState<TransferPreset>("custom");
  const [fundGoalMeta, setFundGoalMeta] = useState<FundGoalMeta>(null);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickType, setQuickType] = useState<"EXPENSE" | "INCOME">("EXPENSE");

  const openCreateGoal = useCallback(() => setGoalOpen(true), []);
  const openTransfer = useCallback((preset: TransferPreset = "custom") => {
    setFundGoalMeta(null);
    setTransferPreset(preset);
    setTransferOpen(true);
  }, []);
  const openTransferForGoal = useCallback((goalId: string, goalName: string) => {
    setFundGoalMeta({ goalId, goalName });
    setTransferPreset("sinking-fund");
    setTransferOpen(true);
  }, []);
  const openQuickAdd = useCallback((type: "EXPENSE" | "INCOME" = "EXPENSE") => {
    setQuickType(type);
    setQuickOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      openCreateGoal,
      openTransfer,
      openTransferForGoal,
      openQuickAdd,
      goalOpen,
      setGoalOpen,
      transferOpen,
      setTransferOpen,
      transferPreset,
      fundGoalMeta,
      quickOpen,
      setQuickOpen,
      quickType,
    }),
    [
      openCreateGoal,
      openTransfer,
      openTransferForGoal,
      openQuickAdd,
      goalOpen,
      transferOpen,
      transferPreset,
      fundGoalMeta,
      quickOpen,
      quickType,
    ],
  );

  return (
    <DashboardUiContext.Provider value={value}>{children}</DashboardUiContext.Provider>
  );
}

export function useDashboardUi(): DashboardUi {
  const ctx = useContext(DashboardUiContext);
  if (ctx == null) {
    throw new Error("useDashboardUi must be used within DashboardUiProvider");
  }
  return ctx;
}
