import { format, isValid, parse, startOfDay, startOfMonth } from "date-fns";

export const MONTH_SHORT = [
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

/** API plan id: `May-2026` */
export function toPlanMonthYear(date: Date): string {
  return `${MONTH_SHORT[date.getMonth()]}-${date.getFullYear()}`;
}

export function fromPlanMonthYear(value: string): Date | null {
  const match = /^([A-Za-z]{3})-(\d{4})$/.exec(value.trim());
  if (!match) return null;
  const monthIndex = MONTH_SHORT.findIndex(
    (label) => label.toLowerCase() === match[1].toLowerCase(),
  );
  if (monthIndex < 0) return null;
  return startOfMonth(new Date(Number(match[2]), monthIndex, 1));
}

export function formatGlobalMonthLabel(date: Date, locale = "en-IN"): string {
  return new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
    date,
  );
}

export function formatLedgerDateInput(date: Date): string {
  return format(date, "dd/MM/yyyy");
}

export function startOfMonthDate(date: Date): Date {
  return startOfMonth(date);
}

export function normalizeDay(date: Date): Date {
  return startOfDay(date);
}

function isRealDate(date: Date): boolean {
  return isValid(date);
}

/**
 * Parse power-user ledger input: `17/05`, `17/05/2026`, `17-05-26`.
 * Day-first (en-IN style).
 */
export function parseTypedLedgerDate(
  raw: string,
  options?: { referenceYear?: number; referenceDate?: Date },
): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const refYear =
    options?.referenceYear ??
    options?.referenceDate?.getFullYear() ??
    new Date().getFullYear();

  const full = trimmed.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);
  if (full) {
    const day = Number(full[1]);
    const month = Number(full[2]);
    let year = Number(full[3]);
    if (year < 100) year += 2000;
    const parsed = new Date(year, month - 1, day);
    return isRealDate(parsed) &&
      parsed.getDate() === day &&
      parsed.getMonth() === month - 1
      ? normalizeDay(parsed)
      : null;
  }

  const short = trimmed.match(/^(\d{1,2})[/.-](\d{1,2})$/);
  if (short) {
    const day = Number(short[1]);
    const month = Number(short[2]);
    const parsed = new Date(refYear, month - 1, day);
    return isRealDate(parsed) &&
      parsed.getDate() === day &&
      parsed.getMonth() === month - 1
      ? normalizeDay(parsed)
      : null;
  }

  const patterns = ["dd/MM/yyyy", "d/M/yyyy", "dd-MM-yyyy", "yyyy-MM-dd"];
  for (const pattern of patterns) {
    const parsed = parse(trimmed, pattern, options?.referenceDate ?? new Date());
    if (isRealDate(parsed)) return normalizeDay(parsed);
  }

  return null;
}

export function clampDate(date: Date, min?: Date, max?: Date): Date {
  const day = normalizeDay(date).getTime();
  if (min && day < normalizeDay(min).getTime()) return normalizeDay(min);
  if (max && day > normalizeDay(max).getTime()) return normalizeDay(max);
  return normalizeDay(date);
}
