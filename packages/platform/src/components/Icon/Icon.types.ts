import type { IconProps as PhosphorIconProps, IconWeight } from "@phosphor-icons/react";

export type { IconWeight };

export const iconNames = [
  "x",
  "caretLeft",
  "caretRight",
  "caretDown",
  "calendarBlank",
  "dotsThreeVertical",
  "info",
  "check",
  "arrowRight",
  "arrowLeft",
  "pencilSimple",
  "plus",
  "checkCircle",
  "trash",
  "target",
  "wallet",
  "lightning",
  "lock",
  "chartPie",
  "shieldCheck",
  "calendarCheck",
  "piggyBank",
  "house",
  "gear",
  "chartLine",
  "magnifyingGlass",
  "arrowsClockwise",
  "floppyDisk",
] as const;

export type IconName = (typeof iconNames)[number];

export const iconSizes = ["xs", "sm", "md", "lg"] as const;
export type IconSize = (typeof iconSizes)[number];

/** Design-system wrapper around Phosphor icons (fixed set + shared sizing). */
export interface IconProps
  extends Omit<PhosphorIconProps, "size" | "weight" | "ref" | "name"> {
  name: IconName;
  size?: IconSize;
  weight?: IconWeight;
}
