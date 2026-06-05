/** Days in calendar month (`month`: 1–12). */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** Leading empty cells Monday-first (`Date`: Sun=0). */
export function leadingPadCount(dayOneWeekDay: number, mondayFirst: boolean) {
  if (!mondayFirst) return dayOneWeekDay;
  return (dayOneWeekDay + 6) % 7;
}

/** Stable key for `(year, month, day)` heatmap lookups. */
export function fullDateKey(year: number, month: number, day: number): string {
  return `${year}-${month}-${day}`;
}
