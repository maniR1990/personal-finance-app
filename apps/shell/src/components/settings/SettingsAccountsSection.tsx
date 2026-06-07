"use client";

import {
  Icon,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableElement,
  TableHeader,
  TableRow,
  TableScroll,
} from "@personalfinance/platform";
import { accountTypeSchema, type AccountType } from "@personalfinance/core";
import type { RolloverPolicy } from "@personalfinance/core";
import { useMemo, useState } from "react";
import { useAccounts } from "../../hooks/useAccounts";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { formatInr } from "../../lib/metrics";
import { createAccountSchema } from "../../lib/account-schema";
import type { DashboardAccount } from "../../lib/dashboard-types";
import { ReconcileAccountDialog } from "./ReconcileAccountDialog";

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  CASH: "Cash",
  SAVINGS: "Savings",
  CREDIT_CARD: "Credit card",
  DEMAT: "Demat",
  COUPON_CARD: "Coupon Card",
};

const ROLLOVER_LABELS: Record<RolloverPolicy, string> = {
  CARRY_FORWARD: "Carry forward",
  DISCARD: "Discard unused",
};

const TYPE_OPTIONS = accountTypeSchema.options.map((value) => ({
  value,
  label: ACCOUNT_TYPE_LABELS[value],
}));

const ROLLOVER_OPTIONS: { value: RolloverPolicy; label: string }[] = [
  { value: "CARRY_FORWARD", label: "Carry forward" },
  { value: "DISCARD", label: "Discard unused" },
];

function typeLabel(type: AccountType): string {
  return ACCOUNT_TYPE_LABELS[type] ?? type;
}

