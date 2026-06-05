"use client";

import { useMemo, type CSSProperties } from "react";
import { joinClasses } from "../../utils/joinClasses";
import type {
  NoSpendHeatmapCalendarDay,
  NoSpendHeatmapDay,
  NoSpendHeatmapProps,
  NoSpendHeatmapState,
  NoSpendHeatmapWeekProps,
  NoSpendHeatmapYearProps,
} from "./charts.types";
import { daysInMonth, fullDateKey, leadingPadCount } from "./noSpendUtils";
import {
  anchorWeekSevenDays,
  buildYearHeatmapSkeleton,
} from "./noSpendYearGrid";

const DEFAULT_HEADERS_MON = [
  "Mo",
  "Tu",
  "We",
  "Th",
  "Fr",
  "Sa",
  "Su",
] as const;

const DEFAULT_HEADERS_SUN = [
  "Su",
  "Mo",
  "Tu",
  "We",
  "Th",
  "Fr",
  "Sa",
] as const;

const STATE_META: Record<
  NoSpendHeatmapState,
  { title: string; legend: string }
> = {
  noSpend: {
    title: "No discretionary spend",
    legend: "₹0 non-essential",
  },
  withinBudget: {
    title: "On budget",
    legend: "Within plan",
  },
  overBudget: {
    title: "Over discretionary budget",
    legend: "Overspent",
  },
};

function toneClass(state?: NoSpendHeatmapState) {
  return state === "noSpend"
    ? "pf-heatmap__cell--no-spend"
    : state === "withinBudget"
      ? "pf-heatmap__cell--budget"
      : state === "overBudget"
        ? "pf-heatmap__cell--over"
        : "pf-heatmap__cell--empty";
}

function HeatmapLegend({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <ul className="pf-heatmap__legend" aria-label="Heatmap legend">
      <li>
        <span className="pf-heatmap__swatch pf-heatmap__cell--no-spend" />
        {STATE_META.noSpend.legend}
      </li>
      <li>
        <span className="pf-heatmap__swatch pf-heatmap__cell--budget" />
        {STATE_META.withinBudget.legend}
      </li>
      <li>
        <span className="pf-heatmap__swatch pf-heatmap__cell--over" />
        {STATE_META.overBudget.legend}
      </li>
      <li>
        <span className="pf-heatmap__swatch pf-heatmap__cell--empty" />
        No data
      </li>
    </ul>
  );
}

function buildCalendarLookup(
  days: readonly NoSpendHeatmapCalendarDay[],
  defaultYear: number,
): Map<string, NoSpendHeatmapState> {
  const m = new Map<string, NoSpendHeatmapState>();
  for (const x of days) {
    const y = x.year ?? defaultYear;
    m.set(fullDateKey(y, x.month, x.day), x.state);
  }
  return m;
}

/** GitHub-like “no-spend” heatmap — month wall-calendar, rotating year grid, or one week strip. */
export function NoSpendHeatmap(props: NoSpendHeatmapProps) {
  const variant = props.variant ?? "month";
  if (variant === "year") return <HeatmapYear {...props} />;
  if (variant === "week") return <HeatmapWeek {...props} />;
  return <HeatmapMonth {...props} />;
}

type MonthProps = Extract<NoSpendHeatmapProps, { variant?: "month" }>;

