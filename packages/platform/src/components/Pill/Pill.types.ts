import type { HTMLAttributes, ReactNode } from "react";
import type { BadgeSize, BadgeTone } from "../Badge/Badge.types";

export interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  className?: string;
  tone?: BadgeTone;
  size?: BadgeSize;
  /** Shows a dismiss control and calls when activated */
  onDismiss?: () => void;
  /** Accessible label for the dismiss control */
  dismissLabel?: string;
}
