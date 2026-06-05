import { joinClasses } from "../../utils/joinClasses";
import { useTabs } from "./TabsContext";
import type { TabsContentProps } from "./Tabs.types";

export function TabsContent({
  value,
  className,
  children,
  forceMount,
  ...rest
}: TabsContentProps) {
  const { value: selected, baseId } = useTabs();
  const isSelected = selected === value;
  const panelId = `${baseId}-panel-${value}`;
  const tabId = `${baseId}-tab-${value}`;

  if (!isSelected && !forceMount) {
    return null;
  }

  return (
    <div
      {...rest}
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      tabIndex={isSelected ? 0 : -1}
      hidden={!isSelected}
      className={joinClasses("pf-tabs__panel", className)}
    >
      {children}
    </div>
  );
}
