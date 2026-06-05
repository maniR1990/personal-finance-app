"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { STORAGE_KEYS } from "../lib/storage-keys";

export type PfTheme = "greige" | "slate" | "forest" | "midnight" | "corporate";
export type PfFont = "geist" | "inter" | "dm-sans" | "lora";
export type PfFontSize = "sm" | "md" | "lg";
export type PfNumberFormat = "indian" | "international";

const VALID_THEMES: PfTheme[] = ["greige", "slate", "forest", "midnight", "corporate"];
const VALID_FONTS: PfFont[] = ["geist", "inter", "dm-sans", "lora"];
const VALID_FONT_SIZES: PfFontSize[] = ["sm", "md", "lg"];
const VALID_NUMBER_FORMATS: PfNumberFormat[] = ["indian", "international"];

export const FONT_CSS_VAR: Record<PfFont, string> = {
  geist: "var(--font-geist-sans)",
  inter: "var(--font-inter)",
  "dm-sans": "var(--font-dm-sans)",
  lora: "var(--font-lora)",
};

export const FONT_SIZE_PX: Record<PfFontSize, string> = {
  sm: "12px",
  md: "14px",
  lg: "16px",
};

interface SettingsContextValue {
  theme: PfTheme;
  font: PfFont;
  fontSize: PfFontSize;
  numberFormat: PfNumberFormat;
  setTheme: (t: PfTheme) => void;
  setFont: (f: PfFont) => void;
  setFontSize: (s: PfFontSize) => void;
  setNumberFormat: (f: PfNumberFormat) => void;
}

const SettingsContext = createContext<SettingsContextValue>({
  theme: "greige",
  font: "geist",
  fontSize: "md",
  numberFormat: "indian",
  setTheme: () => {},
  setFont: () => {},
  setFontSize: () => {},
  setNumberFormat: () => {},
});

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<PfTheme>("greige");
  const [font, setFontState] = useState<PfFont>("geist");
  const [fontSize, setFontSizeState] = useState<PfFontSize>("md");
  const [numberFormat, setNumberFormatState] = useState<PfNumberFormat>("indian");

  const applyTheme = useCallback((t: PfTheme) => {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(STORAGE_KEYS.theme, t); } catch { /* private mode */ }
    setThemeState(t);
  }, []);

  const applyFont = useCallback((f: PfFont) => {
    document.documentElement.style.setProperty("--pf-font-sans", FONT_CSS_VAR[f]);
    try { localStorage.setItem(STORAGE_KEYS.font, f); } catch { /* private mode */ }
    setFontState(f);
  }, []);

  const applyFontSize = useCallback((s: PfFontSize) => {
    document.documentElement.style.setProperty("--pf-base-font-size", FONT_SIZE_PX[s]);
    try { localStorage.setItem(STORAGE_KEYS.fontSize, s); } catch { /* private mode */ }
    setFontSizeState(s);
  }, []);

  const applyNumberFormat = useCallback((f: PfNumberFormat) => {
    try { localStorage.setItem(STORAGE_KEYS.numberFormat, f); } catch { /* private mode */ }
    setNumberFormatState(f);
  }, []);

  // Sync React state with what the anti-flash script already applied
  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) as PfTheme | null;
      const savedFont = localStorage.getItem(STORAGE_KEYS.font) as PfFont | null;
      const savedSize = localStorage.getItem(STORAGE_KEYS.fontSize) as PfFontSize | null;
      const savedFormat = localStorage.getItem(STORAGE_KEYS.numberFormat) as PfNumberFormat | null;
      if (savedTheme && VALID_THEMES.includes(savedTheme)) applyTheme(savedTheme);
      if (savedFont && VALID_FONTS.includes(savedFont)) applyFont(savedFont);
      if (savedSize && VALID_FONT_SIZES.includes(savedSize)) applyFontSize(savedSize);
      if (savedFormat && VALID_NUMBER_FORMATS.includes(savedFormat)) applyNumberFormat(savedFormat);
    } catch { /* ignore */ }
  }, [applyTheme, applyFont, applyFontSize, applyNumberFormat]);

  return (
    <SettingsContext.Provider value={{ theme, font, fontSize, numberFormat, setTheme: applyTheme, setFont: applyFont, setFontSize: applyFontSize, setNumberFormat: applyNumberFormat }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  return useContext(SettingsContext);
}
