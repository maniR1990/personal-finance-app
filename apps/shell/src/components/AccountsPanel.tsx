"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { accountTypeSchema, type AccountType } from "@personalfinance/core";
import { apiFetch, apiMutate } from "../lib/api-client";
import { ROUTES } from "../lib/api-routes";
import { createAccountSchema } from "../lib/account-schema";

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  CASH: "Cash",
  SAVINGS: "Savings",
  CREDIT_CARD: "Credit card",
  DEMAT: "Demat",
  COUPON_CARD: "Coupon Card",
};

type Account = {
  id: string;
  name: string;
  type: AccountType;
  currentBalance: number;
  createdAt: string;
};

export function AccountsPanel() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState<AccountType>("SAVINGS");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setStatus("loading");
    setMessage(null);
    try {
      const data = await apiFetch<Account[]>(ROUTES.accounts.list);
      setAccounts(data);
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage("Could not load accounts. Is the API running?");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = createAccountSchema.safeParse({ name, type });
    if (!result.success) return;
    setMessage(null);
    try {
      await apiMutate<Account>(ROUTES.accounts.create, {
        method: "POST",
        body: JSON.stringify(result.data),
      });
      setName("");
      await load();
    } catch {
      setMessage("Create failed. Check API logs and Mongo connection.");
    }
  }

  return (
    <section className="pf-card" aria-labelledby="accounts-heading">
      <h2 id="accounts-heading" className="pf-card__title">
        Accounts
      </h2>
      <form className="pf-row pf-form" onSubmit={onSubmit}>
        <input
          className="pf-input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Account name"
          aria-label="Account name"
        />
        <select
          className="pf-input"
          value={type}
          onChange={(e) => setType(e.target.value as AccountType)}
          aria-label="Account type"
        >
          {accountTypeSchema.options.map((t) => (
            <option key={t} value={t}>{ACCOUNT_TYPE_LABELS[t]}</option>
          ))}
        </select>
        <button type="submit" className="pf-button">
          Add
        </button>
      </form>
      {message ? <p className="pf-text-error">{message}</p> : null}
      {status === "loading" ? (
        <p className="pf-text-muted">Loading…</p>
      ) : status === "error" ? null : accounts.length === 0 ? (
        <p className="pf-text-muted">No accounts yet.</p>
      ) : (
        <ul className="pf-list">
          {accounts.map((a) => (
            <li key={a.id}>
              {a.name}{" "}
              <span className="pf-caption">
                ({a.type.replace("_", " ").toLowerCase()} · ₹
                {a.currentBalance.toLocaleString("en-IN")})
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
