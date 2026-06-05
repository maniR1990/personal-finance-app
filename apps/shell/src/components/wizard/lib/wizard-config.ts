import type { DashboardCategory } from "../../../lib/dashboard-types";

export type Segment = { label: string; value: number; color: string };

export const DONUT_RADIUS = 68;
export const DONUT_STROKE_WIDTH = 24;

export const STEP_META = [
  {
    icon: "chartPie" as const,
    title: "Fixed Commitments",
    subtitle:
      "Investments, insurance premiums, and subscriptions that auto-debit on the 1st. Confirm and proceed.",
    color: "#a78bfa",
  },
  {
    icon: "wallet" as const,
    title: "Household Essentials",
    subtitle: "Day-to-day living costs for the month. Review your spend plan.",
    color: "#60a5fa",
  },
  {
    icon: "piggyBank" as const,
    title: "Sinking Funds",
    subtitle:
      "Monthly savings toward annual goals — school fees, repairs, vacations, and more.",
    color: "#34d399",
  },
] as const;

export function sumActive(cats: DashboardCategory[]): number {
  const seenNames = new Set<string>();
  return cats
    .flatMap((c) => c.items)
    .filter((i) => i.status === "ACTIVE")
    .filter((i) => {
      const k = i.name.toLowerCase().trim();
      if (seenNames.has(k)) return false;
      seenNames.add(k);
      return true;
    })
    .reduce((s, i) => s + i.plannedAmount, 0);
}
