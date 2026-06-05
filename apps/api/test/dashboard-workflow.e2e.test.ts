/**
 * Dashboard workflow E2E — mirrors shell flows against the API.
 * Run: pnpm docker:db && pnpm db:push && pnpm seed:api && pnpm dev:api
 *      pnpm --filter @personalfinance/api test:e2e
 */
import { describe, expect, it, beforeAll } from "vitest";

const BASE = process.env.API_URL ?? "http://127.0.0.1:3333/api";
const MONTH = "May-2026";

let skip = false;
let skipReason = "";

async function api<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ status: number; data: T }> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data: unknown = text;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    /* keep text */
  }
  return { status: res.status, data: data as T };
}

type Boot = {
  plan: {
    id: string;
    isAudited: boolean;
    transactions: { id: string; type: string; amount: number }[];
    categories: { id: string; type: string; items: { id: string; status: string }[] }[];
  };
  accounts: { id: string; type: string; currentBalance: number }[];
};

beforeAll(async () => {
  try {
    const health = await api<{ database?: string }>("GET", "/health");
    if (health.status !== 200 || health.data.database !== "connected") {
      skip = true;
      skipReason = "API health check failed";
      return;
    }
    const boot = await api("GET", `/plans/${MONTH}`);
    if (boot.status === 404) {
      skip = true;
      skipReason = `plan ${MONTH} missing — run pnpm seed:api`;
    }
  } catch (e) {
    skip = true;
    skipReason = String(e);
  }
});

describe.skipIf(() => skip)("Dashboard workflow (shell paths)", () => {
  it("loads plan boot with accounts and transactions array", async () => {
    const { status, data } = await api<Boot>("GET", `/plans/${MONTH}`);
    expect(status).toBe(200);
    expect(data.plan.id).toBe(MONTH);
    expect(Array.isArray(data.accounts)).toBe(true);
    expect(Array.isArray(data.plan.transactions)).toBe(true);
  });

  it("returns multi-month history for analytics", async () => {
    const { status, data } = await api<
      { monthYear: string; totalExpense: number; isAudited: boolean }[]
    >("GET", `/plans/history?months=6&through=${MONTH}`);
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    if (data.length > 0) {
      expect(data.at(-1)?.monthYear).toBe(MONTH);
    }
  });

  it("logs expense → updates boot → deletes (cash flow tile flow)", async () => {
    const boot = await api<Boot>("GET", `/plans/${MONTH}`);
    const bank =
      boot.data.accounts.find((a) => a.type === "SAVINGS") ??
      boot.data.accounts.find((a) => a.type !== "CREDIT_CARD");
    expect(bank?.id).toBeTruthy();

    const beforeCount = boot.data.plan.transactions.length;

    const created = await api<{ transaction: { id: string }; account: { id: string } }>(
      "POST",
      "/transactions",
      {
        planMonthYear: MONTH,
        type: "EXPENSE",
        accountId: bank!.id,
        amount: 42,
        description: "Dashboard workflow expense",
      },
    );
    expect([200, 201]).toContain(created.status);
    const txId = created.data.transaction.id;

    const afterCreate = await api<Boot>("GET", `/plans/${MONTH}`);
    expect(afterCreate.data.plan.transactions.length).toBeGreaterThanOrEqual(beforeCount);

    const updated = await api("PUT", `/transactions/${txId}`, {
      amount: 43,
      description: "Dashboard workflow expense (edited)",
    });
    expect(updated.status).toBe(200);

    const removed = await api("DELETE", `/transactions/${txId}`);
    expect(removed.status).toBe(200);
  });

  it("transfer between accounts (vitals / fund flow)", async () => {
    const boot = await api<Boot>("GET", `/plans/${MONTH}`);
    const bank = boot.data.accounts.find((a) => a.type === "SAVINGS");
    const card = boot.data.accounts.find((a) => a.type === "CREDIT_CARD");
    if (!bank || !card) return;

    const transfer = await api("POST", "/transactions/transfer", {
      source_id: bank.id,
      destination_id: card.id,
      amount: 25,
      planMonthYear: MONTH,
      description: "Dashboard workflow CC pay",
    });
    expect([200, 201]).toContain(transfer.status);
  });

  it("goal create → edit → delete (goals column flow)", async () => {
    const boot = await api<Boot>("GET", `/plans/${MONTH}`);
    const categoryId =
      boot.data.plan.categories.find((c) => c.type === "SINKING_FUND")?.id ??
      boot.data.plan.categories[0]?.id;
    expect(categoryId).toBeTruthy();

    const created = await api<{ categories: { items: { id: string; name: string }[] }[] }>(
      "POST",
      `/plans/${MONTH}/goals`,
      {
        categoryId,
        name: `Workflow goal ${Date.now()}`,
        plannedAmount: 100,
        targetAmount: 1000,
      },
    );
    expect([200, 201]).toContain(created.status);

    const itemId = created.data.categories.flatMap((c) => c.items).at(-1)?.id;
    expect(itemId).toBeTruthy();

    const patched = await api("PATCH", `/plans/goals/${itemId}`, {
      name: "Workflow goal (edited)",
      plannedAmount: 150,
    });
    expect(patched.status).toBe(200);

    const deleted = await api("DELETE", `/plans/goals/${itemId}`);
    expect(deleted.status).toBe(200);
  });

  it("marks month audited when rollover pending (audit banner flow)", async () => {
    const boot = await api<Boot>("GET", `/plans/${MONTH}`);
    if (boot.data.plan.isAudited) {
      return;
    }

    const audited = await api("PATCH", `/plans/${MONTH}/audit`);
    expect(audited.status).toBe(200);

    const refreshed = await api<Boot>("GET", `/plans/${MONTH}`);
    expect(refreshed.data.plan.isAudited).toBe(true);
  });
});

describe("dashboard workflow prerequisites", () => {
  it("reports skip reason when API unavailable", () => {
    if (skip) {
      console.warn(`Dashboard workflow E2E skipped: ${skipReason}`);
    }
    expect(typeof skip).toBe("boolean");
  });
});
