"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { useClickOutside } from "../../hooks/useClickOutside";
import { useEscapeKey } from "../../hooks/useEscapeKey";
import { positionFloating } from "../../utils/positionFloating";
import { joinClasses } from "../../utils/joinClasses";
import { Icon } from "../Icon/Icon";
import { ledgerDayPickerClassNames } from "./dayPickerClassNames";
import {
  clampDate,
  formatLedgerDateInput,
  parseTypedLedgerDate,
} from "./datePicker.utils";
import type { LedgerDatePickerProps } from "./LedgerDatePicker.types";

/**
 * Ledger table date field: type `17/05` + Enter, or open calendar popover.
 */
export function LedgerDatePicker({
  value,
  onChange,
  onCommit,
  placeholder = "dd/mm",
  referenceYear,
  min,
  max,
  disabled,
  className,
  inputClassName,
  popoverAlign = "start",
  hideCalendarButton = false,
  "aria-label": ariaLabel = "Transaction date",
  id: idProp,
}: LedgerDatePickerProps) {
  const generatedId = useId().replace(/:/g, "");
  const inputId = idProp ?? generatedId;
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(() => (value ? formatLedgerDateInput(value) : ""));
  const [month, setMonth] = useState(() => value ?? new Date());
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    setDraft(value ? formatLedgerDateInput(value) : "");
    if (value) setMonth(value);
  }, [value]);

  useLayoutEffect(() => {
    if (!open || rootRef.current == null || popoverRef.current == null) return;

    const updatePosition = () => {
      if (rootRef.current == null || popoverRef.current == null) return;
      setPosition(
        positionFloating(rootRef.current, popoverRef.current, {
          align: popoverAlign,
          side: "bottom",
          offset: 4,
        }),
      );
    };

    updatePosition();
    const frame = requestAnimationFrame(updatePosition);
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updatePosition)
        : null;
    observer?.observe(popoverRef.current);
    observer?.observe(rootRef.current);

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [open, popoverAlign]);

  useClickOutside([rootRef, popoverRef], () => setOpen(false), open);
  useEscapeKey(() => {
    setOpen(false);
    setDraft(value ? formatLedgerDateInput(value) : "");
  }, open);

  const commitDraft = useCallback(
    (closeOnSuccess = false) => {
      if (draft.trim() === "") {
        onChange(null);
        onCommit?.(null);
        if (closeOnSuccess) setOpen(false);
        return true;
      }

      const parsed = parseTypedLedgerDate(draft, {
        referenceYear,
        referenceDate: month,
      });
      if (!parsed) return false;

      const next = clampDate(parsed, min, max);
      onChange(next);
      setDraft(formatLedgerDateInput(next));
      setMonth(next);
      onCommit?.(next);
      if (closeOnSuccess) setOpen(false);
      return true;
    },
    [draft, max, min, month, onChange, onCommit, referenceYear],
  );

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft(true);
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      setDraft(value ? formatLedgerDateInput(value) : "");
      return;
    }
    if (event.key === "ArrowDown" && !open) {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <div ref={rootRef} className={joinClasses("pf-ledger-date-picker", className)}>
      <input
        id={inputId}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        disabled={disabled}
        className={joinClasses("pf-ledger-date-picker__input", inputClassName)}
        value={draft}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          commitDraft(false);
        }}
        onKeyDown={onInputKeyDown}
      />
      {!hideCalendarButton && (
        <button
          type="button"
          className="pf-ledger-date-picker__calendar-btn"
          disabled={disabled}
          aria-label="Open calendar"
          aria-expanded={open}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setOpen((prev) => !prev)}
        >
          <Icon name="calendarBlank" size="sm" />
        </button>
      )}

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-label="Choose date"
              className="pf-ledger-date-picker__popover"
              style={{ position: "fixed", top: position.top, left: position.left }}
            >
              <DayPicker
                mode="single"
                month={month}
                onMonthChange={setMonth}
                selected={value ?? undefined}
                onSelect={(date) => {
                  if (!date) return;
                  const next = clampDate(date, min, max);
                  onChange(next);
                  setDraft(formatLedgerDateInput(next));
                  setMonth(next);
                  onCommit?.(next);
                  setOpen(false);
                }}
                showOutsideDays
                classNames={ledgerDayPickerClassNames}
                disabled={
                  min || max
                    ? [
                        ...(min ? [{ before: min }] : []),
                        ...(max ? [{ after: max }] : []),
                      ]
                    : undefined
                }
              />
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
