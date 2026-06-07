const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Parse plan id `May-2026` to month start. */
export function parsePlanMonthYear(value: string): Date | null {
  const match = /^([A-Za-z]+)-(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const name = match[1].toLowerCase();
  const monthIndex = MONTH_SHORT.findIndex((m) => m.toLowerCase() === name.slice(0, 3));
  if (monthIndex < 0) {
    const full = new Date(`${match[1]} 1, ${match[2]}`);
    return Number.isNaN(full.getTime()) ? null : new Date(full.getFullYear(), full.getMonth(), 1);
  }
  return new Date(Number(match[2]), monthIndex, 1);
}

export function comparePlanMonthYear(a: string, b: string): number {
  const da = parsePlanMonthYear(a);
  const db = parsePlanMonthYear(b);
  if (!da && !db) return a.localeCompare(b);
  if (!da) return -1;
  if (!db) return 1;
  return da.getTime() - db.getTime();
}

/**
 * Convert a plan ID like "May-2026" to a canonical contribution month key "2026-05".
 * Returns null if the plan ID cannot be parsed.
 */
export function planIdToMonthString(planId: string): string | null {
  const date = parsePlanMonthYear(planId);
  if (!date) return null;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatPlanMonthLabel(monthYear: string): string {
  const date = parsePlanMonthYear(monthYear);
  if (!date) return monthYear;
  const mon = MONTH_SHORT[date.getMonth()];
  const yr = String(date.getFullYear()).slice(-2);
  return `${mon} '${yr}`;
}
