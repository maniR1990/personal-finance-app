/**
 * Lightweight emoji anchors for dense category rows (`CategoryIcon`).
 * Keys: slug-style or short codes (normalized to lowercase → `_`).
 * Extend via `mergeCategoryIcons(...)` / `extraIcons` prop.
 */
export const defaultCategoryIcons: Readonly<
  Record<string, string>
> = Object.freeze({
  electricity: "⚡",
  eb: "⚡",
  power: "⚡",
  internet: "🌐",
  wifi: "📶",
  broadband: "🌐",
  daughter_fund: "👧",
  childcare: "🍼",
  kids: "👧",
  groceries: "🛒",
  fuel: "⛽",
  gas: "🔥",
  transport: "🚌",
  rent: "🏠",
  mortgage: "🏠",
  dining: "🍽",
  snacks: "🍿",
  coffee: "☕",
  medical: "🏥",
  insurance: "🛡",
  subscriptions: "📺",
  savings: "🐖",
  investment: "📈",
  phone: "📱",
  water: "💧",
  entertainment: "🎭",
});

export function normalizeCategoryIconKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_\-]/gi, "");
}

export function mergeCategoryIcons(
  base: Readonly<Record<string, string>>,
  overrides: Record<string, string>,
): Record<string, string> {
  return { ...base, ...overrides };
}
