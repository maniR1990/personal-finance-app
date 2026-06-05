"use client";

import { useEffect, useRef, useState } from "react";
import type { GoalDatePickerProps, GoalDatePreset } from "./GoalDatePicker.types";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const DEFAULT_PRESETS: GoalDatePreset[] = [
  { label: "6 Months", months: 6 },
  { label: "1 Year",   months: 12 },
  { label: "3 Years",  months: 36 },
  { label: "Custom",   months: -1 },
];

function addMonths(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

function parseYearMonth(value: string): { year: number; month: number } | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]) - 1 };
}

function toYearMonth(year: number, month: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

// Snap a scrollable list column to the item at `index`.
function snapTo(el: HTMLUListElement | null, index: number) {
  if (!el) return;
  const item = el.children[index] as HTMLLIElement | undefined;
  item?.scrollIntoView({ block: "center", behavior: "smooth" });
}

export function GoalDatePicker({
  value,
  onChange,
  presets = DEFAULT_PRESETS,
  minYear,
  maxYear,
}: GoalDatePickerProps) {
  const now = new Date();
  const resolvedMinYear = minYear ?? now.getFullYear();
  const resolvedMaxYear = maxYear ?? now.getFullYear() + 10;

  const years = Array.from(
    { length: resolvedMaxYear - resolvedMinYear + 1 },
    (_, i) => resolvedMinYear + i,
  );

  const parsed = parseYearMonth(value);
  const [showScroller, setShowScroller] = useState(false);
  const [scrollMonth, setScrollMonth] = useState(parsed?.month ?? now.getMonth());
  const [scrollYear, setScrollYear]   = useState(parsed?.year  ?? now.getFullYear());

  const monthListRef = useRef<HTMLUListElement>(null);
  const yearListRef  = useRef<HTMLUListElement>(null);

  // Determine which preset chip is active (if any)
  const activePreset = presets.find((p) => {
    if (p.months === -1) return false;
    return addMonths(p.months) === value;
  });

  const handlePreset = (preset: GoalDatePreset) => {
    if (preset.months === -1) {
      setShowScroller(true);
      return;
    }
    setShowScroller(false);
    onChange(addMonths(preset.months));
  };

  // When the scroller becomes visible, snap columns to current selection
  useEffect(() => {
    if (!showScroller) return;
    snapTo(monthListRef.current, scrollMonth);
    snapTo(yearListRef.current, years.indexOf(scrollYear));
  // scrollMonth/scrollYear/years intentionally omitted — only runs on open transition
  }, [showScroller]);

  const commitScroller = () => {
    onChange(toYearMonth(scrollYear, scrollMonth));
    setShowScroller(false);
  };

  const isScrollerActive = showScroller || (!!value && !activePreset);

  return (
    <div className="pf-goal-date-picker">
      {/* Chip row */}
      <div className="pf-goal-date-chips" role="group" aria-label="Timeline presets">
        {presets.map((p) => {
          const isActive =
            p.months === -1
              ? isScrollerActive && !activePreset
              : activePreset?.months === p.months;
          return (
            <button
              key={p.label}
              type="button"
              className={`pf-goal-date-chip${isActive ? " pf-goal-date-chip--active" : ""}`}
              onClick={() => handlePreset(p)}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {/* Custom scroller */}
      {isScrollerActive && (
        <div className="pf-goal-date-scroller">
          <div className="pf-goal-date-scroller__cols">
            {/* Month column */}
            <ul
              ref={monthListRef}
              className="pf-goal-date-scroller__col"
              role="listbox"
              aria-label="Month"
            >
              {MONTH_NAMES.map((name, idx) => (
                <li
                  key={name}
                  role="option"
                  aria-selected={scrollMonth === idx}
                  className={`pf-goal-date-scroller__item${scrollMonth === idx ? " pf-goal-date-scroller__item--selected" : ""}`}
                  onClick={() => {
                    setScrollMonth(idx);
                    snapTo(monthListRef.current, idx);
                  }}
                >
                  {name}
                </li>
              ))}
            </ul>

            <div className="pf-goal-date-scroller__divider" aria-hidden="true" />

            {/* Year column */}
            <ul
              ref={yearListRef}
              className="pf-goal-date-scroller__col"
              role="listbox"
              aria-label="Year"
            >
              {years.map((yr, idx) => (
                <li
                  key={yr}
                  role="option"
                  aria-selected={scrollYear === yr}
                  className={`pf-goal-date-scroller__item${scrollYear === yr ? " pf-goal-date-scroller__item--selected" : ""}`}
                  onClick={() => {
                    setScrollYear(yr);
                    snapTo(yearListRef.current, idx);
                  }}
                >
                  {yr}
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            className="pf-goal-date-scroller__confirm"
            onClick={commitScroller}
          >
            Set {MONTH_NAMES[scrollMonth]} {scrollYear}
          </button>
        </div>
      )}

      {/* Selected label (when a preset is active) */}
      {value && activePreset && (
        <p className="pf-goal-date-selected">
          {MONTH_NAMES[parsed!.month]} {parsed!.year}
        </p>
      )}
    </div>
  );
}
