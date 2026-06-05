import type { BillingSchedule } from "@personalfinance/core";
import type { DashboardBudgetItem, DashboardCategory } from "./dashboard-types";

export type UpcomingObligation = {
  item: DashboardBudgetItem;
  categoryName: string;
  daysUntilDue: number;
  /** The actual cash-out amount for this specific occurrence. */
  billingAmount: number;
};

/**
 * Returns true when a billing schedule has a due occurrence in the given calendar month.
 * currentMonth is 1-based (Jan = 1).
 */
function isDueThisMonth(s: BillingSchedule, currentMonth: number): boolean {
  const anchor = s.anchorMonth;
  switch (s.frequency) {
    case "MONTHLY":
      return true;
    case "EVERY_TWO_MONTHS":
      return anchor != null && (currentMonth - anchor + 12) % 2 === 0;
    case "QUARTERLY":
      return anchor != null && (currentMonth - anchor + 12) % 3 === 0;
    case "HALF_YEARLY":
      return (
        anchor != null &&
        (currentMonth === anchor || currentMonth === ((anchor + 5) % 12) + 1)
      );
    case "ANNUAL":
      return anchor != null && currentMonth === anchor;
    default:
      return false;
  }
}

/**
 * Returns the due day(s) within the current month for the given schedule.
 * Returns [] when the frequency means no occurrence this month.
 */
export function getDueDaysThisMonth(s: BillingSchedule, currentMonth: number): number[] {
  if (!isDueThisMonth(s, currentMonth)) return [];
  return [s.dayOfMonth];
}

export function getUpcomingObligations(
  categories: DashboardCategory[],
  daysWindow: number,
): UpcomingObligation[] {
  const today = new Date();
  const todayDay = today.getDate();
  const currentMonth = today.getMonth() + 1; // 1-based
  const results: UpcomingObligation[] = [];

  for (const cat of categories) {
    for (const item of cat.items) {
      const s = item.billingSchedule;
      if (s == null) continue;
      if (item.status !== null && item.status !== undefined && item.status !== "ACTIVE") continue;

      for (const dueDay of getDueDaysThisMonth(s, currentMonth)) {
        const daysUntilDue = dueDay - todayDay;
        if (daysUntilDue >= 0 && daysUntilDue <= daysWindow) {
          results.push({
            item,
            categoryName: cat.name,
            daysUntilDue,
            billingAmount: s.billingAmount,
          });
        }
      }
    }
  }

  return results.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
}

export function calculateRequiredMonthlyGoalPace(
  targetAmount: number,
  currentAmount: number,
  deadlineIso: string,
): number | null {
  const now = new Date();
  const parts = deadlineIso.slice(0, 7).split("-").map(Number);
  const deadlineYear = parts[0] ?? now.getFullYear();
  const deadlineMonth = (parts[1] ?? 1) - 1;
  const monthsLeft =
    (deadlineYear - now.getFullYear()) * 12 + (deadlineMonth - now.getMonth());
  if (monthsLeft <= 0) return null;
  const remaining = targetAmount - currentAmount;
  if (remaining <= 0) return null;
  return Math.ceil(remaining / monthsLeft);
}