function HeatmapMonth({
  year,
  month,
  days,
  className,
  weekStartsOnMonday = true,
  showWeekDayHeaders = true,
  weekDayLabels,
  title,
  legend = true,
}: MonthProps) {
  const dim = daysInMonth(year, month);
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const pad = weekStartsOnMonday
    ? leadingPadCount(firstWeekday, true)
    : firstWeekday;

  const headers =
    weekDayLabels ??
    (weekStartsOnMonday ? [...DEFAULT_HEADERS_MON] : [...DEFAULT_HEADERS_SUN]);

  const byDay = useMemo(() => {
    const m = new Map<number, NoSpendHeatmapDay["state"]>();
    for (const d of days) {
      if (d.day >= 1 && d.day <= dim) {
        m.set(d.day, d.state);
      }
    }
    return m;
  }, [days, dim]);

  const gridCells = useMemo(() => {
    const list: (
      | { kind: "pad"; key: string }
      | {
          kind: "day";
          day: number;
          state?: NoSpendHeatmapState;
          title: string;
          key: string;
        }
    )[] = [];
    for (let i = 0; i < pad; i++) {
      list.push({ kind: "pad", key: `mp-${i}` });
    }
    for (let d = 1; d <= dim; d++) {
      const st = byDay.get(d);
      list.push({
        kind: "day",
        day: d,
        state: st,
        key: `md-${d}`,
        title:
          st != null
            ? `${monthTitle(year, month)} ${d}: ${STATE_META[st].title}`
            : `${monthTitle(year, month)} ${d}: no data`,
      });
    }
    const tail = (7 - (list.length % 7)) % 7;
    for (let i = 0; i < tail; i++) {
      list.push({ kind: "pad", key: `mt-${i}` });
    }
    return list;
  }, [pad, dim, byDay, year, month]);

  const monthTitleStr = monthTitle(year, month);

  return (
    <div className={joinClasses("pf-chart pf-chart--heatmap", className)}>
      {title != null ? (
        <div className="pf-chart__title">{title}</div>
      ) : (
        <div className="pf-chart__title">{monthTitleStr}</div>
      )}
      <div className="pf-heatmap__matrix">
        {showWeekDayHeaders ? (
          <div className="pf-heatmap__headers" aria-hidden>
            {headers.slice(0, 7).map((h) => (
              <span key={h} className="pf-heatmap__head">
                {h}
              </span>
            ))}
          </div>
        ) : null}
        <div
          className="pf-heatmap__grid pf-heatmap__grid--month"
          role="grid"
          aria-label={`No-spend calendar ${monthTitleStr}`}
        >
          {gridCells.map((c) => {
            if (c.kind === "pad") {
              return (
                <span
                  key={c.key}
                  className="pf-heatmap__cell pf-heatmap__cell--pad"
                />
              );
            }
            const st = c.state;
            return (
              <span
                key={c.key}
                role="gridcell"
                className={joinClasses("pf-heatmap__cell", toneClass(st))}
                title={c.title}
              />
            );
          })}
        </div>
      </div>
      <HeatmapLegend show={legend} />
    </div>
  );
}

function HeatmapWeek({
  year,
  anchorMonth,
  anchorDay,
  days,
  className,
  weekStartsOnMonday = true,
  showWeekDayHeaders = true,
  weekDayLabels,
  title,
  legend = true,
}: NoSpendHeatmapWeekProps) {
  const headers =
    weekDayLabels ??
    (weekStartsOnMonday ? [...DEFAULT_HEADERS_MON] : [...DEFAULT_HEADERS_SUN]);

  const sequence = useMemo(
    () =>
      anchorWeekSevenDays({
        year,
        anchorMonth,
        anchorDay,
        weekStartsOnMonday,
      }),
    [year, anchorMonth, anchorDay, weekStartsOnMonday],
  );

  const lookup = useMemo(
    () => buildCalendarLookup(days, year),
    [days, year],
  );

  const ariaLabel = `No-spend week ${formatWeekRangeLabel(sequence)}`;

  return (
    <div className={joinClasses("pf-chart pf-chart--heatmap", className)}>
      {title != null ? (
        <div className="pf-chart__title">{title}</div>
      ) : (
        <div className="pf-chart__title">{formatWeekRangeLabel(sequence)}</div>
      )}
      <div className="pf-heatmap__matrix">
        {showWeekDayHeaders ? (
          <div className="pf-heatmap__headers" aria-hidden>
            {headers.slice(0, 7).map((h) => (
              <span key={h} className="pf-heatmap__head">
                {h}
              </span>
            ))}
          </div>
        ) : null}
        <div
          className="pf-heatmap__grid pf-heatmap__grid--week pf-heatmap__grid--month"
          role="grid"
          aria-label={ariaLabel}
        >
          {sequence.map((slot, idx) => {
            const k = fullDateKey(slot.year, slot.month, slot.day);
            const st = lookup.get(k);
            const label = `${prettyDay(slot.year, slot.month, slot.day)}: ${
              st != null ? STATE_META[st].title : "no data"
            }`;
            return (
              <span
                key={`${k}-${idx}`}
                role="gridcell"
                className={joinClasses("pf-heatmap__cell", toneClass(st))}
                title={label}
              />
            );
          })}
        </div>
      </div>
      <HeatmapLegend show={legend} />
    </div>
  );
}

