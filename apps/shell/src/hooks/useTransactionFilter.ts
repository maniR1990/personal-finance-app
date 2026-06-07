"use client";

import { useMemo, useState } from "react";
import type { CashFlowRow } from "../lib/dashboard-types";
import { exportTransactionsCsv } from "../lib/transaction-export";

type TypeFilter = "ALL" | "EXPENSE" | "INCOME";

export type DateGroup = {
  dateLabel: string;
  rows: CashFlowRow[];
  txnCount: number;
  netAmount: number;
};

export function useTransactionFilter(baseRows: CashFlowRow[]) {
  const [searchText, setSearchText] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [accountFilter, setAccountFilter] = useState("");

  const categories = useMemo<[string, string][]>(() => {
    const map = new Map<string, string>();
    for (const r of baseRows) {
      if (r.categoryId && r.categoryName) map.set(r.categoryId, r.categoryName);
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [baseRows]);

  const accounts = useMemo<[string, string][]>(() => {
    const map = new Map<string, string>();
    for (const r of baseRows) map.set(r.accountId, r.accountName);
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [baseRows]);

  const visible = useMemo(() => {
    return baseRows.filter((r) => {
      if (typeFilter !== "ALL" && r.type !== typeFilter) return false;
      if (categoryFilter && r.categoryId !== categoryFilter) return false;
      if (accountFilter && r.accountId !== accountFilter) return false;
      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        const match =
          r.description.toLowerCase().includes(q) ||
          (r.categoryName ?? "").toLowerCase().includes(q) ||
          (r.subcategoryName ?? "").toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [baseRows, typeFilter, categoryFilter, accountFilter, searchText]);

  const groupedRows = useMemo<DateGroup[]>(() => {
    const map = new Map<string, CashFlowRow[]>();
    for (const r of visible) {
      const label = r.entryDate.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(r);
    }
    return [...map.entries()].map(([dateLabel, rows]) => ({
      dateLabel,
      rows,
      txnCount: rows.length,
      netAmount: rows.reduce((s, r) => s + (r.type === "EXPENSE" ? -r.amount : r.amount), 0),
    }));
  }, [visible]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const r of visible) {
      if (r.type === "INCOME") income += r.amount;
      else if (r.type === "EXPENSE") expense += r.amount;
    }
    return { totalIncome: income, totalExpense: expense, netTotal: income - expense };
  }, [visible]);

  const hasFilters =
    typeFilter !== "ALL" ||
    Boolean(categoryFilter) ||
    Boolean(accountFilter) ||
    Boolean(searchText.trim());

  function clearFilters() {
    setSearchText("");
    setTypeFilter("ALL");
    setCategoryFilter("");
    setAccountFilter("");
  }

  function exportCsv() {
    exportTransactionsCsv(visible);
  }

  return {
    searchText,
    setSearchText,
    typeFilter,
    setTypeFilter,
    categoryFilter,
    setCategoryFilter,
    accountFilter,
    setAccountFilter,
    categories,
    accounts,
    visible,
    groupedRows,
    totalVisible: visible.length,
    ...totals,
    hasFilters,
    clearFilters,
    exportCsv,
  };
}
