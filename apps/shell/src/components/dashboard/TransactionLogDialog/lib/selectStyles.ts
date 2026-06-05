import type { StylesConfig } from "react-select";
import type { SelectOption } from "./types";

export const EXPENSE_ACCENT = "#f87171";
export const INCOME_ACCENT = "#4ade80";
export const NEUTRAL_ACCENT = "#60a5fa";

export function buildSelectStyles(accent: string): StylesConfig<SelectOption> {
  return {
    control: (base, state) => ({
      ...base,
      background: "#ffffff",
      borderColor: state.isFocused ? "#3b82f6" : "#d1d5db",
      borderRadius: "8px",
      boxShadow: state.isFocused ? "0 0 0 2px #3b82f633" : "none",
      minHeight: "36px",
      fontSize: "13px",
      cursor: "pointer",
      "&:hover": { borderColor: "#3b82f6" },
    }),
    menu: (base) => ({
      ...base,
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "10px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.18), 0 2px 8px rgba(0,0,0,0.10)",
      zIndex: 9999,
    }),
    menuList: (base) => ({
      ...base,
      padding: "6px",
      maxHeight: "220px",
    }),
    option: (_base, state) => ({
      background: state.isSelected
        ? `${accent}22`
        : state.isFocused
          ? "#f1f5f9"
          : "transparent",
      color: state.isSelected ? accent : "#1e293b",
      borderRadius: "6px",
      fontSize: "13px",
      padding: "8px 12px",
      cursor: "pointer",
    }),
    singleValue: (_base) => ({
      color: "#1e293b",
      gridArea: "1/1/2/3",
      marginLeft: 2,
      marginRight: 2,
      maxWidth: "100%",
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      boxSizing: "border-box" as const,
    }),
    placeholder: (base) => ({
      ...base,
      color: "#9ca3af",
      fontSize: "12px",
    }),
    input: (base) => ({
      ...base,
      color: "#1e293b",
    }),
    indicatorSeparator: () => ({ display: "none" }),
    dropdownIndicator: (base) => ({
      ...base,
      color: "#9ca3af",
      padding: "0 6px",
    }),
    clearIndicator: (base) => ({
      ...base,
      color: "#9ca3af",
      padding: "0 4px",
    }),
    loadingIndicator: (base) => ({
      ...base,
      color: accent,
    }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 99999,
    }),
  };
}