function HeatmapYear({
  year,
  days,
  className,
  weekStartsOnMonday = true,
  showWeekDayHeaders = true,
  weekDayLabels,
  title,
  legend = true,
}: NoSpendHeatmapYearProps) {
  const headers =
    weekDayLabels ??
    (weekStartsOnMonday ? [...DEFAULT_HEADERS_MON] : [...DEFAULT_HEADERS_SUN]);

  const { weekCount, cells } = useMemo(
    () => buildYearHeatmapSkeleton(year, weekStartsOnMonday),
    [year, weekStartsOnMonday],
  );

  const lookup = useMemo(
    () => buildCalendarLookup(days, year),
    [days, year],
  );

  const gridStyle =
    {
      "--pf-heatmap-year-cols": String(weekCount),
    } as CSSProperties;

  return (
    <div className={joinClasses("pf-chart pf-chart--heatmap", className)}>
      {title != null ? (
        <div className="pf-chart__title">{title}</div>
      ) : (
        <div className="pf-chart__title">{year}</div>
      )}
      <div className="pf-heatmap__year-frame">
        {showWeekDayHeaders ? (
          <div className="pf-heatmap__year-rows" aria-hidden>
            {headers.slice(0, 7).map((h) => (
              <span key={h} className="pf-heatmap__year-row-label">
                {h}
              </span>
            ))}
          </div>
        ) : null}
        <div className="pf-heatmap__year-scroll">
          <div
            className="pf-heatmap__grid pf-heatmap__grid--year"
            role="grid"
            aria-label={`No-spend year ${year}`}
            style={gridStyle}
          >
            {cells.map((cell, idx) => {
              if (cell.kind === "pad") {
                return (
                  <span
                    key={`yp-${idx}`}
                    className="pf-heatmap__cell pf-heatmap__cell--pad"
                  />
                );
              }
              const k = fullDateKey(year, cell.month, cell.day);
              const st = lookup.get(k);
              const label = `${prettyDay(year, cell.month, cell.day)}: ${
                st != null ? STATE_META[st].title : "no data"
              }`;
              return (
                <span
                  key={k}
                  role="gridcell"
                  className={joinClasses("pf-heatmap__cell", toneClass(st))}
                  title={label}
                />
              );
            })}
          </div>
        </div>
      </div>
      <HeatmapLegend show={legend} />
    </div>
  );
}

function monthTitle(y: number, m: number) {
  return new Date(y, m - 1, 1).toLocaleString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function prettyDay(y: number, m: number, d: number) {
  return new Date(y, m - 1, d).toLocaleString("en-IN", {
    month: "short",
    day: "numeric",
  });
}

function formatWeekRangeLabel(
  seq: readonly { year: number; month: number; day: number }[],
) {
  if (seq.length < 2) return "Week view";
  const a = seq[0];
  const z = seq[6] ?? seq[seq.length - 1];
  return `${prettyDay(a.year, a.month, a.day)} – ${prettyDay(z.year, z.month, z.day)}`;
}
