import { describe, it, expect } from "vitest";
import { computeMonthRemainingMetrics } from "../month-remaining-metrics";
import type { PlanBootResponse } from "../dashboard-types";

// Minimal boot fixture — only the fields the function touches.
function makeBoot(overrides: {
  totalIncome?: number;
  totalExpense?: number;
  transactions?: PlanBootResponse["plan"]["transactions"];
  categories?: PlanBootResponse["plan"]["categories"];
}): PlanBootResponse {
  return {
    plan: {
      id: "plan-test",
      totalIncome: overrides.totalIncome ?? 250_000,
      totalExpense: overrides.totalExpense ?? 150_000,
      isAudited: false,
      categories: overrides.categories ?? [],
      transactions: overrides.transactions ?? [],
      sweepLogs: [],
    },
    accounts: [],
    categoryDefaults: {},
    trackedGoalItemIds: [],
  };
}

// ── Day / month helpers ───────────────────────────────────────────────────────

describe("daysElapsed + daysInMonth", () => {
  it("uses today.getDate() as daysElapsed", () => {
    const june6 = new Date(2026, 5, 6); // Jun 6 2026
    const m = computeMonthRemainingMetrics(makeBoot({}), june6);
    expect(m.daysElapsed).toBe(6);
  });

  it("counts 30 days for June", () => {
    const june6 = new Date(2026, 5, 6);
    const m = computeMonthRemainingMetrics(makeBoot({}), june6);
    expect(m.daysInMonth).toBe(30);
  });

  it("counts 31 days for January", () => {
    const jan15 = new Date(2026, 0, 15);
    const m = computeMonthRemainingMetrics(makeBoot({}), jan15);
    expect(m.daysInMonth).toBe(31);
  });

  it("counts 28 days for February in a non-leap year", () => {
    const feb10 = new Date(2025, 1, 10);
    const m = computeMonthRemainingMetrics(makeBoot({}), feb10);
    expect(m.daysInMonth).toBe(28);
  });

  it("counts 29 days for February in a leap year (2024)", () => {
    const feb10 = new Date(2024, 1, 10);
    const m = computeMonthRemainingMetrics(makeBoot({}), feb10);
    expect(m.daysInMonth).toBe(29);
  });
});

// ── toDateBalance ─────────────────────────────────────────────────────────────

describe("toDateBalance", () => {
  it("is 0 when there are no transactions", () => {
    const m = computeMonthRemainingMetrics(makeBoot({ transactions: [] }));
    expect(m.toDateBalance).toBe(0);
  });

  it("is positive when income received exceeds expenses paid", () => {
    const m = computeMonthRemainingMetrics(
      makeBoot({
        transactions: [
          { id: "t1", type: "INCOME", amount: 50_000, sourceAccountId: null, destinationAccountId: "a1", planMonthYear: "Jun-2026", budgetItemId: null, budgetCategoryId: null, expenseGroupId: null, description: "Salary", entryDate: "2026-06-01", createdAt: "2026-06-01T00:00:00Z" },
          { id: "t2", type: "EXPENSE", amount: 1_688, sourceAccountId: "a1", destinationAccountId: null, planMonthYear: "Jun-2026", budgetItemId: null, budgetCategoryId: null, expenseGroupId: null, description: "Bill", entryDate: "2026-06-06", createdAt: "2026-06-06T00:00:00Z" },
        ],
      }),
    );
    expect(m.toDateBalance).toBe(48_312);
  });

  it("is negative when expenses exceed income received — the screenshot scenario", () => {
    // Day 6: no salary logged yet, spent ₹1,688 → toDateBalance = −₹1,688
    const m = computeMonthRemainingMetrics(
      makeBoot({
        transactions: [
          { id: "t1", type: "EXPENSE", amount: 1_688, sourceAccountId: "a1", destinationAccountId: null, planMonthYear: "Jun-2026", budgetItemId: null, budgetCategoryId: null, expenseGroupId: null, description: "Internet", entryDate: "2026-06-05", createdAt: "2026-06-05T00:00:00Z" },
        ],
      }),
    );
    expect(m.toDateBalance).toBe(-1_688);
  });

  it("ignores TRANSFER transactions (not INCOME or EXPENSE)", () => {
    const m = computeMonthRemainingMetrics(
      makeBoot({
        transactions: [
          { id: "t1", type: "TRANSFER" as "INCOME", amount: 10_000, sourceAccountId: "a1", destinationAccountId: "a2", planMonthYear: "Jun-2026", budgetItemId: null, budgetCategoryId: null, expenseGroupId: null, description: "Transfer", entryDate: "2026-06-01", createdAt: "2026-06-01T00:00:00Z" },
        ],
      }),
    );
    expect(m.toDateBalance).toBe(0);
  });
});

