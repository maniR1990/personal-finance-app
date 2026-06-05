import type { ReactNode } from "react";

/** One slice for the “Where Did It Go?” donut. */
export type DonutChartSlice = {
  /** Display name (shown in tooltip). */
  label: string;
  /** Spend amount in ₹ (or your currency). */
  actual: number;
  /** Stable key for coloring. */
  id?: string;
};

export type BudgetBarRow = {
  /** Category name (shown left). */
  category: string;
  planned: number;
  actual: number;
};

export type LifestyleCreepPoint = {
  /** Month label (e.g. "Jan"). */
  month: string;
  /** Total expense for that month. */
  expense: number;
};

export interface WhereDidItGoChartProps {
  /** Top category slices — values should reflect actual ₹. */
  data: DonutChartSlice[];
  /** Fired when user clicks a slice (uses slice `id` when set, else label). */
  onSliceSelect?: (sliceId: string) => void;
  /** Center headline (e.g. “Total spent”). */
  centerLabel?: string;
  /** Formatted currency for center + tooltips — default uses INR-style. */
  formatCurrency?: (amount: number) => string;
  className?: string;
  /** Optional title above chart. */
  title?: ReactNode;
  /** Passed to Recharts `innerRadius` / `outerRadius` (e.g. `"68%"`). */
  innerRadiusRatio?: string | number;
  outerRadiusRatio?: string | number;
}

export interface BudgetVarianceChartProps {
  rows: BudgetBarRow[];
  formatCurrency?: (amount: number) => string;
  className?: string;
  title?: ReactNode;
  /** Accessible hint for each bar track */
  barTrackLabel?: string;
}

export interface LifestyleCreepChartProps {
  points: LifestyleCreepPoint[];
  formatCurrency?: (amount: number) => string;
  className?: string;
  title?: ReactNode;
  /** Tooltip label for Y value */
  tooltipValueLabel?: string;
}

/** Cash flow Sankey — single source splitting into labelled flows. */
export type CashFlowOutflow = {
  label: string;
  /** Flow size (₹) */
  value: number;
};

export interface CashFlowRiverChartProps {
  /** Left node title (e.g. “Total Income”) */
  sourceLabel: string;
  outflows: readonly CashFlowOutflow[];
  formatCurrency?: (amount: number) => string;
  className?: string;
  title?: ReactNode;
  /** Chart pixel height inside responsive container */
  height?: number;
}

/** Heatmap tone per day — discretionary / budget gamification grid. */
export type NoSpendHeatmapState =
  | "noSpend"
  | "withinBudget"
  | "overBudget";

export interface NoSpendHeatmapDay {
  /** 1-based calendar day within the month */
  day: number;
  state: NoSpendHeatmapState;
}

/** Use with `variant: "year"` / `"week"`. Pass `year` on each point when the range can cross calendar years. */
export interface NoSpendHeatmapCalendarDay {
  month: number;
  day: number;
  state: NoSpendHeatmapState;
  year?: number;
}

export interface NoSpendHeatmapBaseProps {
  className?: string;
  /** When false, weekday labels are omitted (month + optional year row strips). Default true when applicable. */
  showWeekDayHeaders?: boolean;
  /** Abbrev weekday labels (Monday-first order). Defaults Mo–Su. */
  weekDayLabels?: readonly string[];
  weekStartsOnMonday?: boolean;
  title?: ReactNode;
  legend?: boolean;
}

/** One calendar month laid out week-by-week — classic wall calendar orientation. */
export interface NoSpendHeatmapMonthProps extends NoSpendHeatmapBaseProps {
  variant?: "month";
  year: number;
  /** Calendar month **1–12** */
  month: number;
  days: readonly NoSpendHeatmapDay[];
}

/** Full Gregorian year laid out GitHub-contribution-style: **weeks horizontally × weekdays vertically**. */
export interface NoSpendHeatmapYearProps extends NoSpendHeatmapBaseProps {
  variant: "year";
  year: number;
  days: readonly NoSpendHeatmapCalendarDay[];
}

/**
 * A single ISO-style **calendar week**, anchored by any `{ year, anchorMonth, anchorDay }`.
 * Weeks always render **seven cells** (`weekStartsOnMonday` controls which weekday is column 1).
 */
export interface NoSpendHeatmapWeekProps extends NoSpendHeatmapBaseProps {
  variant: "week";
  year: number;
  /** Month (1–12) of **any calendar date** falling in the rendered week */
  anchorMonth: number;
  /** Day-of-month **1–31** paired with anchorMonth */
  anchorDay: number;
  days: readonly NoSpendHeatmapCalendarDay[];
}

export type NoSpendHeatmapProps =
  | NoSpendHeatmapMonthProps
  | NoSpendHeatmapYearProps
  | NoSpendHeatmapWeekProps;

export interface SparklineProps {
  /** Series values (typically oldest → newest) */
  values: readonly number[];
  width?: number;
  height?: number;
  className?: string;
}
