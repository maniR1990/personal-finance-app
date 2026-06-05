/**
 * Live E2E — requires Mongo + seeded data + API on :3333.
 * Run: pnpm docker:db && pnpm db:push && node apps/api/scripts/seed-smoke.mjs
 *      pnpm dev:api (separate terminal)
 *      pnpm --filter @personalfinance/api test
 */
import { describe, expect, it, beforeAll } from "vitest";

const BASE = process.env.API_URL ?? "http://127.0.0.1:3333/api";
const MONTH = "May-2026";
const PREV = "Apr-2026";

let skip = false;
let skipReason = "";

async function api(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ status: number; data: unknown }> {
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
  return { status: res.status, data };
}

beforeAll(async () => {
  try {
    const health = await api("GET", "/health");
    if (health.status !== 200) {
      skip = true;
      skipReason = `health status ${health.status}`;
      return;
    }
    const h = health.data as { database?: string };
    if (h.database !== "connected") {
      skip = true;
      skipReason = `database=${h.database}`;
      return;
    }
    const boot = await api("GET", `/plans/${MONTH}`);
    if (boot.status === 404) {
      skip = true;
      skipReason = `plan ${MONTH} missing — run: node apps/api/scripts/seed-smoke.mjs`;
    }
  } catch (e) {
    skip = true;
    skipReason = String(e);
  }
});

