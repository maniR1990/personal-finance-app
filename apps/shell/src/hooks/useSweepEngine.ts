"use client";

import { useState } from "react";
import type { SurplusSweepResult, SweepUndoResult } from "@personalfinance/core";
import { toast } from "@personalfinance/platform";
import { apiFetch } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import { formatInr } from "../lib/metrics";
import { usePlanBootContext } from "../providers/PlanBootProvider";
import { useMonth } from "../providers/MonthProvider";

export function useSweepEngine() {
  const { planMonthYear } = useMonth();
  const { data: bootData, refetch: refetchPlan } = usePlanBootContext();
  const [sweeping, setSweeping] = useState(false);
  const [sweepResult, setSweepResult] = useState<SurplusSweepResult | null>(null);
  const [undoing, setUndoing] = useState(false);

  const latestUndoableEntry =
    bootData?.plan.sweepLogs
      .filter((e) => !e.undoneAt)
      .sort((a, b) => new Date(b.sweptAt).getTime() - new Date(a.sweptAt).getTime())[0] ?? null;

  const hasUndoableSnapshot =
    latestUndoableEntry !== null || (sweepResult !== null && sweepResult.totalSwept > 0);

  const runSweep = async () => {
    if (
      !window.confirm(
        `Run Month-End Sweep for ${planMonthYear}?\n\nUnspent surplus from EXPENSE items will be transferred to your Emergency Fund or Surplus goal.`,
      )
    )
      return;
    setSweeping(true);
    setSweepResult(null);
    try {
      const result = await apiFetch<SurplusSweepResult>(ROUTES.engine.sweep, {
        method: "POST",
        body: JSON.stringify({ month: planMonthYear }),
        headers: { "Content-Type": "application/json" },
      });
      setSweepResult(result);
      await refetchPlan();
      if (result.totalSwept > 0) {
        toast.success(
          `${formatInr(result.totalSwept)} swept to ${result.destinationName ?? "carry-forward pool"}`,
        );
      } else {
        toast.success("Sweep complete — no surplus found");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sweep failed");
    } finally {
      setSweeping(false);
    }
  };

  const undoSweep = async () => {
    const entry = latestUndoableEntry;
    if (!entry) return;
    if (
      !window.confirm(
        `Undo the sweep for ${planMonthYear}?\n\nThe transferred surplus will be removed from the destination and the original balances restored.`,
      )
    )
      return;
    setUndoing(true);
    try {
      const result = await apiFetch<SweepUndoResult>(ROUTES.engine.sweepUndo, {
        method: "POST",
        body: JSON.stringify({ month: planMonthYear, sweepLogId: entry.id }),
        headers: { "Content-Type": "application/json" },
      });
      setSweepResult(null);
      await refetchPlan();
      toast.success(
        `Sweep reversed — ${formatInr(result.undoneAmount)} removed from ${result.destinationName ?? "carry-forward pool"}`,
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Undo failed");
    } finally {
      setUndoing(false);
    }
  };

  return { sweeping, undoing, sweepResult, hasUndoableSnapshot, runSweep, undoSweep };
}