export function SettingsAccountsSection() {
  const { accounts, loading, createAccount, updateAccount, reconcileAccount, deleteAccount } = useAccounts();
  const { data, refetch: refetchPlan } = usePlanBootContext();

  const accountMonthNet = useMemo(() => {
    const map = new Map<string, number>();
    for (const tx of data?.plan.transactions ?? []) {
      if (tx.type === "RECONCILIATION") continue;
      if (tx.destinationAccountId) {
        map.set(tx.destinationAccountId, (map.get(tx.destinationAccountId) ?? 0) + tx.amount);
      }
      if (tx.sourceAccountId) {
        map.set(tx.sourceAccountId, (map.get(tx.sourceAccountId) ?? 0) - tx.amount);
      }
    }
    return map;
  }, [data?.plan.transactions]);

  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("SAVINGS");
  const [rolloverPolicy, setRolloverPolicy] = useState<RolloverPolicy>("CARRY_FORWARD");
  const [submitting, setSubmitting] = useState(false);
  const [reconcileTarget, setReconcileTarget] = useState<DashboardAccount | null>(null);
  // Track which account is having its rolloverPolicy edited inline
  const [editingRollover, setEditingRollover] = useState<string | null>(null);

  const onCreate = async () => {
    const result = createAccountSchema.safeParse({ name, type });
    if (!result.success) return;
    setSubmitting(true);
    try {
      await createAccount(result.data.name, result.data.type, rolloverPolicy);
      await refetchPlan();
      setName("");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* ── Compact inline add form ── */}
      <form
        className="pf-acct-inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          void onCreate();
        }}
      >
        <div className="pf-acct-inline-form__name">
          <Input
            label="Account name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="pf-acct-inline-form__type">
          <Select
            label="Type"
            value={type}
            onChange={(e) => setType(e.target.value as AccountType)}
            options={TYPE_OPTIONS}
          />
        </div>
        <div className="pf-acct-inline-form__type">
          <Select
            label="Unused balance"
            value={rolloverPolicy}
            onChange={(e) => setRolloverPolicy(e.target.value as RolloverPolicy)}
            options={ROLLOVER_OPTIONS}
          />
        </div>
        <button
          type="submit"
          className="pf-acct-add-btn"
          disabled={submitting || !name.trim()}
          aria-label="Add account"
        >
          <Icon name="plus" size="sm" aria-hidden />
          Add account
        </button>
      </form>

      {/* ── Accounts table ── */}
      {loading ? (
        <p className="pf-caption">Loading accounts…</p>
      ) : accounts.length === 0 ? (
        <p className="pf-caption">No accounts yet. Add one to start budgeting.</p>
      ) : (
        <Table compact striped>
          <TableScroll>
            <TableElement>
              <TableHeader>
                <TableRow>
                  <TableCell header>Name</TableCell>
                  <TableCell header>Type</TableCell>
                  <TableCell header>Unused balance</TableCell>
                  <TableCell header align="right">Balance</TableCell>
                  <TableCell header align="right">This Month</TableCell>
                  <TableCell header align="center" aria-label="Salary account" title="Mark one account as your salary account to enable auto-income suggestions">Salary A/C</TableCell>
                  <TableCell header aria-label="Actions" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {accounts.map((account) => {
                  const net = accountMonthNet.get(account.id) ?? 0;
                  const netClass =
                    net > 0
                      ? "pf-acct-month-net pf-acct-month-net--positive"
                      : net < 0
                        ? "pf-acct-month-net pf-acct-month-net--negative"
                        : "pf-acct-month-net pf-acct-month-net--zero";
                  const isEditingRollover = editingRollover === account.id;
                  return (
                    <TableRow key={account.id}>
                      <TableCell dataLabel="Name">{account.name}</TableCell>
                      <TableCell dataLabel="Type">{typeLabel(account.type)}</TableCell>
                      <TableCell dataLabel="Unused balance">
                        {isEditingRollover ? (
                          <select
                            className="pf-acct-rollover-select"
                            defaultValue={account.rolloverPolicy}
                            autoFocus
                            onBlur={() => {
                              // close without saving; onChange already handles the commit
                              setEditingRollover(null);
                            }}
                            onChange={async (e) => {
                              const val = e.target.value as RolloverPolicy;
                              setEditingRollover(null);
                              if (val !== account.rolloverPolicy) {
                                await updateAccount(account.id, { rolloverPolicy: val });
                                await refetchPlan();
                              }
                            }}
                          >
                            {ROLLOVER_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                        ) : (
                          <button
                            type="button"
                            className="pf-acct-rollover-pill"
                            title="Click to change rollover policy"
                            onClick={() => setEditingRollover(account.id)}
                          >
                            {ROLLOVER_LABELS[account.rolloverPolicy]}
                          </button>
                        )}
                      </TableCell>
                      <TableCell dataLabel="Balance" align="right" numeric>
                        {formatInr(account.currentBalance)}
                      </TableCell>
                      <TableCell dataLabel="This Month" align="right" numeric>
                        <span className={netClass}>
                          {net === 0 ? "—" : `${net > 0 ? "+" : ""}${formatInr(net)}`}
                        </span>
                      </TableCell>
                      <TableCell dataLabel="Salary A/C" align="center">
                        <button
                          type="button"
                          className={`pf-icon-btn${account.isSalary ? " pf-icon-btn--salary-active" : ""}`}
                          aria-label={account.isSalary ? `${account.name} is your salary account — click to unset` : `Mark ${account.name} as salary account`}
                          title={account.isSalary ? "Salary account — click to unset" : "Mark as salary account"}
                          onClick={() => void updateAccount(account.id, { isSalary: !account.isSalary })}
                        >
                          <Icon name="wallet" size="sm" />
                        </button>
                      </TableCell>
                      <TableCell align="right">
                        <div className="pf-acct-action-group">
                          <button
                            type="button"
                            className="pf-icon-btn"
                            aria-label={`Reconcile ${account.name}`}
                            title="Reconcile balance"
                            onClick={() => setReconcileTarget(account)}
                          >
                            <Icon name="arrowsClockwise" size="sm" />
                          </button>
                          <button
                            type="button"
                            className="pf-icon-btn pf-icon-btn--danger"
                            aria-label={`Delete ${account.name}`}
                            title="Delete account"
                            onClick={() => {
                              if (window.confirm(`Delete "${account.name}"? This cannot be undone.`)) {
                                void deleteAccount(account.id).then(() => refetchPlan());
                              }
                            }}
                          >
                            <Icon name="trash" size="sm" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </TableElement>
          </TableScroll>
        </Table>
      )}

      {reconcileTarget ? (
        <ReconcileAccountDialog
          open
          onOpenChange={(open) => {
            if (!open) setReconcileTarget(null);
          }}
          accountName={reconcileTarget.name}
          currentBalance={reconcileTarget.currentBalance}
          onSubmit={async (actual) => {
            await reconcileAccount(reconcileTarget.id, actual);
            await refetchPlan();
          }}
        />
      ) : null}
    </>
  );
}
