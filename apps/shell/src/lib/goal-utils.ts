import { monthsRemaining } from "./date-utils";

export type HealthStatus = "funded" | "overdue" | "at-risk" | "on-track" | "none";

export type TimePill = {
  label: string;
  mod: "funded" | "overdue" | "at-risk" | "active";
} | null;

export function progressColor(pct: number): string {
  if (pct >= 100) return "var(--pf-color-success)";
  if (pct >= 50) return "#f59e0b";
  return "var(--pf-color-accent)";
}

export function computeHealthStatus(pct: number, targetDate: string | null): HealthStatus {
  if (pct >= 100) return "funded";
  if (!targetDate) return "none";
  const months = monthsRemaining(targetDate);
  if (months < 0) return "overdue";
  if (months <= 2) return "at-risk";
  return "on-track";
}

export function buildTimePill(
  health: HealthStatus,
  months: number | null,
  isComplete: boolean,
): TimePill {
  if (isComplete) return { label: "✅ Funded", mod: "funded" };
  if (health === "overdue") return { label: "🔥 Overdue", mod: "overdue" };
  if (months === null) return null;
  if (months === 0) return { label: "⏱ This month", mod: "at-risk" };
  if (months > 0) return { label: `⏱ ${months} mos`, mod: months <= 2 ? "at-risk" : "active" };
  return null;
}

export function goalUrgencyScore(goal: {
  targetDate: string | null;
  plannedAmount: number;
  targetAmount: number | null;
}): number {
  if (!goal.targetDate) return 3;
  const months = monthsRemaining(goal.targetDate);
  if (months < 0) return 0;
  if (months <= 2) return 1;
  return 2;
}
