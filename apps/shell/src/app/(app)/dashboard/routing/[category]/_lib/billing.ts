import type { BillingFrequency, BillingSchedule } from "@personalfinance/core";

export const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export type Month = (typeof MONTHS)[number];

export function defaultSchedule(frequency: BillingFrequency): BillingSchedule {
  return {
    frequency,
    dayOfMonth: 1,
    anchorMonth: null,
    billingAmount: 0,
    isAutoDebit: false,
    gracePeriodDays: 0,
  };
}

/** For HALF_YEARLY: returns the name of the paired month (e.g. Jun → "Dec"). */
export function pairedHalfYearlyMonth(anchorMonth: number): Month {
  return MONTHS[((anchorMonth + 5) % 12)];
}
