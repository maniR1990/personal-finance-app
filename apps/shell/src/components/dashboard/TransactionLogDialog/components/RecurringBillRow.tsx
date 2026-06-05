"use client";

import type { TxType, CascadeOption } from "../lib/types";
import { RECURRING_DAY_MAX } from "../lib/constants";

type Props = {
  type: TxType;
  tier2: CascadeOption | null;
  saveAsRecurring: boolean;
  setSaveAsRecurring: (v: boolean) => void;
  recurringDay: number;
  setRecurringDay: (v: number) => void;
};

export function RecurringBillRow({
  type,
  tier2,
  saveAsRecurring,
  setSaveAsRecurring,
  recurringDay,
  setRecurringDay,
}: Props) {
  if (type === "INCOME" || !tier2) return null;
  return (
    <div className="pf-tld__recurring-row">
      <label className="pf-tld__recurring-label">
        <input
          type="checkbox"
          checked={saveAsRecurring}
          onChange={(e) => setSaveAsRecurring(e.target.checked)}
        />
        Save as Recurring Bill
      </label>
      {saveAsRecurring && (
        <select
          className="pf-tld__recurring-day"
          value={recurringDay}
          onChange={(e) => setRecurringDay(Number(e.target.value))}
        >
          {Array.from({ length: RECURRING_DAY_MAX }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              Day {String(d).padStart(2, "0")}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
