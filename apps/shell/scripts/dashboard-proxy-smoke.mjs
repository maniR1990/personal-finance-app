/**
 * Smoke test dashboard API paths through the Next.js shell proxy (:3000).
 * Requires: pnpm dev:stack (API :3333 + shell :3000) and pnpm seed:api
 *
 * Usage: node apps/shell/scripts/dashboard-proxy-smoke.mjs [shellBaseUrl]
 */
const SHELL = process.argv[2] ?? "http://127.0.0.1:3000";
const MONTH = "May-2026";

const results = [];

async function req(method, path, body) {
  const url = `${SHELL}${path}`;
  const init = {
    method,
    headers: { Accept: "application/json" },
  };
  if (body !== undefined) {
    init.headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }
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
  console.log(`\nDashboard proxy smoke → ${SHELL}\n`);

  const health = await req("GET", "/api/health");
  if (!health.ok) {
    record("GET /api/health (via shell)", false, `status ${health.status}`);
    console.log("\nStart stack: pnpm dev:stack\n");
    process.exit(1);
  }
  record("GET /api/health (via shell)", true, `database=${health.data?.database}`);

  const boot = await req("GET", `/api/plans/${MONTH}`);
  record(
    "GET /api/plans/:monthYear",
    boot.ok && boot.data?.plan?.id === MONTH,
    `status ${boot.status}`,
  );

  const history = await req("GET", `/api/plans/history?months=6&through=${MONTH}`);
  record(
    "GET /api/plans/history",
    history.ok && Array.isArray(history.data),
    `points=${history.data?.length ?? 0}`,
  );

  const accounts = await req("GET", "/api/accounts");
  record(
    "GET /api/accounts",
    accounts.ok && Array.isArray(accounts.data),
    `count=${accounts.data?.length ?? 0}`,
  );

  const bank = accounts.data?.find((a) => a.type === "SAVINGS") ?? accounts.data?.[0];
  if (bank?.id) {
    const expense = await req("POST", "/api/transactions", {
      planMonthYear: MONTH,
      type: "EXPENSE",
      accountId: bank.id,
      amount: 10,
      description: "Proxy smoke",
    });
    record("POST /api/transactions", expense.ok, `status ${expense.status}`);
    const txId = expense.data?.transaction?.id;
    if (txId) {
      const del = await req("DELETE", `/api/transactions/${txId}`);
      record("DELETE /api/transactions/:id", del.ok, `status ${del.status}`);
    }
  } else {
    record("POST /api/transactions", false, "no account");
  }

  const failed = results.filter((r) => !r.passed);
  console.log(`\n--- ${results.length} checks, ${failed.length} failed ---\n`);
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
