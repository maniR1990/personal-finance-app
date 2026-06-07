/**
 * Unit tests for computeLiveBalance — Phase 4 scope.
 *
 * These tests are written against the Phase 4 signature:
 *   computeLiveBalance(detail, contributions, lineItems, targetAmountPaise)
 *
 * Run: pnpm test (nx run core:test)
 */
import { describe, it, expect } from "vitest";
import { computeLiveBalance } from "./live-balance";

// ─── helpers ──────────────────────────────────────────────────────────────────

const NOW = new Date("2026-06-01T00:00:00.000Z");

function contrib(
  month: string,
  amount: number,
  opts: Partial<{
    type: string;
    status: string;
    isEdited: boolean;
    updatedAt: Date;
  }> = {},
) {
  return {
    month,
    amount,
    type: opts.type ?? "SEEDED",
    status: opts.status ?? "ACTIVE",
    isEdited: opts.isEdited ?? false,
    updatedAt: opts.updatedAt ?? NOW,
  };
}

function lineItem(
  actualAmount: number | null,
  opts: Partial<{ status: string; settledAt: Date }> = {},
) {
  return {
    actualAmount,
    status: opts.status ?? (actualAmount != null ? "settled" : "pending"),
    settledAt: opts.settledAt ?? (actualAmount != null ? NOW : null),
  };
}

const EPOCH_DATE = new Date("2026-01-01T00:00:00.000Z");
const BASE_DETAIL = {
  openingBalance: 0,
  openingBalanceSetAt: null as Date | null,
};

// ─── Phase 3 regression: core accounting ──────────────────────────────────────

describe("computeLiveBalance — core accounting (Phase 3 regression)", () => {
  it("returns zeroed balance when no opening balance is set", () => {
    const lb = computeLiveBalance(BASE_DETAIL, [], []);
    expect(lb.balance).toBe(0);
    expect(lb.totalContributed).toBe(0);
    expect(lb.totalWithdrawn).toBe(0);
    expect(lb.isOverdrawn).toBe(false);
    expect(lb.needsAttention).toBe(false); // Fix 2: no attention without epoch
  });

  it("excludes the epoch month contribution from active total", () => {
    // Opening balance set in Jan; seeded contribution also in Jan → excluded
    const detail = { openingBalance: 10_000_00, openingBalanceSetAt: EPOCH_DATE };
    const contribs = [
      contrib("2026-01", 5_000_00), // same month as epoch → EXCLUDED
      contrib("2026-02", 3_000_00), // post-epoch → included
    ];
    const lb = computeLiveBalance(detail, contribs, []);
    expect(lb.totalContributed).toBe(3_000_00);
    expect(lb.balance).toBe(13_000_00); // 100k + 30k opening + 3k contrib
  });

  it("deducts settled line-items settled after epoch", () => {
    const detail = { openingBalance: 50_000_00, openingBalanceSetAt: EPOCH_DATE };
    const items = [
      lineItem(10_000, { settledAt: new Date("2026-02-15T00:00:00.000Z") }), // 10k rupees = 10_000_00 paise
    ];
    const lb = computeLiveBalance(detail, [], items);
    expect(lb.totalWithdrawn).toBe(10_000_00);
    expect(lb.balance).toBe(40_000_00);
  });

  it("does not deduct line-items settled before epoch", () => {
    const detail = { openingBalance: 50_000_00, openingBalanceSetAt: EPOCH_DATE };
    const items = [
      lineItem(10_000, { settledAt: new Date("2025-12-15T00:00:00.000Z") }), // before epoch
    ];
    const lb = computeLiveBalance(detail, [], items);
    expect(lb.totalWithdrawn).toBe(0);
    expect(lb.balance).toBe(50_000_00);
  });

  it("treats SKIPPED contributions as zero, not counted toward monthCount", () => {
    const detail = { openingBalance: 0, openingBalanceSetAt: EPOCH_DATE };
    const contribs = [
      contrib("2026-02", 5_000_00),
      contrib("2026-03", 0, { status: "SKIPPED" }),
    ];
    const lb = computeLiveBalance(detail, contribs, []);
    expect(lb.totalContributed).toBe(5_000_00);
    expect(lb.contributionMonthCount).toBe(1); // only active months
  });

  it("sets isOverdrawn when balance is negative", () => {
    const detail = { openingBalance: 1_000_00, openingBalanceSetAt: EPOCH_DATE };
    const items = [lineItem(50_000, { settledAt: NOW })]; // 50k rupees, way over opening
    const lb = computeLiveBalance(detail, [], items);
    expect(lb.isOverdrawn).toBe(true);
    expect(lb.balance).toBeLessThan(0);
  });

  it("does not flag needsAttention before opening balance is anchored (Fix 2)", () => {
    // Brand-new goal: no opening balance, no contributions
    const lb = computeLiveBalance(BASE_DETAIL, [], []);
    expect(lb.needsAttention).toBe(false);
  });

  it("flags needsAttention after opening balance set with no contributions", () => {
    const detail = { openingBalance: 10_000_00, openingBalanceSetAt: EPOCH_DATE };
    const lb = computeLiveBalance(detail, [], []);
    expect(lb.needsAttention).toBe(true);
  });
});

