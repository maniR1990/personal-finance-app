import type { HTMLAttributes } from "react";

export const progressSizes = ["sm", "md"] as const;
export type ProgressSize = (typeof progressSizes)[number];

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Current value (0–`max`). Ignored when `indeterminate`. */
  value?: number;
  max?: number;
  indeterminate?: boolean;
  size?: ProgressSize;
  /** Visually hidden label for `aria-label` on the progressbar */
  label: string;
}
