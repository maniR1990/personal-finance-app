import type { KeyboardEvent } from "react";
import { joinClasses } from "../../utils/joinClasses";
import { useTabs } from "./TabsContext";
import type { TabsListProps } from "./Tabs.types";

export function TabsList({
  children,
  className,
  orientation = "horizontal",
  onKeyDown,
  ...rest
}: TabsListProps) {
  const { listRef } = useTabs();

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const list = listRef.current;
    const active = document.activeElement;
    if (list == null || !(active instanceof HTMLElement)) return;
    if (active.getAttribute("role") !== "tab" || !list.contains(active)) {
      return;
    }
    const tabs = [
      ...list.querySelectorAll<HTMLElement>('[role="tab"]:not([disabled])'),
    ];
    if (tabs.length === 0) return;
    const i = tabs.indexOf(active);
    if (i < 0) return;
    let next = i;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (i + 1) % tabs.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (i - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = tabs.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    const el = tabs[next];
    el?.focus();
    el?.click();
  };

  return (
    <div
      {...rest}
      ref={listRef}
      role="tablist"
      aria-orientation={orientation}
      className={joinClasses(
        "pf-tabs__list",
        orientation === "vertical" && "pf-tabs__list--vertical",
        className,
      )}
      onKeyDown={handleKeyDown}
    >
      {children}
    </div>
  );
}
