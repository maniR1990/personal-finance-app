"use client";

import {
  CommandPalette,
  type CommandPaletteGroup,
} from "@personalfinance/platform";
import { addMonths, startOfMonth } from "date-fns";
import { toPlanMonthYear } from "@personalfinance/platform";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useMonth } from "../providers/MonthProvider";
import { usePlanBootContext } from "../providers/PlanBootProvider";

type AppCommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNewTransaction: () => void;
  onNewIncome: () => void;
  onTransfer: () => void;
  onPayCc: () => void;
  onNewGoal: () => void;
  onReviewAudit?: () => void;
};

export function AppCommandPalette({
  open,
  onOpenChange,
  onNewTransaction,
  onNewIncome,
  onTransfer,
  onPayCc,
  onNewGoal,
  onReviewAudit,
}: AppCommandPaletteProps) {
  const router = useRouter();
  const { month, setMonth } = useMonth();
  const { data } = usePlanBootContext();
  const needsAudit = data?.plan.isAudited === false;

  const groups: CommandPaletteGroup[] = useMemo(() => {
    const closeAnd = (fn: () => void) => () => {
      onOpenChange(false);
      fn();
    };

    const monthItems = [-1, 0, 1].map((offset) => {
      const d = startOfMonth(addMonths(month, offset));
      const label = toPlanMonthYear(d);
      return {
        id: `month-${label}`,
        label,
        keywords: "month switch",
        onSelect: closeAnd(() => setMonth(d)),
      };
    });

    return [
      {
        heading: "Navigate",
        items: [
          {
            id: "dashboard",
            label: "Dashboard",
            keywords: "home",
            onSelect: closeAnd(() => router.push("/dashboard")),
          },
          {
            id: "analytics",
            label: "Analytics",
            keywords: "charts",
            onSelect: closeAnd(() => router.push("/analytics")),
          },
          {
            id: "settings",
            label: "Settings",
            keywords: "accounts",
            onSelect: closeAnd(() => router.push("/settings")),
          },
        ],
      },
      {
        heading: "Actions",
        items: [
          {
            id: "expense",
            label: "New expense",
            onSelect: closeAnd(onNewTransaction),
          },
          {
            id: "income",
            label: "Log income",
            onSelect: closeAnd(onNewIncome),
          },
          {
            id: "transfer",
            label: "Transfer money",
            onSelect: closeAnd(onTransfer),
          },
          {
            id: "pay-cc",
            label: "Pay credit card bill",
            onSelect: closeAnd(onPayCc),
          },
          {
            id: "goal",
            label: "New goal",
            onSelect: closeAnd(onNewGoal),
          },
          ...(needsAudit && onReviewAudit
            ? [
                {
                  id: "audit",
                  label: "Review monthly rollover",
                  keywords: "audit checklist",
                  onSelect: closeAnd(onReviewAudit),
                },
              ]
            : []),
        ],
      },
      {
        heading: "Switch month",
        items: monthItems,
      },
    ];
  }, [
    month,
    onOpenChange,
    onNewGoal,
    onReviewAudit,
    needsAudit,
    onNewIncome,
    onNewTransaction,
    onPayCc,
    onTransfer,
    router,
    setMonth,
  ]);

  return <CommandPalette open={open} onOpenChange={onOpenChange} groups={groups} />;
}
