"use client";

import { useCallback, useEffect, useState } from "react";

export type PfTheme = "greige" | "slate";

const STORAGE_KEY = "pf-theme";

function readTheme(): PfTheme {
  if (typeof document === "undefined") {
    return "greige";
  }
  const fromDom = document.documentElement.getAttribute("data-theme");
  if (fromDom === "slate" || fromDom === "greige") {
    return fromDom;
  }
  return "greige";
}

/**
 * Toggles `data-theme` on `<html>` between warm greige and soft slate.
 */
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<PfTheme>("greige");

  useEffect(() => {
    setTheme(readTheme());
  }, []);

  const apply = useCallback((next: PfTheme) => {
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode */
    }
    setTheme(next);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "slate" || saved === "greige") {
        apply(saved);
      }
    } catch {
      /* ignore */
    }
  }, [apply]);

  return (
    <div className="pf-theme-switcher" role="group" aria-label="Color theme">
      <button
        type="button"
        className="pf-theme-switcher__btn"
        aria-pressed={theme === "greige"}
        onClick={() => apply("greige")}
      >
        Greige
      </button>
      <button
        type="button"
        className="pf-theme-switcher__btn"
        aria-pressed={theme === "slate"}
        onClick={() => apply("slate")}
      >
        Slate
      </button>
    </div>
  );
}