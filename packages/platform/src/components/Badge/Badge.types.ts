import type { HTMLAttributes, ReactNode } from "react";

export const badgeTones = [
  "default",
  "primary",
  "success",
  "warning",
  "error",
  "muted",
] as const;
export type BadgeTone = (typeof badgeTones)[number];

export const badgeSizes = ["sm", "md"] as const;
export type BadgeSize = (typeof badgeSizes)[number];

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children?: ReactNode;
  className?: string;
  tone?: BadgeTone;
  size?: BadgeSize;
}
