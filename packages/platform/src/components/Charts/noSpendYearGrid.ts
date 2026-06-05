import { leadingPadCount } from "./noSpendUtils";

export type YearSkeletonCell =
  | { kind: "pad" }
  | { kind: "day"; month: number; day: number };

/** Local-length year (handles leap years in local TZ). */
export function daysInYear(year: number): number {
  return Math.round(
    (new Date(year + 1, 0, 1).getTime() - new Date(year, 0, 1).getTime()) /
      86400000,
  );
}

/**
 * Column-major flattened list for CSS **`grid-auto-flow: column`** with
 * **`grid-template-rows: repeat(7, …)`** — fills each **week column** top → bottom:
 * rows are **Monday → Sunday** when `weekStartsOnMonday`; **Sunday → Saturday** otherwise.
 */
export function buildYearHeatmapSkeleton(
  year: number,
  weekStartsOnMonday: boolean,
): { weekCount: number; cells: YearSkeletonCell[] } {
  const nDays = daysInYear(year);
  const dowJan1 = new Date(year, 0, 1).getDay();
  const padStart = weekStartsOnMonday
    ? leadingPadCount(dowJan1, true)
    : dowJan1;
  const total = padStart + nDays;
  const weekCount = Math.ceil(total / 7);

  const cells: YearSkeletonCell[] = [];
  for (let i = 0; i < padStart; i++) {
    cells.push({ kind: "pad" });
  }
  for (let k = 0; k < nDays; k++) {
    const dt = new Date(year, 0, 1 + k);
    cells.push({
      kind: "day",
      month: dt.getMonth() + 1,
      day: dt.getDate(),
    });
  }
  const tail = (7 - (total % 7)) % 7;
  for (let i = 0; i < tail; i++) {
    cells.push({ kind: "pad" });
  }
  return { weekCount, cells };
}

/** Return **seven** `{ year, month, day }` for the anchored week strip. */
export function anchorWeekSevenDays(params: {
  year: number;
  anchorMonth: number;
  anchorDay: number;
  weekStartsOnMonday: boolean;
}): readonly { year: number; month: number; day: number }[] {
  const a = new Date(
    params.year,
    params.anchorMonth - 1,
    params.anchorDay,
  );
  a.setHours(12, 0, 0, 0);

  let startDelta = 0;
  const dow = a.getDay();
  if (params.weekStartsOnMonday) {
    startDelta = dow === 0 ? 6 : dow - 1;
  } else {
    startDelta = dow;
  }

  const out: { year: number; month: number; day: number }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(a.getTime() + (-startDelta + i) * 86400000);
    out.push({
      year: d.getFullYear(),
      month: d.getMonth() + 1,
      day: d.getDate(),
    });
  }
  return out;
}
