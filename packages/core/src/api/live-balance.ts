import type { LiveBalance } from "./goal-contributions";

const ATTENTION_THRESHOLD_DAYS = 45;

// Plain shapes — no Prisma or framework imports in core

interface ContributionRow {
  month: string;           // "YYYY-MM"
  amount: number;          // paise
  type: string;            // "SEEDED" | "MANUAL" | "OPENING_BALANCE"
  status: string;          // "ACTIVE" | "SKIPPED" | "CANCELLED"
  updatedAt: Date;
}

interface LineItemRow {
  actualAmount: number | null | undefined; // RUPEES (existing Float field)
  settledAt: Date | null | undefined;
  status: string | null | undefined;       // "pending" | "settled" | "cancelled" | null
}

interface GoalDetailInput {
  openingBalance: number;          // paise
  openingBalanceSetAt: Date | null | undefined;
}

/**
 * Derives the live balance for a goal from its contribution ledger and expense records.
 *
 * All monetary output values are in paise (Int × 100).
 * lineItem.actualAmount is in RUPEES (existing Float schema) — converted internally.
 * settledAt (not lineItem.date) drives withdrawal inclusion.
 *
 * @param targetAmountPaise - Goal target in paise. When provided, enables isFunded computation.
 */
export function computeLiveBalance(
  detail: GoalDetailInput,
  contributions: ContributionRow[],
  lineItems: LineItemRow[],
  targetAmountPaise?: number,
): LiveBalance {
  const { openingBalance, openingBalanceSetAt } = detail;
  const epochMonth = openingBalanceSetAt ? toMonthString(openingBalanceSetAt) : null;

  const activeContributions = contributions.filter(
    (c) =>
      c.type !== "OPENING_BALANCE" &&
      c.status === "ACTIVE" &&
      (epochMonth === null || c.month > epochMonth),
  );

  const settledItems = lineItems.filter((li) => {
    if (li.status === "cancelled") return false;
    const isSettled =
      li.status === "settled" ||
      // Legacy records: treat actualAmount present as settled
      (li.status == null && li.actualAmount != null && li.actualAmount > 0);
    if (!isSettled) return false;
    if (openingBalanceSetAt == null) return true;
    // settledAt drives inclusion — if missing, assume settled before epoch (exclude)
    return li.settledAt != null && li.settledAt > openingBalanceSetAt;
  });

  const totalContributed = activeContributions.reduce((sum, c) => sum + c.amount, 0);
  // actualAmount is in rupees → convert to paise
  const totalWithdrawn = settledItems.reduce(
    (sum, li) => sum + Math.round((li.actualAmount ?? 0) * 100),
    0,
  );

  const balance = openingBalance + totalContributed - totalWithdrawn;

  const activeMonths = new Set(activeContributions.map((c) => c.month));
  const sortedMonths = [...activeMonths].sort();
  const lastContributionMonth = sortedMonths.at(-1) ?? null;

  const lastUpdatedMs = activeContributions.reduce(
    (max, c) => Math.max(max, c.updatedAt.getTime()),
    0,
  );
  const daysSinceLast =
    lastUpdatedMs > 0 ? (Date.now() - lastUpdatedMs) / (1000 * 60 * 60 * 24) : 0;

  // Only flag attention after an opening balance has been anchored.
  // Before that the goal is being set up and warnings are premature.
  const needsAttention =
    openingBalanceSetAt != null &&
    (activeContributions.length === 0 || daysSinceLast > ATTENTION_THRESHOLD_DAYS);

  const isOverdrawn = balance < 0;
  // isFunded: true only when target is known, balance meets or exceeds it, and not overdrawn
  const isFunded = !isOverdrawn && targetAmountPaise != null && balance >= targetAmountPaise;

  return {
    openingBalance,
    totalContributed,
    totalWithdrawn,
    balance,
    isOverdrawn,
    contributionMonthCount: activeMonths.size,
    lastContributionMonth,
    needsAttention,
    isFunded,
  };
}

function toMonthString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}
