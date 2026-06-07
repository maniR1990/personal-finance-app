import type { DashboardTransaction } from "./dashboard-types";

/**
 * Returns a map from budget item ID → the ID of the most recent transaction
 * that was linked to it in this plan month.
 *
 * Use `.has(itemId)` to derive PAID status; use `.get(itemId)` to find the
 * transaction to delete when the user undoes a payment from the calendar.
 *
 * "Most recent" is determined by `createdAt` ISO string comparison, which
 * avoids a Date parse on every iteration while remaining correct for
 * ISO-8601 strings (lexicographic ≡ chronological).
 */
export function computePaymentMap(
  transactions: DashboardTransaction[],
): Map<string, string> {
  const map = new Map<string, { txId: string; createdAt: string }>();
  for (const tx of transactions) {
    if (!tx.budgetItemId) continue;
    const existing = map.get(tx.budgetItemId);
    if (!existing || tx.createdAt > existing.createdAt) {
      map.set(tx.budgetItemId, { txId: tx.id, createdAt: tx.createdAt });
    }
  }
  // Expose only txId — callers never need createdAt.
  return new Map([...map.entries()].map(([k, v]) => [k, v.txId]));
}
