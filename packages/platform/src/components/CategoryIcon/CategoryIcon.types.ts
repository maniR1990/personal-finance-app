import type { HTMLAttributes, ReactNode } from "react";

export interface CategoryIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** DB key or shorthand (e.g. `electricity`, `EB`). */
  categoryKey: string;
  /** Screen-reader category name — shown as label if `showLabel` */
  categoryLabel?: string;
  /** Extra lookups merged over {@link defaultCategoryIcons} */
  icons?: Record<string, string>;
  /** When no icon matches */
  fallback?: string;
  /** Optional symbol override — skips map lookup entirely */
  symbol?: ReactNode;
  /** Show text next to icon for wide layouts */
  showLabel?: boolean;
}
