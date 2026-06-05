import type { IconName } from "@personalfinance/platform";
import type { DashboardCategory } from "@/lib/dashboard-types";
import { ROUTING_SLOTS } from "@/lib/category-routing";

export type CategoryConfig = {
  title: string;
  icon: IconName;
  colorIdx: number;
  filter: (cats: DashboardCategory[]) => DashboardCategory[];
};

const CATEGORY_ICONS: Record<string, { icon: IconName; colorIdx: number }> = {
  investments:   { icon: "chartPie",    colorIdx: 0 },
  insurance:     { icon: "shieldCheck", colorIdx: 1 },
  subscriptions: { icon: "lightning",   colorIdx: 2 },
  household:     { icon: "wallet",      colorIdx: 3 },
  sinking:       { icon: "piggyBank",   colorIdx: 4 },
};

export const CATEGORY_CONFIG: Record<string, CategoryConfig> = Object.fromEntries(
  ROUTING_SLOTS.map((slot) => [
    slot.slug,
    {
      title: slot.title,
      filter: slot.filter,
      ...(CATEGORY_ICONS[slot.slug] ?? { icon: "wallet" as IconName, colorIdx: 6 }),
    },
  ]),
);