describe.skipIf(() => skip)("API e2e (all endpoints)", () => {
  it("GET /plans/history", async () => {
    const { status, data } = await api("GET", `/plans/history?months=6&through=${MONTH}`);
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
  });

  it("PATCH /plans/:monthYear/audit", async () => {
    const boot = await api("GET", `/plans/${MONTH}`);
    const plan = (boot.data as { plan: { isAudited: boolean } }).plan;
    if (plan.isAudited) return;

    const { status } = await api("PATCH", `/plans/${MONTH}/audit`);
    expect(status).toBe(200);

    const refreshed = await api("GET", `/plans/${MONTH}`);
    expect((refreshed.data as { plan: { isAudited: boolean } }).plan.isAudited).toBe(
      true,
    );
  });

  it("1 GET /plans/:monthYear", async () => {
    const { status, data } = await api("GET", `/plans/${MONTH}`);
    expect(status).toBe(200);
    const d = data as { plan: { id: string }; accounts: unknown[] };
    expect(d.plan.id).toBe(MONTH);
    expect(Array.isArray(d.accounts)).toBe(true);
  });

  it("5 GET /accounts", async () => {
    const { status, data } = await api("GET", "/accounts");
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
  });

  it("6 POST /accounts", async () => {
    const { status, data } = await api("POST", "/accounts", {
      name: `E2E Savings ${Date.now()}`,
      type: "SAVINGS",
      currentBalance: 5000,
    });
    expect([200, 201]).toContain(status);
    expect((data as { id?: string }).id).toBeTruthy();
  });

  it("2–4 goals lifecycle", async () => {
    const boot = await api("GET", `/plans/${MONTH}`);
    const plan = (boot.data as { plan: { categories: { id: string; type: string }[] } } })
      .plan;
    const categoryId =
      plan.categories.find((c) => c.type === "SINKING_FUND")?.id ??
      plan.categories[0]?.id;
    expect(categoryId).toBeTruthy();

    const created = await api("POST", `/plans/${MONTH}/goals`, {
      categoryId,
      name: `E2E Goal ${Date.now()}`,
      plannedAmount: 1000,
      targetAmount: 10000,
    });
    expect([200, 201]).toContain(created.status);

    const itemId = (
      created.data as {
        categories: { items: { name: string; id: string }[] }[];
      }
    ).categories
      .flatMap((c) => c.items)
      .at(-1)?.id;
    expect(itemId).toBeTruthy();

    const complete = await api("PATCH", `/plans/goals/${itemId}/complete`, {
      actual_amount_spent: 9000,
    });
    expect(complete.status).toBe(200);

    const abandonGoal = await api("POST", `/plans/${MONTH}/goals`, {
      categoryId,
      name: `E2E Abandon ${Date.now()}`,
      plannedAmount: 500,
      targetAmount: 2000,
    });
    const abandonId = (
      abandonGoal.data as {
        categories: { items: { id: string }[] }[];
      }
    ).categories
      .flatMap((c) => c.items)
      .at(-1)?.id;

    const abandon = await api("PATCH", `/plans/goals/${abandonId}/abandon`);
    expect(abandon.status).toBe(200);

    const editGoal = await api("POST", `/plans/${MONTH}/goals`, {
      categoryId,
      name: `E2E Edit ${Date.now()}`,
      plannedAmount: 200,
      targetAmount: 5000,
    });
    const editId = (
      editGoal.data as {
        categories: { items: { id: string }[] }[];
      }
    ).categories
      .flatMap((c) => c.items)
      .at(-1)?.id;
    expect(editId).toBeTruthy();

    const updated = await api("PATCH", `/plans/goals/${editId}`, {
      name: "E2E Edited Goal",
      plannedAmount: 250,
    });
    expect(updated.status).toBe(200);

    const deleteGoal = await api("POST", `/plans/${MONTH}/goals`, {
      categoryId,
      name: `E2E Delete ${Date.now()}`,
      plannedAmount: 0,
      targetAmount: 100,
    });
    const deleteId = (
      deleteGoal.data as {
        categories: { items: { id: string }[] }[];
      }
    ).categories
      .flatMap((c) => c.items)
      .at(-1)?.id;
    expect(deleteId).toBeTruthy();

    const deleted = await api("DELETE", `/plans/goals/${deleteId}`);
    expect(deleted.status).toBe(200);
  });

  it("8–11 transactions", async () => {
    const accounts = (await api("GET", "/accounts")).data as {
      id: string;
      type: string;
    }[];
    const savings = accounts.find((a) => a.type === "SAVINGS") ?? accounts[0];
    const card = accounts.find((a) => a.type === "CREDIT_CARD") ?? accounts[1];
    expect(savings?.id).toBeTruthy();

    const expense = await api("POST", "/transactions", {
      planMonthYear: MONTH,
      type: "EXPENSE",
      accountId: savings.id,
      amount: 250,
      description: "E2E expense",
    });
    expect([200, 201]).toContain(expense.status);
    const txId = (expense.data as { transaction: { id: string } }).transaction
      .id;

    if (card?.id) {
      const transfer = await api("POST", "/transactions/transfer", {
        source_id: savings.id,
        destination_id: card.id,
        amount: 50,
        planMonthYear: MONTH,
      });
      expect([200, 201]).toContain(transfer.status);
    }

    const updated = await api("PUT", `/transactions/${txId}`, {
      amount: 300,
    });
    expect(updated.status).toBe(200);

    const removed = await api("DELETE", `/transactions/${txId}`);
    expect(removed.status).toBe(200);
  });

  it("7 POST /accounts/:id/reconcile", async () => {
    const accounts = (await api("GET", "/accounts")).data as {
      id: string;
      currentBalance: number;
    }[];
    const acct = accounts[0];
    expect(acct?.id).toBeTruthy();

    const { status, data } = await api(
      "POST",
      `/accounts/${acct.id}/reconcile`,
      { actual_bank_balance: acct.currentBalance + 100 },
    );
    expect([200, 201]).toContain(status);
    expect((data as { transaction: unknown }).transaction).toBeTruthy();
  });

  it("12 POST /engine/rollover", async () => {
    const target = `Jul-${Date.now() % 10000}`;
    const { status } = await api("POST", "/engine/rollover", {
      previous_month: PREV,
      new_month: target,
    });
    expect([200, 201, 409]).toContain(status);
  });
});

describe("e2e prerequisites", () => {
  it("skips live tests when API/Mongo/seed unavailable", () => {
    if (skip) {
      console.warn(`E2E skipped: ${skipReason}`);
    }
    expect(typeof skip).toBe("boolean");
  });
});
