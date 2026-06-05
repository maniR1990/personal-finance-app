import {
  FONT_CSS_VAR,
  FONT_SIZE_PX,
  type PfFont,
  type PfFontSize,
  type PfNumberFormat,
  type PfTheme,
} from "../providers/SettingsProvider";

export type PaletteOption = {
  id: PfTheme;
  name: string;
  tag: string;
  bg: string;
  surface: string;
  accent: string;
  text: string;
  success: string;
  error: string;
};

export type FontOption = {
  id: PfFont;
  name: string;
  cssVar: string;
  tag: string;
  sample: string;
};

export type FontSizeOption = {
  id: PfFontSize;
  label: string;
  px: string;
  desc: string;
};

export type NumberFormatOption = {
  id: PfNumberFormat;
  label: string;
  subtitle: string;
  example: string;
  flag: string;
};

export const PALETTE_OPTIONS: PaletteOption[] = [
  {
    id: "greige",
    name: "Greige",
    tag: "Warm · Light",
    bg: "#f9f9f7",
    surface: "#ebebe6",
    accent: "#5e6b5a",
    text: "#333333",
    success: "#3d6b5a",
    error: "#8b4a44",
  },
  {
    id: "slate",
    name: "Slate",
    tag: "Cool · Light",
    bg: "#f4f5f7",
    surface: "#e2e4e9",
    accent: "#4d7a96",
    text: "#2a2f35",
    success: "#3d6b5a",
    error: "#8b4a44",
  },
  {
    id: "forest",
    name: "Forest",
    tag: "Rich · Dark",
    bg: "#161c18",
    surface: "#1e2820",
    accent: "#7ab87a",
    text: "#dde8d8",
    success: "#5aad7a",
    error: "#d47070",
  },
  {
    id: "midnight",
    name: "Midnight",
    tag: "Deep · Dark",
    bg: "#0f1117",
    surface: "#171c28",
    accent: "#6699cc",
    text: "#e0e6f0",
    success: "#4aad8a",
    error: "#d47070",
  },
  {
    id: "corporate",
    name: "Corporate",
    tag: "Tech · Light",
    bg: "#f8fafc",
    surface: "#e2e8f0",
    accent: "#1e40af",
    text: "#1e293b",
    success: "#064e3b",
    error: "#991b1b",
  },
];

export const FONT_OPTIONS: FontOption[] = [
  {
    id: "geist",
    name: "Geist",
    cssVar: FONT_CSS_VAR.geist,
    tag: "Geometric · Default",
    sample: "₹1,24,500 · Monthly budget",
  },
  {
    id: "inter",
    name: "Inter",
    cssVar: FONT_CSS_VAR.inter,
    tag: "Humanist · Universal",
    sample: "₹1,24,500 · Monthly budget",
  },
  {
    id: "dm-sans",
    name: "DM Sans",
    cssVar: FONT_CSS_VAR["dm-sans"],
    tag: "Rounded · Friendly",
    sample: "₹1,24,500 · Monthly budget",
  },
  {
    id: "lora",
    name: "Lora",
    cssVar: FONT_CSS_VAR.lora,
    tag: "Serif · Editorial",
    sample: "₹1,24,500 · Monthly budget",
  },
];

export const FONT_SIZE_OPTIONS: FontSizeOption[] = [
  { id: "sm", label: "Small",  px: FONT_SIZE_PX.sm, desc: "Compact — more content at once" },
  { id: "md", label: "Medium", px: FONT_SIZE_PX.md, desc: "Default — balanced readability" },
  { id: "lg", label: "Large",  px: FONT_SIZE_PX.lg, desc: "Comfortable — easier on the eyes" },
];

export const DEFAULT_INCOME = 220000;

export const NUMBER_FORMAT_OPTIONS: NumberFormatOption[] = [
  {
    id: "indian",
    label: "Indian System",
    subtitle: "Lakhs & Crores",
    example: "₹12,34,567 · ₹1.2 Cr",
    flag: "🇮🇳",
  },
  {
    id: "international",
    label: "International Standard",
    subtitle: "Millions & Billions",
    example: "₹1,234,567 · ₹1.2M",
    flag: "🌐",
  },
];
