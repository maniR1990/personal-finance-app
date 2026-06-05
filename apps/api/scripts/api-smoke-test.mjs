/**
 * Smoke test for all API endpoints (including history, audit, goal PATCH/DELETE).
 * Usage: node apps/api/scripts/api-smoke-test.mjs [baseUrl]
 */
const BASE = process.argv[2] ?? "http://127.0.0.1:3333/api";
const MONTH = "May-2026";
const PREV = "Apr-2026";

const results = [];

async function req(method, path, body) {
  const url = `${BASE}${path}`;
  const init = {
    method,
    headers: { "Content-Type": "application/json", Accept: "application/json" },
  };
  if (body !== undefined) init.body = JSON.stringify(body);
  const res = await fetch(url, init);
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { status: res.status, ok: res.ok, data };
}

function record(name, passed, detail) {
  results.push({ name, passed, detail });
  console.log(`${passed ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function main() {
  console.log(`\nAPI smoke test → ${BASE}\n`);

  const health = await req("GET", "/health");
  if (!health.ok) {
    record("GET /health", false, `status ${health.status}`);
    console.log("\nStart API: pnpm dev:api\n");
    process.exit(1);
  }
  record("GET /health", true, `database=${health.data?.database}`);

  const acct1 = await req("POST", "/accounts", {
    name: "HDFC Savings",
    type: "SAVINGS",
    currentBalance: 10000,
  });
  record("POST /accounts", acct1.ok, `status ${acct1.status}`);
  const accountId = acct1.data?.id;
  if (!accountId) process.exit(1);

  const acct2 = await req("POST", "/accounts", {
    name: "HDFC Regalia",
    type: "CREDIT_CARD",
    currentBalance: 2000,
  });
  const accountId2 = acct2.data?.id;
  record("POST /accounts (2nd)", acct2.ok, `status ${acct2.status}`);

  const listAcct = await req("GET", "/accounts");
  record(
    "GET /accounts",
    listAcct.ok && Array.isArray(listAcct.data) && listAcct.data.length >= 2,
    `count=${listAcct.data?.length}`,
  );

  const boot = await req("GET", `/plans/${MONTH}`);
  record(
    "GET /plans/:monthYear",
    boot.ok && boot.data?.plan?.id === MONTH && Array.isArray(boot.data?.accounts),
    `status ${boot.status}`,
  );

  const history = await req("GET", `/plans/history?months=6&through=${MONTH}`);
  record(
    "GET /plans/history",
    history.ok && Array.isArray(history.data),
    `points=${history.data?.length ?? 0}`,
  );

  const catForGoal =
    boot.data?.plan?.categories?.find((c) => c.type === "SINKING_FUND")?.id ??
    boot.data?.plan?.categories?.[0]?.id;

  let itemId;
  let abandonId;
  if (!catForGoal) {
    record("POST /plans/:monthYear/goals", false, "no category on plan");
    record("PATCH complete", false, "skipped");
    record("PATCH abandon", false, "skipped");
  } else {
    const goal = await req("POST", `/plans/${MONTH}/goals`, {
      categoryId: catForGoal,
      name: "Interior Goal",
      plannedAmount: 5000,
      targetAmount: 50000,
      frequency: "MONTHLY",
      isAuto: false,
    });
    record("POST /plans/:monthYear/goals", goal.ok, `status ${goal.status}`);
    itemId = goal.data?.categories
      ?.flatMap((c) => c.items)
      ?.find((i) => i.name === "Interior Goal")?.id;

    const goal2 = await req("POST", `/plans/${MONTH}/goals`, {
      categoryId: catForGoal,
      name: "Abandon Me",
      plannedAmount: 1000,
      targetAmount: 5000,
      frequency: "ONCE",
    });
    abandonId = goal2.data?.categories
      ?.flatMap((c) => c.items)
      ?.find((i) => i.name === "Abandon Me")?.id;

    if (itemId) {
      const complete = await req("PATCH", `/plans/goals/${itemId}/complete`, {
        actual_amount_spent: 48000,
      });
      record("PATCH /plans/goals/:itemId/complete", complete.ok, `status ${complete.status}`);
    } else {
      record("PATCH /plans/goals/:itemId/complete", false, "item not found");
    }

    if (abandonId) {
      const abandon = await req("PATCH", `/plans/goals/${abandonId}/abandon`);
      record("PATCH /plans/goals/:itemId/abandon", abandon.ok, `status ${abandon.status}`);
    } else {
      record("PATCH /plans/goals/:itemId/abandon", false, "item not found");
    }

    const editGoal = await req("POST", `/plans/${MONTH}/goals`, {
      categoryId: catForGoal,
      name: "Smoke Edit",
      plannedAmount: 50,
      targetAmount: 500,
    });
    const editId = editGoal.data?.categories
      ?.flatMap((c) => c.items)
      ?.find((i) => i.name === "Smoke Edit")?.id;
    if (editId) {
      const patch = await req("PATCH", `/plans/goals/${editId}`, {
        plannedAmount: 75,
      });
      record("PATCH /plans/goals/:itemId", patch.ok, `status ${patch.status}`);

      const delGoal = await req("POST", `/plans/${MONTH}/goals`, {
        categoryId: catForGoal,
        name: "Smoke Delete",
        plannedAmount: 0,
        targetAmount: 100,
      });
      const deleteId = delGoal.data?.categories
        ?.flatMap((c) => c.items)
        ?.find((i) => i.name === "Smoke Delete")?.id;
      if (deleteId) {
        const del = await req("DELETE", `/plans/goals/${deleteId}`);
        record("DELETE /plans/goals/:itemId", del.ok, `status ${del.status}`);
      } else {
        record("DELETE /plans/goals/:itemId", false, "item not found");
      }
    } else {
      record("PATCH /plans/goals/:itemId", false, "edit item not found");
      record("DELETE /plans/goals/:itemId", false, "skipped");
    }
  }

  if (boot.data?.plan && !boot.data.plan.isAudited) {
    const audit = await req("PATCH", `/plans/${MONTH}/audit`);
    record("PATCH /plans/:monthYear/audit", audit.ok, `status ${audit.status}`);
  } else {
    record("PATCH /plans/:monthYear/audit", true, "already audited");
  }

  const expense = await req("POST", "/transactions", {
    planMonthYear: MONTH,
    type: "EXPENSE",
    accountId,
    amount: 500,
    description: "Groceries",
  });
  record("POST /transactions", expense.ok, `status ${expense.status}`);
  const txId = expense.data?.transaction?.id;

  if (accountId2) {
    const transfer = await req("POST", "/transactions/transfer", {
      source_id: accountId,
      destination_id: accountId2,
      amount: 200,
      planMonthYear: MONTH,
    });
    record("POST /transactions/transfer", transfer.ok, `status ${transfer.status}`);
  } else {
    record("POST /transactions/transfer", false, "no dest account");
  }

  if (txId) {
    const update = await req("PUT", `/transactions/${txId}`, {
      amount: 550,
      description: "Groceries (corrected)",
    });
    record("PUT /transactions/:txId", update.ok, `status ${update.status}`);
    const del = await req("DELETE", `/transactions/${txId}`);
    record("DELETE /transactions/:txId", del.ok, `status ${del.status}`);
  } else {
    record("PUT /transactions/:txId", false, "no tx");
    record("DELETE /transactions/:txId", false, "skipped");
  }

  const reconcile = await req("POST", `/accounts/${accountId}/reconcile`, {
    actual_bank_balance: 12000,
  });
  record("POST /accounts/:id/reconcile", reconcile.ok, `status ${reconcile.status}`);

  const rollover = await req("POST", "/engine/rollover", {
    previous_month: PREV,
    new_month: "Jun-2026",
  });
  record(
    "POST /engine/rollover",
    rollover.ok || rollover.status === 409,
    `status ${rollover.status}`,
  );

  const failed = results.filter((r) => !r.passed);
  console.log(`\n--- ${results.length} checks, ${failed.length} failed ---\n`);
  if (failed.length) {
    for (const f of failed) console.log(`  • ${f.name}: ${f.detail}`);
  }
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
