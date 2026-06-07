"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowsClockwise,
  CalendarBlank,
  CalendarCheck,
  CaretDown,
  CaretLeft,
  CaretRight,
  ChartLine,
  ChartPie,
  Check,
  CheckCircle,
  DotsThreeVertical,
  FloppyDisk,
  Gear,
  House,
  Info,
  Lightning,
  Lock,
  MagnifyingGlass,
  PencilSimple,
  PiggyBank,
  Plus,
  ShieldCheck,
  Target,
  Trash,
  Wallet,
  X,
} from "@phosphor-icons/react";
import { joinClasses } from "../../utils/joinClasses";
import type { IconProps, IconSize } from "./Icon.types";

const ICONS = {
  x: X,
  caretLeft: CaretLeft,
  caretRight: CaretRight,
  caretDown: CaretDown,
  calendarBlank: CalendarBlank,
  dotsThreeVertical: DotsThreeVertical,
  info: Info,
  check: Check,
  arrowRight: ArrowRight,
  arrowLeft: ArrowLeft,
  pencilSimple: PencilSimple,
  plus: Plus,
  checkCircle: CheckCircle,
  trash: Trash,
  target: Target,
  wallet: Wallet,
  lightning: Lightning,
  lock: Lock,
  chartPie: ChartPie,
  shieldCheck: ShieldCheck,
  calendarCheck: CalendarCheck,
  piggyBank: PiggyBank,
  house: House,
  gear: Gear,
  chartLine: ChartLine,
  magnifyingGlass: MagnifyingGlass,
  arrowsClockwise: ArrowsClockwise,
  floppyDisk: FloppyDisk,
} as const;

const SIZE_PX: Record<IconSize, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
};

/**
 * Renders a [Phosphor](https://phosphoricons.com/) glyph with consistent sizing for platform UI.
 */
export function Icon({
  name,
  size = "md",
  weight = "regular",
  className,
  ...rest
}: IconProps) {
  const Cmp = ICONS[name];
  const px = SIZE_PX[size];
  return (
    <Cmp
      size={px}
      weight={weight}
      className={joinClasses("pf-icon", className)}
      {...rest}
    />
  );
}
