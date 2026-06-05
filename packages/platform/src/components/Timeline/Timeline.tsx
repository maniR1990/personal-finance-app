import type { HTMLAttributes, ReactNode } from "react";

export interface TimelineGroupProps extends HTMLAttributes<HTMLElement> {
  /** Left column — typically a date display (DOW, day number, hint). */
  dateSlot: ReactNode;
  /** Optional row appended below items — subtotal, running balance, etc. */
  summarySlot?: ReactNode;
  isToday?: boolean;
  isOverdue?: boolean;
  children: ReactNode;
}

export function Timeline({ children, className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const cls = ["pf-timeline", className].filter(Boolean).join(" ");
  return (
    <div {...rest} className={cls} role="list">
      {children}
    </div>
  );
}

export function TimelineGroup({
  dateSlot,
  summarySlot,
  isToday,
  isOverdue,
  children,
  className,
  ...rest
}: TimelineGroupProps) {
  const cls = [
    "pf-timeline__group",
    isToday ? "pf-timeline__group--today" : "",
    isOverdue ? "pf-timeline__group--overdue" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...rest} role="listitem" className={cls}>
      <div className="pf-timeline__date-col">{dateSlot}</div>
      <div className="pf-timeline__connector" aria-hidden="true" />
      <div className="pf-timeline__items-col">
        {children}
        {summarySlot != null && (
          <div className="pf-timeline__summary">{summarySlot}</div>
        )}
      </div>
    </div>
  );
}

/** Renders the standard DOW / day-number / hint date column used in cashflow timelines. */
export function TimelineDateLabel({
  dow,
  day,
  hint,
  isOverdue,
}: {
  dow: string;
  day: string;
  hint: string;
  isOverdue?: boolean;
}) {
  const hintCls = [
    "pf-timeline__day-hint",
    isOverdue ? "pf-timeline__day-hint--overdue" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <span className="pf-timeline__dow">{dow}</span>
      <span className="pf-timeline__day-num">{day}</span>
      <span className={hintCls}>{hint}</span>
    </>
  );
}
