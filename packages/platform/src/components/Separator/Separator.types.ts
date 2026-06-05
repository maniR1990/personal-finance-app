import type { HTMLAttributes } from "react";

export type SeparatorOrientation = "horizontal" | "vertical";

export interface SeparatorProps extends HTMLAttributes<HTMLDivElement> {
  /** `horizontal` = full-width rule; `vertical` = in-flow column divider */
  orientation?: SeparatorOrientation;
  /**
   * When true, the rule is purely decorative (no `separator` role / not in a11y tree).
   * Use for visual-only breaks between sections.
   */
  decorative?: boolean;
}
