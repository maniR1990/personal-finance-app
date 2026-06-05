"use client";

import { Command } from "cmdk";
import { useEffect } from "react";
import { joinClasses } from "../../utils/joinClasses";
import type { CommandPaletteProps } from "./CommandPalette.types";

/**
 * Minimal Cmd+K surface — mount once in app chrome; drive `open` from a global shortcut.
 */
export function CommandPalette({
  open,
  onOpenChange,
  groups,
  placeholder = "Search commands…",
  emptyMessage = "No matching commands.",
  className,
}: CommandPaletteProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      className="pf-command-palette__backdrop"
      role="presentation"
      onClick={() => onOpenChange(false)}
      onKeyDown={() => {}}
    >
      <Command
        className={joinClasses("pf-command-palette", className)}
        label="Command palette"
        onClick={(e) => e.stopPropagation()}
      >
        <Command.Input
          className="pf-command-palette__input"
          placeholder={placeholder}
          autoFocus
        />
        <Command.List className="pf-command-palette__list">
          <Command.Empty className="pf-command-palette__empty">
            {emptyMessage}
          </Command.Empty>
          {groups.map((group) => (
            <Command.Group
              key={group.heading ?? group.items[0]?.id ?? "default"}
              heading={group.heading}
              className="pf-command-palette__group"
            >
              {group.items.map((item) => (
                <Command.Item
                  key={item.id}
                  value={`${item.label} ${item.keywords ?? ""}`}
                  disabled={item.disabled}
                  className="pf-command-palette__item"
                  onSelect={() => {
                    if (item.disabled) return;
                    item.onSelect();
                    onOpenChange(false);
                  }}
                >
                  {item.icon ? (
                    <span className="pf-command-palette__item-icon" aria-hidden>
                      {item.icon}
                    </span>
                  ) : null}
                  <span>{item.label}</span>
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
        <footer className="pf-command-palette__footer">
          <span>
            <kbd>↵</kbd> run
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
        </footer>
      </Command>
    </div>
  );
}
