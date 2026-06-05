"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@personalfinance/platform";
import { usePlanBootContext } from "@/providers/PlanBootProvider";
import { apiMutate } from "@/lib/api-client";
import { ROUTES } from "@/lib/api-routes";
import { CATEGORY_CONFIG } from "./_lib/config";
import type { DefaultItem } from "./_lib/types";
import { useRoutingEditor } from "./_hooks/useRoutingEditor";
import { OverviewCard } from "./_components/OverviewCard";
import { StatsCard } from "./_components/StatsCard";
import { MergeBanner } from "./_components/MergeBanner";
import { ItemsTable } from "./_components/ItemsTable";

export function RoutingCategoryClient({ category }: { category: string }) {
  const { data, loading, refetch } = usePlanBootContext();
  const [merging, setMerging] = useState(false);

  const config = CATEGORY_CONFIG[category];

  if (!config) {
    return (
      <div className="pf-bento-canvas">
        <Link href="/dashboard" className="pf-routing-detail__back">
          <Icon name="arrowLeft" size="sm" />
          Back to Dashboard
        </Link>
        <p className="pf-caption" style={{ marginTop: "2rem" }}>
          Unknown category: {category}
        </p>
      </div>
    );
  }

  const planId = data?.plan.id ?? "";
  const totalIncome = data?.plan.totalIncome ?? 0;
  const transactions = data?.plan.transactions ?? [];
  const accounts = data?.accounts ?? [];
  const categoryDefaults = data?.categoryDefaults ?? {};

  const rows = useMemo(() => {
    if (loading || !data) return [];
    const cats = config.filter(data.plan.categories);
    const seenIds = new Set<string>();
    const seenNames = new Set<string>();
    return cats.flatMap((cat) =>
      cat.items
        .filter((item) => item.status === "ACTIVE")
        .filter((item) => {
          if (seenIds.has(item.id)) return false;
          seenIds.add(item.id);
          const nameKey = item.name.toLowerCase().trim();
          if (seenNames.has(nameKey)) return false;
          seenNames.add(nameKey);
          return true;
        })
        .map((item) => ({
          id: item.id,
          name: item.name,
          planned: item.plannedAmount,
          actual: transactions.filter((t) => t.budgetItemId === item.id).reduce((s, t) => s + t.amount, 0),
          expenseGroups: item.expenseGroups ?? [],
          billingSchedule: item.billingSchedule ?? null,
          fundedByAccountId: item.fundedByAccountId ?? null,
        })),
    );
  }, [data, loading, category, config, transactions]);

  const baseRows = useMemo((): DefaultItem[] | null => {
    if (loading || !data) return null;
    if (rows.length > 0) {
      return rows.map((r) => ({
        id: r.id,
        name: r.name,
        plannedAmount: r.planned,
        expenseGroups: r.expenseGroups,
        billingSchedule: r.billingSchedule,
        fundedByAccountId: r.fundedByAccountId,
      }));
    }
    return categoryDefaults[category]?.items ?? [];
  }, [loading, data, rows, category, categoryDefaults]);

  const actualByName = useMemo(() => {
    const map: Record<string, number> = {};
    for (const r of rows) map[r.name] = r.actual;
    return map;
  }, [rows]);

  const isDefaultView =
    !loading && data != null && rows.length === 0 && (categoryDefaults[category]?.items.length ?? 0) > 0;

  const editor = useRoutingEditor(
    planId,
    category,
    config.title,
    baseRows,
    actualByName,
    refetch,
  );

  const totalPlanned  = editor.allDisplayRows.reduce((s, r) => s + r.planned, 0);
  const totalActual   = editor.allDisplayRows.reduce((s, r) => s + r.actual, 0);
  const totalVariance = totalActual - totalPlanned;

  const duplicateCategories = useMemo(() => {
    if (!data) return [];
    const matched = config.filter(data.plan.categories);
    if (matched.length <= 1) return [];
    const sorted = [...matched].sort((a, b) => a.name.length - b.name.length);
    const primaryName = sorted[0].name.toLowerCase().trim();
    return sorted.slice(1).filter((c) => c.name.toLowerCase().trim() === primaryName);
  }, [data, config]);

  async function handleMerge() {
    if (!planId || !data || duplicateCategories.length === 0) return;
    setMerging(true);
    try {
      await editor.handleSave();
      for (const dup of duplicateCategories) {
        await apiMutate(
          ROUTES.plans.categoryById(planId, dup.id),
          { method: "DELETE" },
          { successMessage: undefined },
        );
      }
      await refetch();
    } finally {
      setMerging(false);
    }
  }

  return (
    <div className="pf-bento-canvas">
      <Link href="/dashboard" className="pf-routing-detail__back">
        <Icon name="arrowLeft" size="sm" />
        Back to Dashboard
      </Link>

      <MergeBanner
        duplicates={duplicateCategories}
        primaryTitle={config.title}
        merging={merging}
        saving={editor.saving}
        onMerge={() => void handleMerge()}
      />

      <div className="pf-rc-bento">
        <OverviewCard
          config={config}
          totalPlanned={totalPlanned}
          totalIncome={totalIncome}
          itemCount={editor.allDisplayRows.length}
          loading={loading}
          isDefaultView={isDefaultView}
        />
        <StatsCard
          totalPlanned={totalPlanned}
          totalActual={totalActual}
          totalVariance={totalVariance}
          loading={baseRows === null}
        />
        <ItemsTable
          editor={editor}
          accounts={accounts}
          transactions={transactions}
          baseRows={baseRows}
          config={config}
          isDefaultView={isDefaultView}
        />
      </div>
    </div>
  );
}
