import type { IconName } from "@personalfinance/platform";

const ICON_RULES: [RegExp, IconName][] = [
  [/subscri|stream|software|saas|app/i, "lightning"],
  [/household|home|rent|groceri|essentials|utility/i, "house"],
  [/insurance/i, "shieldCheck"],
  [/investment|mutual|sip|stock|equity|market/i, "chartLine"],
  [/sinking|fund|saving|goal/i, "piggyBank"],
  [/income|salary|freelance|business|revenue/i, "wallet"],
];

export function categoryIcon(name: string | null): IconName {
  if (!name) return "chartPie";
  for (const [re, icon] of ICON_RULES) {
    if (re.test(name)) return icon;
  }
  return "chartPie";
}

const PALETTE = ["blue", "green", "amber", "purple", "rose", "teal"] as const;
export type IconPalette = (typeof PALETTE)[number];

export function categoryPalette(name: string | null): IconPalette {
  if (!name) return "blue";
  const code = [...name].reduce((s, c) => s + c.charCodeAt(0), 0);
  return PALETTE[code % PALETTE.length];
}
