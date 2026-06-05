export const MATH_PILLS = [50, 100, 500, 1000] as const;

export const DAY_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export const MONTH_ABBR = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export const RECENT_DAYS_COUNT = 5;

/** Max billing day — capped at 28 to avoid February edge cases. */
export const RECURRING_DAY_MAX = 28;

export const PORTAL_TARGET =
  typeof document !== "undefined" ? document.body : null;