// ── fullMonthBalance ──────────────────────────────────────────────────────────

describe("fullMonthBalance", () => {
  it("is positive when income plan exceeds expenses (surplus)", () => {
    const m = computeMonthRemainingMetrics(makeBoot({ totalIncome: 250_000, totalExpense: 150_000 }));
    expect(m.fullMonthBalance).toBe(100_000);
  });

  it("is negative when expense plan exceeds income (deficit) — the screenshot scenario", () => {
    // ₹2,50,000 income vs ₹3,41,433 expense → −₹91,433
    const m = computeMonthRemainingMetrics(makeBoot({ totalIncome: 250_000, totalExpense: 341_433 }));
    expect(m.fullMonthBalance).toBe(-91_433);
  });

  it("is zero when income exactly matches expenses", () => {
    const m = computeMonthRemainingMetrics(makeBoot({ totalIncome: 100_000, totalExpense: 100_000 }));
    expect(m.fullMonthBalance).toBe(0);
  });
});

// ── investmentTotal ───────────────────────────────────────────────────────────

describe("investmentTotal", () => {
  it("is 0 when there are no categories", () => {
    const m = computeMonthRemainingMetrics(makeBoot({ categories: [] }));
    expect(m.investmentTotal).toBe(0);
  });

  it("sums ACTIVE items across INVESTMENT categories only", () => {
    const m = computeMonthRemainingMetrics(
      makeBoot({
        categories: [
          {
            id: "c1", name: "Investments", type: "INVESTMENT", carryForwardBalance: 0,
            items: [
              { id: "i1", name: "SIP A", plannedAmount: 80_000, status: "ACTIVE", frequency: "MONTHLY", isAuto: true, targetAmount: null, targetDate: null, currentAmount: null, notes: null, expenseGroups: [], billingSchedule: null, fundedByAccountId: null },
              { id: "i2", name: "SIP B", plannedAmount: 40_000, status: "ACTIVE", frequency: "MONTHLY", isAuto: true, targetAmount: null, targetDate: null, currentAmount: null, notes: null, expenseGroups: [], billingSchedule: null, fundedByAccountId: null },
            ],
          },
          {
            id: "c2", name: "Household", type: "EXPENSE", carryForwardBalance: 0,
            items: [
              { id: "i3", name: "Rent", plannedAmount: 30_000, status: "ACTIVE", frequency: "MONTHLY", isAuto: false, targetAmount: null, targetDate: null, currentAmount: null, notes: null, expenseGroups: [], billingSchedule: null, fundedByAccountId: null },
            ],
          },
        ],
      }),
    );
    expect(m.investmentTotal).toBe(120_000); // 80k + 40k — Rent excluded
  });

  it("excludes INVESTMENT items with non-ACTIVE status", () => {
    const m = computeMonthRemainingMetrics(
      makeBoot({
        categories: [
          {
            id: "c1", name: "Investments", type: "INVESTMENT", carryForwardBalance: 0,
            items: [
              { id: "i1", name: "Active SIP", plannedAmount: 50_000, status: "ACTIVE", frequency: "MONTHLY", isAuto: true, targetAmount: null, targetDate: null, currentAmount: null, notes: null, expenseGroups: [], billingSchedule: null, fundedByAccountId: null },
              { id: "i2", name: "Paused SIP", plannedAmount: 20_000, status: "PAUSED" as "ACTIVE", frequency: "MONTHLY", isAuto: true, targetAmount: null, targetDate: null, currentAmount: null, notes: null, expenseGroups: [], billingSchedule: null, fundedByAccountId: null },
            ],
          },
        ],
      }),
    );
    expect(m.investmentTotal).toBe(50_000); // only active SIP counted
  });
});
