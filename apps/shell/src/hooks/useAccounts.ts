"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch, apiMutate } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import type { RolloverPolicy } from "@personalfinance/core";
import type { DashboardAccount } from "../lib/dashboard-types";

export function useAccounts() {
  const [accounts, setAccounts] = useState<DashboardAccount[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<DashboardAccount[]>(ROUTES.accounts.list);
      setAccounts(data);
    } catch {
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const createAccount = useCallback(
    async (name: string, type: DashboardAccount["type"], rolloverPolicy?: RolloverPolicy) => {
      await apiMutate<DashboardAccount>(ROUTES.accounts.create, {
        method: "POST",
        body: JSON.stringify({ name, type, rolloverPolicy }),
      }, { successMessage: "Account created" });
      await load();
    },
    [load],
  );

  const updateAccount = useCallback(
    async (accountId: string, patch: { name?: string; rolloverPolicy?: RolloverPolicy; isSalary?: boolean }) => {
      await apiMutate<DashboardAccount>(
        ROUTES.accounts.update(accountId),
        {
          method: "PATCH",
          body: JSON.stringify(patch),
        },
        { successMessage: "Account updated" },
      );
      await load();
    },
    [load],
  );

  const reconcileAccount = useCallback(
    async (accountId: string, actualBankBalance: number) => {
      await apiMutate<DashboardAccount>(
        ROUTES.accounts.reconcile(accountId),
        {
          method: "POST",
          body: JSON.stringify({ actual_bank_balance: actualBankBalance }),
        },
        { successMessage: "Balance reconciled" },
      );
      await load();
    },
    [load],
  );

  const deleteAccount = useCallback(
    async (accountId: string) => {
      await apiMutate<{ deleted: boolean }>(
        ROUTES.accounts.delete(accountId),
        { method: "DELETE" },
        { successMessage: "Account deleted" },
      );
      await load();
    },
    [load],
  );

  return { accounts, loading, createAccount, updateAccount, reconcileAccount, deleteAccount, refetch: load };
}
