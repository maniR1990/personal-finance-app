"use client";

import type { LedgerTransactionInput, TransactionUpdateInput } from "@personalfinance/core";
import { useCallback } from "react";
import { apiMutate } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import type { PlanBootResponse } from "../lib/dashboard-types";
import { usePlanBootContext } from "../providers/PlanBootProvider";
import { useMonth } from "../providers/MonthProvider";

export function useTransactionMutations() {
  const { planMonthYear } = useMonth();
  const { data, setData, refetch } = usePlanBootContext();

  const applyBoot = useCallback(
    (next: PlanBootResponse) => {
      setData(() => next);
    },
    [setData],
  );

  const createLedger = useCallback(
    async (body: LedgerTransactionInput) => {
      const prev = data;
      const optimistic: PlanBootResponse | null = prev
        ? {
            ...prev,
            plan: {
              ...prev.plan,
              transactions: [
                ...(prev.plan.transactions ?? []),
                {
                  id: `opt-${Date.now()}`,
                  sourceAccountId: body.accountId,
                  destinationAccountId: null,
                  planMonthYear: body.planMonthYear,
                  budgetItemId: body.budgetItemId ?? null,
                  budgetCategoryId: body.budgetCategoryId ?? null,
                  expenseGroupId: body.expenseGroupId ?? null,
                  type: body.type,
                  description: body.description,
                  amount: body.amount,
                  entryDate: body.entryDate ?? new Date().toISOString(),
                  createdAt: new Date().toISOString(),
                },
              ],
            },
            accounts: prev.accounts.map((a) => {
              if (a.id !== body.accountId) return a;
              const delta =
                body.type === "EXPENSE"
                  ? a.type === "CREDIT_CARD"
                    ? body.amount
                    : -body.amount
                  : a.type === "CREDIT_CARD"
                    ? -body.amount
                    : body.amount;
              return { ...a, currentBalance: a.currentBalance + delta };
            }),
          }
        : null;
      if (optimistic) applyBoot(optimistic);

      try {
        const res = await apiMutate<{
          transaction: PlanBootResponse["plan"]["transactions"][0];
          account: PlanBootResponse["accounts"][0];
        }>(ROUTES.transactions.create, {
          method: "POST",
          body: JSON.stringify({ ...body, planMonthYear }),
        });
        if (prev) {
          applyBoot({
            ...prev,
            accounts: prev.accounts.map((a) =>
              a.id === res.account.id ? res.account : a,
            ),
            plan: {
              ...prev.plan,
              transactions: [...(prev.plan.transactions ?? []), res.transaction],
            },
          });
        }
        await refetch();
        return res;
      } catch (e) {
        if (prev) applyBoot(prev);
        throw e;
      }
    },
    [data, applyBoot, refetch, planMonthYear],
  );

  const updateTx = useCallback(
    async (txId: string, body: TransactionUpdateInput) => {
      await apiMutate(ROUTES.transactions.update(txId), {
        method: "PUT",
        body: JSON.stringify(body),
      });
      await refetch();
    },
    [refetch],
  );

  const deleteTx = useCallback(
    async (txId: string) => {
      const prev = data;
      if (prev) {
        applyBoot({
          ...prev,
          plan: {
            ...prev.plan,
            transactions: (prev.plan.transactions ?? []).filter((t) => t.id !== txId),
          },
        });
      }
      try {
        await apiMutate(ROUTES.transactions.delete(txId), { method: "DELETE" });
        await refetch();
      } catch (e) {
        if (prev) applyBoot(prev);
        throw e;
      }
    },
    [data, applyBoot, refetch],
  );

  const transfer = useCallback(
    async (body: {
      source_id: string;
      destination_id: string;
      amount: number;
      description?: string;
    }) => {
      await apiMutate(ROUTES.transactions.transfer, {
        method: "POST",
        body: JSON.stringify({ ...body, planMonthYear }),
      });
      await refetch();
    },
    [refetch, planMonthYear],
  );

  return { createLedger, updateTx, deleteTx, transfer, planMonthYear };
}
