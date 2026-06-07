export type CalendarChipState = "paid" | "pay" | "none";

/**
 * Determines which interactive chip to render on a calendar item.
 *
 * "pay"  — unpaid item; user can click to log payment (manual or auto-debit).
 * "paid" — item has a linked transaction; user can click to undo.
 * "none" — an inline form is already open; chip is suppressed.
 *
 * isAutoDebit is intentionally absent: the payment origin (bank pull vs. manual)
 * does not affect whether the user can track the payment in the calendar.
 */
export function calendarChipState(opts: {
  isPaid: boolean;
  isUndoing: boolean;
  isPaying: boolean;
}): CalendarChipState {
  const { isPaid, isUndoing, isPaying } = opts;
  if (isPaid && !isUndoing) return "paid";
  if (!isPaying && !isUndoing) return "pay";
  return "none";
}
