"use client";

import { LedgerDatePicker } from "@personalfinance/platform";
import { DAY_ABBR, MONTH_ABBR, RECENT_DAYS_COUNT } from "../lib/constants";
import { buildRecentDays } from "../lib/utils";

type Props = {
  selectedDate: Date;
  setSelectedDate: (d: Date) => void;
};

export function DateStrip({ selectedDate, setSelectedDate }: Props) {
  const recentDays = buildRecentDays(RECENT_DAYS_COUNT);
  const recentDayTimes = new Set(recentDays.map((d) => d.getTime()));
  const isCustomDate = !recentDayTimes.has(selectedDate.getTime());

  return (
    <div className="pf-tld__date-strip">
      {recentDays.map((d, i) => {
        const isSelected = d.getTime() === selectedDate.getTime();
        const label = i === 0 ? "Today" : `${DAY_ABBR[d.getDay()]}, ${d.getDate()}`;
        return (
          <button
            key={i}
            type="button"
            className={`pf-tld__date-day${isSelected ? " pf-tld__date-day--active" : ""}`}
            onClick={() => setSelectedDate(d)}
          >
            {label}
          </button>
        );
      })}
      {isCustomDate && (
        <button type="button" className="pf-tld__date-day pf-tld__date-day--active">
          {selectedDate.getDate()} {MONTH_ABBR[selectedDate.getMonth()]}
        </button>
      )}
      <LedgerDatePicker
        value={selectedDate}
        onChange={(d) => { if (d) setSelectedDate(d); }}
        className="pf-tld__date-picker"
        max={new Date()}
        popoverAlign="end"
        aria-label="Pick a date"
      />
    </div>
  );
}
