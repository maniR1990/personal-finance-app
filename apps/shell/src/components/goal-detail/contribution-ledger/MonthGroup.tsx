"use client";

import { formatInr } from "../../../lib/metrics";
import type { GoalContribution } from "../types";
import { ContributionRow } from "./ContributionRow";

interface Props {
  month: string;  // "YYYY-MM"
  contributions: GoalContribution[];
  onUpdate: (
    id: string,
    patch: { amount?: number; status?: "ACTIVE" | "SKIPPED" | "CANCELLED"; note?: string | null },
    updatedAt: string,
  ) => Promise<void>;
}

function formatMonthLabel(month: string): string {
  const [y, m] = month.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
    year:  "numeric",
  });
}

export function MonthGroup({ month, contributions, onUpdate }: Props) {
  const total = contributions.reduce((sum, c) => sum + (c.status === "SKIPPED" ? 0 : c.amount), 0);
  const showSubtotal = contributions.length > 1;

  return (
    <div className="pf-contrib-month-group">
      <div className="pf-contrib-month-header">
        <span className="pf-contrib-month-header__label">{formatMonthLabel(month)}</span>
        {showSubtotal && (
          <span className="pf-contrib-month-header__total">
            {formatInr(Math.floor(total / 100))}
          </span>
        )}
      </div>

      {contributions.map((c) => (
        <ContributionRow key={c.id} contribution={c} onUpdate={onUpdate} />
      ))}
    </div>
  );
}
