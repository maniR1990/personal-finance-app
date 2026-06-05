"use client";

import { useState } from "react";
import { usePlanBootContext } from "../../providers/PlanBootProvider";
import { formatInr } from "../../lib/metrics";
import type { SweepLogEntry } from "../../lib/dashboard-types";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function SweepLogRow({ entry }: { entry: SweepLogEntry }) {
  const [open, setOpen] = useState(false);
  const undone = !!entry.undoneAt;

  return (
    <div className={`pf-sweep-row${undone ? " pf-sweep-row--undone" : ""}`}>
      <div className="pf-sweep-row__summary">
        <span className="pf-sweep-row__date">{formatDate(entry.sweptAt)}</span>
        <span className="pf-sweep-row__amount">{formatInr(entry.totalSwept)}</span>
        <span className="pf-sweep-row__dest">
          → {entry.destinationName ?? "carry-forward pool"}
        </span>
        {undone && (
          <span className="pf-sweep-row__undone-badge">Undone</span>
        )}
        {entry.breakdown.length > 0 && (
          <button
            type="button"
            className="pf-sweep-row__toggle"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            {open ? "Hide" : "Breakdown"} ▾
          </button>
        )}
      </div>

      {open && (
        <table className="pf-sweep-breakdown">
          <thead>
            <tr>
              <th>Item</th>
              <th className="pf-sweep-breakdown__num">Surplus swept</th>
            </tr>
          </thead>
          <tbody>
            {entry.breakdown.map((row) => (
              <tr key={row.itemId}>
                <td>{row.itemName}</td>
                <td className="pf-sweep-breakdown__num">{formatInr(row.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export function SweepHistoryCard() {
  const { data } = usePlanBootContext();
  const logs = data?.plan.sweepLogs ?? [];
  const sorted = [...logs].sort(
    (a, b) => new Date(b.sweptAt).getTime() - new Date(a.sweptAt).getTime(),
  );

  return (
    <div className="pf-sweep-history">
      {sorted.length === 0 ? (
        <p className="pf-sweep-history__empty">No sweeps run this month.</p>
      ) : (
        sorted.map((entry) => <SweepLogRow key={entry.id} entry={entry} />)
      )}
    </div>
  );
}
