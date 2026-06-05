"use client";

import { Button, GlobalMonthPicker, Icon } from "@personalfinance/platform";
import { useMonth } from "../../providers/MonthProvider";

type TopBarProps = {
  onOpenCommandPalette: () => void;
  onNewTransaction: () => void;
};

export function TopBar({ onOpenCommandPalette, onNewTransaction }: TopBarProps) {
  const { month, setMonth } = useMonth();

  return (
    <header className="pf-app-shell__topbar">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          padding: "0.75rem 1.25rem",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          className="pf-text-field__input"
          style={{
            flex: "1 1 12rem",
            maxWidth: "22rem",
            minHeight: 44,
            cursor: "pointer",
            textAlign: "left",
            color: "var(--pf-color-text-muted)",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
          }}
          onClick={onOpenCommandPalette}
          aria-label="Open command palette"
        >
          <Icon name="magnifyingGlass" size="sm" aria-hidden />
          <span>Search or jump… ⌘K</span>
        </button>
        <GlobalMonthPicker value={month} onChange={setMonth} />
        <Button
          type="button"
          startIcon={<Icon name="plus" size="sm" weight="bold" />}
          onClick={onNewTransaction}
        >
          New transaction
        </Button>
      </div>
    </header>
  );
}