// ─── Phase 4: isFunded ────────────────────────────────────────────────────────

describe("computeLiveBalance — isFunded (Phase 4)", () => {
  it("isFunded is false when balance < target", () => {
    const detail = { openingBalance: 40_000_00, openingBalanceSetAt: EPOCH_DATE };
    const TARGET_PAISE = 100_000_00; // ₹1,00,000
    const lb = computeLiveBalance(detail, [], [], TARGET_PAISE);
    expect(lb.isFunded).toBe(false);
  });

  it("isFunded is true when balance equals target exactly", () => {
    const detail = { openingBalance: 100_000_00, openingBalanceSetAt: EPOCH_DATE };
    const TARGET_PAISE = 100_000_00;
    const lb = computeLiveBalance(detail, [], [], TARGET_PAISE);
    expect(lb.isFunded).toBe(true);
  });

  it("isFunded is true when balance exceeds target (over-funded)", () => {
    const detail = { openingBalance: 0, openingBalanceSetAt: EPOCH_DATE };
    const TARGET_PAISE = 50_000_00;
    const contribs = [contrib("2026-02", 60_000_00)]; // 60k > 50k target
    const lb = computeLiveBalance(detail, contribs, [], TARGET_PAISE);
    expect(lb.isFunded).toBe(true);
  });

  it("isFunded considers withdrawals — funded goal that spent goes back below target", () => {
    const detail = { openingBalance: 100_000_00, openingBalanceSetAt: EPOCH_DATE };
    const TARGET_PAISE = 100_000_00;
    const items = [lineItem(5_000, { settledAt: NOW })]; // ₹5,000 withdrawal
    const lb = computeLiveBalance(detail, [], items, TARGET_PAISE);
    expect(lb.balance).toBe(95_000_00);
    expect(lb.isFunded).toBe(false); // balance dipped below target after withdrawal
  });

  it("isFunded is false when targetAmount is not provided (no target set)", () => {
    const detail = { openingBalance: 999_999_00, openingBalanceSetAt: EPOCH_DATE };
    const lb = computeLiveBalance(detail, [], []); // no target
    expect(lb.isFunded).toBe(false);
  });

  it("isFunded is false when balance is overdrawn regardless of target", () => {
    const detail = { openingBalance: 10_000_00, openingBalanceSetAt: EPOCH_DATE };
    const TARGET_PAISE = 1_00; // ₹1 target (trivially small)
    const items = [lineItem(50_000, { settledAt: NOW })]; // massive withdrawal
    const lb = computeLiveBalance(detail, [], items, TARGET_PAISE);
    expect(lb.isOverdrawn).toBe(true);
    expect(lb.isFunded).toBe(false); // overdrawn cannot be funded
  });

  it("isFunded reflects contributions accumulated over multiple months", () => {
    const detail = { openingBalance: 0, openingBalanceSetAt: EPOCH_DATE };
    const TARGET_PAISE = 36_000_00; // ₹36,000
    const contribs = [
      contrib("2026-02", 12_000_00),
      contrib("2026-03", 12_000_00),
      contrib("2026-04", 12_000_00),
    ];
    const lb = computeLiveBalance(detail, contribs, [], TARGET_PAISE);
    expect(lb.totalContributed).toBe(36_000_00);
    expect(lb.isFunded).toBe(true);
  });
});

// ─── Phase 4: fundedAt persistence (API contract) ────────────────────────────
// These scenarios describe what the API must enforce (tested in e2e suite).
// Kept here as readable specs for the implementation contract.

describe("isFunded → fundedAt persistence contract (Phase 4 spec)", () => {
  /**
   * When computeLiveBalance returns isFunded=true for the first time,
   * the API must:
   *   1. Set GoalDetail.fundedAt = now() (one-time, never overwritten)
   *   2. Subsequent GETs still show fundedAt even if balance later dips
   *
   * Tested in: apps/api/test/goal-detail-phase4.e2e.test.ts
   */
  it("is a contract test — see goal-detail-phase4.e2e.test.ts", () => {
    expect(true).toBe(true); // placeholder
  });
});
