import { getDefaultClassNames } from "react-day-picker";
import { joinClasses } from "../../utils/joinClasses";

const base = getDefaultClassNames();

/** Shared react-day-picker class map for platform tokens. */
export const ledgerDayPickerClassNames = {
  ...base,
  root: joinClasses(base.root, "pf-day-picker"),
  months: joinClasses(base.months, "pf-day-picker__months"),
  month: joinClasses(base.month, "pf-day-picker__month"),
  month_caption: joinClasses(base.month_caption, "pf-day-picker__caption"),
  caption_label: joinClasses(base.caption_label, "pf-day-picker__caption-label"),
  nav: joinClasses(base.nav, "pf-day-picker__nav"),
  button_previous: joinClasses(base.button_previous, "pf-day-picker__nav-btn"),
  button_next: joinClasses(base.button_next, "pf-day-picker__nav-btn"),
  month_grid: joinClasses(base.month_grid, "pf-day-picker__grid"),
  weekdays: joinClasses(base.weekdays, "pf-day-picker__weekdays"),
  weekday: joinClasses(base.weekday, "pf-day-picker__weekday"),
  weeks: joinClasses(base.weeks, "pf-day-picker__weeks"),
  week: joinClasses(base.week, "pf-day-picker__week"),
  day: joinClasses(base.day, "pf-day-picker__day"),
  day_button: joinClasses(base.day_button, "pf-day-picker__day-btn"),
  selected: "pf-day-picker__day-btn--selected",
  today: "pf-day-picker__day-btn--today",
  outside: "pf-day-picker__day-btn--outside",
  disabled: "pf-day-picker__day-btn--disabled",
};

export const globalMonthPickerClassNames = {
  ...base,
  root: joinClasses(base.root, "pf-day-picker", "pf-global-month-picker__rdp"),
  months: joinClasses(base.months, "pf-global-month-picker__months"),
  month: joinClasses(base.month, "pf-global-month-picker__month-panel"),
  month_caption: joinClasses(base.month_caption, "pf-global-month-picker__caption"),
  month_grid: joinClasses(base.month_grid, "pf-global-month-picker__month-grid"),
};
