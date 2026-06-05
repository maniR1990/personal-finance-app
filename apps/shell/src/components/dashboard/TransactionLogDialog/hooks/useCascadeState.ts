"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiMutate } from "../../../../lib/api-client";
import { ROUTES } from "../../../../lib/api-routes";
import { usePlanBootContext } from "../../../../providers/PlanBootProvider";
import { useTransactionMutations } from "../../../../hooks/useTransactionMutations";
import type { TxType, CascadeOption } from "../lib/types";
import { slugByCategoryName, buildActiveItemPayloads } from "../lib/utils";

export function useCascadeState(
  open: boolean,
  defaultType: TxType,
  onClose: () => void,
) {
  const { data, refetch } = usePlanBootContext();
  const { createLedger } = useTransactionMutations();
  const amountRef = useRef<HTMLInputElement>(null);

  const [type, setType] = useState<TxType>(defaultType);
  const [accountId, setAccountId] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const [merchant, setMerchant] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [tier1, setTier1] = useState<CascadeOption | null>(null);
  const [tier2, setTier2] = useState<CascadeOption | null>(null);
  const [tier3, setTier3] = useState<CascadeOption | null>(null);

  const [pendingItemName, setPendingItemName] = useState<string | null>(null);
  const [pendingGroupName, setPendingGroupName] = useState<string | null>(null);
  const [creatingItem, setCreatingItem] = useState(false);
  const [creatingGroup, setCreatingGroup] = useState(false);

  const [saveAsRecurring, setSaveAsRecurring] = useState(false);
  const [recurringDay, setRecurringDay] = useState(1);

  // reset on open
  useEffect(() => {
    if (open) {
      setType(defaultType);
      setTier1(null);
      setTier2(null);
      setTier3(null);
      setAmount("");
      setMerchant("");
      setDescription("");
      setSaveAsRecurring(false);
      setRecurringDay(1);
      setPendingItemName(null);
      setPendingGroupName(null);
      setAccountId("");
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setSelectedDate(today);
      setTimeout(() => amountRef.current?.focus(), 60);
    }
  }, [open, defaultType]);

  // auto-select newly created budget item after refetch
  useEffect(() => {
    if (!pendingItemName || !tier1 || !data) return;
    const cat = data.plan.categories.find((c) => c.id === tier1.value);
    const found = cat?.items.find(
      (i) => i.name === pendingItemName && i.status === "ACTIVE",
    );
    if (found) {
      setTier2({ value: found.id, label: found.name });
      setTier3(null);
      setPendingItemName(null);
    }
  }, [data, tier1, pendingItemName]);

  // auto-select newly created expense group after refetch
  useEffect(() => {
    if (!pendingGroupName || !tier1 || !tier2 || !data) return;
    const cat = data.plan.categories.find((c) => c.items.some((i) => i.id === tier2.value));
    const item = cat?.items.find((i) => i.id === tier2.value);
    const found = item?.expenseGroups?.find((g) => g.name === pendingGroupName);
    if (found) {
      setTier3({ value: found.id, label: found.name });
      setPendingGroupName(null);
    }
  }, [data, tier1, tier2, pendingGroupName]);

  const handleTypeChange = useCallback((next: TxType) => {
    setType(next);
    setTier1(null);
    setTier2(null);
    setTier3(null);
  }, []);

  const handleTier1Change = useCallback((opt: CascadeOption | null) => {
    setTier1(opt);
    setTier2(null);
    setTier3(null);
  }, []);

  const handleTier2Change = useCallback((opt: CascadeOption | null) => {
    setTier2(opt);
    setTier3(null);
  }, []);

  const handleCreateItem = async (name: string) => {
    if (!tier1 || !data) return;
    const cat = data.plan.categories.find((c) => c.id === tier1.value);
    if (!cat) return;
    const slug = slugByCategoryName(data.categoryDefaults, cat.name);
    if (!slug) return;
    const payload = buildActiveItemPayloads(cat.items);
    setCreatingItem(true);
    try {
      await apiMutate(
        ROUTES.plans.categoryBySlug(data.plan.id, slug),
        {
          method: "PATCH",
          body: JSON.stringify({
            items: [...payload, { name, plannedAmount: 0, expenseGroups: [] }],
          }),
        },
        { successMessage: undefined },
      );
      setPendingItemName(name);
      await refetch();
    } finally {
      setCreatingItem(false);
    }
  };

  const handleCreateGroup = async (name: string) => {
    if (!tier1 || !tier2 || !data) return;
    const cat = data.plan.categories.find((c) =>
      c.items.some((i) => i.id === tier2.value),
    );
    if (!cat) return;
    const slug = slugByCategoryName(data.categoryDefaults, cat.name);
    if (!slug) return;
    const payload = buildActiveItemPayloads(cat.items, {
      appendGroupToItemId: tier2.value,
      newGroup: { name, plannedAmount: 0 },
    });
    setCreatingGroup(true);
    try {
      await apiMutate(
        ROUTES.plans.categoryBySlug(data.plan.id, slug),
        { method: "PATCH", body: JSON.stringify({ items: payload }) },
        { successMessage: undefined },
      );
      setPendingGroupName(name);
      await refetch();
    } finally {
      setCreatingGroup(false);
    }
  };

  const resetForm = (keepOpen: boolean) => {
    setAmount("");
    setMerchant("");
    setDescription("");
    setSaveAsRecurring(false);
    if (keepOpen) {
      setTier2(null);
      setTier3(null);
    } else {
      setTier1(null);
      setTier2(null);
      setTier3(null);
    }
    setTimeout(() => amountRef.current?.focus(), 30);
  };

  const submit = async (keepOpen = false) => {
    const parsed = Number.parseFloat(amount);
    if (!accountId || Number.isNaN(parsed) || parsed <= 0) return;

    const resolvedDescription =
      description.trim() || merchant.trim() || (type === "INCOME" ? "Income" : "Expense");

    const cat =
      tier1 && data
        ? data.plan.categories.find((c) => c.id === tier1.value) ?? null
        : null;

    setSubmitting(true);
    try {
      await createLedger({
        type,
        accountId,
        amount: parsed,
        description: resolvedDescription,
        merchantPayee: merchant.trim() || undefined,
        planMonthYear: data!.plan.id,
        budgetCategoryId: tier1?.value?.startsWith("income_") ? undefined : tier1?.value || undefined,
        budgetItemId: tier2?.value || undefined,
        expenseGroupId: tier3?.value || undefined,
        entryDate: selectedDate,
      });

      const recurringSlug = cat ? slugByCategoryName(data!.categoryDefaults, cat.name) : null;
      if (saveAsRecurring && tier2?.value && cat && recurringSlug) {
        const payload = buildActiveItemPayloads(cat.items, {
          billingScheduleOverrides: {
            [tier2.value]: {
              frequency: "MONTHLY",
              dayOfMonth: recurringDay,
              anchorMonth: null,
              billingAmount: parsed,
              isAutoDebit: false,
              gracePeriodDays: 0,
            },
          },
        });
        await apiMutate(
          ROUTES.plans.categoryBySlug(data!.plan.id, recurringSlug),
          { method: "PATCH", body: JSON.stringify({ items: payload }) },
          { successMessage: undefined },
        );
      }

      if (keepOpen) {
        resetForm(true);
      } else {
        onClose();
        resetForm(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const accounts =
    data?.accounts.map((a) => ({ value: a.id, label: `${a.name} (${a.type})` })) ?? [];

  const planMismatch = useMemo(() => {
    if (!data) return false;
    const [mon, yr] = data.plan.id.split("-");
    const MONTHS: Record<string, number> = {
      Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11,
    };
    const planMonth = MONTHS[mon];
    const planYear = Number(yr);
    if (planMonth === undefined || Number.isNaN(planYear)) return false;
    return selectedDate.getMonth() !== planMonth || selectedDate.getFullYear() !== planYear;
  }, [data, selectedDate]);

  return {
    type,
    accountId, setAccountId,
    amount, setAmount,
    selectedDate, setSelectedDate,
    merchant, setMerchant,
    description, setDescription,
    submitting,
    tier1, tier2, tier3,
    creatingItem, creatingGroup,
    saveAsRecurring, setSaveAsRecurring,
    recurringDay, setRecurringDay,
    accounts,
    handleTypeChange,
    handleTier1Change,
    handleTier2Change,
    setTier3,
    handleCreateItem,
    handleCreateGroup,
    submit,
    amountRef,
    planMismatch,
    planMonthYear: data?.plan.id ?? "",
  };
}
