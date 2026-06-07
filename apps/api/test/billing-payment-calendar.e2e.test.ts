/**
 * Billing payment calendar E2E — verifies the API contract that
 * the Monthly Financial Calendar relies on for payment-status sync.
 *
 * Contract tested:
 *   1. budgetItemId on POST /transactions is stored and returned verbatim
 *      in GET /plans/:month (boot response transactions[].budgetItemId).
 *   2. Omitting budgetItemId → null in the boot response (no implicit assignment).
 *   3. Multiple transactions for the same budgetItemId are all returned
 *      (deduplication to "paid" status is intentionally client-side).
 *
 * Run: pnpm docker:db && pnpm db:push && pnpm seed:api && pnpm dev:api
 *      pnpm --filter @personalfinance/api test:e2e
 */
import { describe, expect, it, beforeAll, afterAll } from "vitest";

const BASE = process.env.API_URL ?? "http://127.0.0.1:3333/api";
const MONTH = "Jun-2026";

let skip = false;
let skipReason = "";

// Collect transaction IDs created during tests so we can clean up.
const cleanup: string[] = [];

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
    /* keep raw text */
  }
  return { status: res.status, data: data as T };
}

type BootTransaction = {
  id: string;
  budgetItemId: string | null;
  type: string;
  amount: number;
  description: string;
};

type Boot = {
  plan: {
    id: string;
    transactions: BootTransaction[];
    categories: { id: string; items: { id: string }[] }[];
  };
  accounts: { id: string; type: string; currentBalance: number }[];
};

// A stable fake item ID — doesn't need to be a real DB ObjectId because the
// API stores budgetItemId as a plain string with no FK validation.
const FAKE_ITEM_ID = "calendar-e2e-test-item-id";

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

afterAll(async () => {
  // Best-effort cleanup — individual tests already clean up, but this
  // catches any that were left behind by a test failure mid-run.
  await Promise.allSettled(
    cleanup.map((id) => api("DELETE", `/transactions/${id}`)),
  );
});

describe.skipIf(() => skip)("Billing payment calendar (API contract)", () => {
  it("stores budgetItemId on a transaction and returns it in the boot response", async () => {
    const boot = await api<Boot>("GET", `/plans/${MONTH}`);
    const account =
      boot.data.accounts.find((a) => a.type === "SAVINGS") ??
      boot.data.accounts.find((a) => a.type !== "CREDIT_CARD") ??
      boot.data.accounts[0];
    expect(account?.id).toBeTruthy();

    const created = await api<{ transaction: BootTransaction }>(
      "POST",
      "/transactions",
      {
        planMonthYear: MONTH,
        type: "EXPENSE",
        accountId: account!.id,
        amount: 999,
        description: "Calendar e2e: bill payment with item link",
        budgetItemId: FAKE_ITEM_ID,
      },
    );
    expect([200, 201]).toContain(created.status);
    const txId = created.data.transaction.id;
    cleanup.push(txId);

    // The created transaction itself must carry the budgetItemId.
    expect(created.data.transaction.budgetItemId).toBe(FAKE_ITEM_ID);

    // GET boot must include the transaction with the correct budgetItemId.
    const afterCreate = await api<Boot>("GET", `/plans/${MONTH}`);
    const matched = afterCreate.data.plan.transactions.find(
      (t) => t.id === txId,
    );
    expect(matched).toBeDefined();
    expect(matched?.budgetItemId).toBe(FAKE_ITEM_ID);

    // Cleanup.
    await api("DELETE", `/transactions/${txId}`);
    cleanup.splice(cleanup.indexOf(txId), 1);
  });

  it("returns null budgetItemId when field is omitted from POST", async () => {
    const boot = await api<Boot>("GET", `/plans/${MONTH}`);
    const account =
      boot.data.accounts.find((a) => a.type === "SAVINGS") ??
      boot.data.accounts[0];
    expect(account?.id).toBeTruthy();

    const created = await api<{ transaction: BootTransaction }>(
      "POST",
      "/transactions",
      {
        planMonthYear: MONTH,
        type: "EXPENSE",
        accountId: account!.id,
        amount: 1,
        description: "Calendar e2e: no item link",
        // budgetItemId intentionally omitted
      },
    );
    expect([200, 201]).toContain(created.status);
    const txId = created.data.transaction.id;
    cleanup.push(txId);

    expect(created.data.transaction.budgetItemId).toBeNull();

    const afterCreate = await api<Boot>("GET", `/plans/${MONTH}`);
    const matched = afterCreate.data.plan.transactions.find(
      (t) => t.id === txId,
    );
    expect(matched?.budgetItemId).toBeNull();

    await api("DELETE", `/transactions/${txId}`);
    cleanup.splice(cleanup.indexOf(txId), 1);
  });

  it("returns all transactions for the same budgetItemId without server-side dedup", async () => {
    // The UI derives "paid" from a Set — it expects all matching transactions
    // to be returned and does the dedup itself. The API must not collapse them.
    const boot = await api<Boot>("GET", `/plans/${MONTH}`);
    const account =
      boot.data.accounts.find((a) => a.type === "SAVINGS") ??
      boot.data.accounts[0];
    expect(account?.id).toBeTruthy();

    const SHARED_ITEM_ID = `${FAKE_ITEM_ID}-duplicate`;

    const [tx1, tx2] = await Promise.all([
      api<{ transaction: BootTransaction }>("POST", "/transactions", {
        planMonthYear: MONTH,
        type: "EXPENSE",
        accountId: account!.id,
        amount: 10,
        description: "Calendar e2e: duplicate item ref A",
        budgetItemId: SHARED_ITEM_ID,
      }),
      api<{ transaction: BootTransaction }>("POST", "/transactions", {
        planMonthYear: MONTH,
        type: "EXPENSE",
        accountId: account!.id,
        amount: 10,
        description: "Calendar e2e: duplicate item ref B",
        budgetItemId: SHARED_ITEM_ID,
      }),
    ]);

    expect([200, 201]).toContain(tx1.status);
    expect([200, 201]).toContain(tx2.status);
    const ids = [tx1.data.transaction.id, tx2.data.transaction.id];
    cleanup.push(...ids);

    const afterCreate = await api<Boot>("GET", `/plans/${MONTH}`);
    const matched = afterCreate.data.plan.transactions.filter(
      (t) => t.budgetItemId === SHARED_ITEM_ID,
    );
    // Both must be present — the Set on the client will just hit the item twice.
    expect(matched.length).toBeGreaterThanOrEqual(2);

    await Promise.all(ids.map((id) => api("DELETE", `/transactions/${id}`)));
    for (const id of ids) cleanup.splice(cleanup.indexOf(id), 1);
  });
});
