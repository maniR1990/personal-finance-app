"use client";

import { addYears, startOfMonth } from "date-fns";
import { createContext, useContext, useEffect, useState } from "react";
import {
  DayPicker,
  useDayPicker,
  type MonthCaptionProps,
  type MonthGridProps,
} from "react-day-picker";
import "react-day-picker/style.css";
import { Button } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../DropdownMenu/DropdownMenu";
import { joinClasses } from "../../utils/joinClasses";
import { globalMonthPickerClassNames } from "./dayPickerClassNames";
import {
  formatGlobalMonthLabel,
  MONTH_SHORT,
  startOfMonthDate,
  toPlanMonthYear,
} from "./datePicker.utils";
import type { GlobalMonthPickerProps } from "./GlobalMonthPicker.types";

type MonthBounds = { minYear?: number; maxYear?: number };
const MonthBoundsContext = createContext<MonthBounds>({});

type MonthPickerActions = { onPickMonth: (month: Date) => void };
const MonthPickerActionsContext = createContext<MonthPickerActions>({
  onPickMonth: () => undefined,
});

function GlobalMonthCaption({ className, calendarMonth }: MonthCaptionProps) {
  const { goToMonth } = useDayPicker();
  const { minYear, maxYear } = useContext(MonthBoundsContext);
  const year = calendarMonth.date.getFullYear();

  return (
    <div className={joinClasses(className, "pf-global-month-picker__caption")}>
    <header className="pf-global-month-picker__year">
      <button
        type="button"
        className="pf-global-month-picker__year-btn"
        aria-label="Previous year"
        disabled={minYear != null && year <= minYear}
        onClick={() => goToMonth(addYears(calendarMonth.date, -1))}
      >
        <Icon name="caretLeft" size="sm" />
      </button>
      <span className="pf-global-month-picker__year-label">{year}</span>
      <button
        type="button"
        className="pf-global-month-picker__year-btn"
        aria-label="Next year"
        disabled={maxYear != null && year >= maxYear}
        onClick={() => goToMonth(addYears(calendarMonth.date, 1))}
      >
        <Icon name="caretRight" size="sm" />
      </button>
    </header>
    </div>
  );
}

function resolveSelectedMonth(selected: unknown): Date | undefined {
  if (selected instanceof Date) return selected;
  if (Array.isArray(selected) && selected[0] instanceof Date) return selected[0];
  return undefined;
}

function GlobalMonthGrid({
  className,
  children: _weeks,
  ...gridProps
}: MonthGridProps) {
  const { months, selected } = useDayPicker();
  const { onPickMonth } = useContext(MonthPickerActionsContext);
  const viewMonth = months[0]?.date;
  if (!viewMonth) return null;

  const year = viewMonth.getFullYear();
  const selectedDate = resolveSelectedMonth(selected);

  return (
    <div
      {...gridProps}
      className={joinClasses(className, "pf-global-month-picker__grid")}
      aria-label="Months"
    >
      {MONTH_SHORT.map((label, index) => {
        const monthDate = startOfMonth(new Date(year, index, 1));
        const isSelected =
          selectedDate != null &&
          selectedDate.getFullYear() === year &&
          selectedDate.getMonth() === index;

        return (
          <button
            key={label}
            type="button"
            role="gridcell"
            className={joinClasses(
              "pf-global-month-picker__month",
              isSelected && "pf-global-month-picker__month--selected",
            )}
            aria-pressed={isSelected}
            onClick={() => onPickMonth(monthDate)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Header month switcher: 12-month grid + year navigation (no day cells).
 * Uses react-day-picker with a custom month grid.
 */
export function GlobalMonthPicker({
  value,
  onChange,
  onPlanMonthChange,
  minYear,
  maxYear,
  disabled,
  className,
  label,
  locale = "en-IN",
}: GlobalMonthPickerProps) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => startOfMonthDate(value));

  useEffect(() => {
    if (open) {
      setViewMonth(startOfMonthDate(value));
    }
  }, [open, value]);

  const displayLabel = label ?? formatGlobalMonthLabel(value, locale);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <span className={joinClasses("pf-global-month-picker__anchor", className)}>
          <Button
            variant="outlined"
            color="secondary"
            className="pf-global-month-picker__trigger"
            endIcon={<Icon name="caretDown" size="sm" />}
            disabled={disabled}
            aria-label={`Dashboard month: ${displayLabel}`}
          >
            {displayLabel}
          </Button>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="pf-global-month-picker__panel"
        align="start"
        side="bottom"
        sideOffset={4}
        role="dialog"
        aria-label="Choose month"
      >
        <MonthBoundsContext.Provider value={{ minYear, maxYear }}>
        <MonthPickerActionsContext.Provider
          value={{
            onPickMonth: (date) => {
              const next = startOfMonthDate(date);
              if (minYear != null && next.getFullYear() < minYear) return;
              if (maxYear != null && next.getFullYear() > maxYear) return;
              onChange(next);
              onPlanMonthChange?.(toPlanMonthYear(next));
              setOpen(false);
            },
          }}
        >
        <DayPicker
          mode="single"
          month={viewMonth}
          onMonthChange={setViewMonth}
          selected={startOfMonthDate(value)}
          hideNavigation
          hideWeekdays
          showOutsideDays={false}
          classNames={globalMonthPickerClassNames}
          components={{
            MonthCaption: GlobalMonthCaption,
            MonthGrid: GlobalMonthGrid,
          }}
        />
        </MonthPickerActionsContext.Provider>
        </MonthBoundsContext.Provider>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
