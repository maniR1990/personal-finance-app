import { joinClasses } from "../../utils/joinClasses";
import { useTabs } from "./TabsContext";
import type { TabsTriggerProps } from "./Tabs.types";

/**
 * Tab label slot — pass text, **Icon**, badges, etc. as `children`.
 */
export function TabsTrigger({
  value,
  className,
  children,
  disabled,
  ...rest
}: TabsTriggerProps) {
  const { value: selected, setValue, baseId } = useTabs();
  const isSelected = selected === value;
  const panelId = `${baseId}-panel-${value}`;
  const tabId = `${baseId}-tab-${value}`;

  return (
    <button
      {...rest}
      type="button"
      role="tab"
      id={tabId}
      data-tab-value={value}
      aria-selected={isSelected}
      aria-controls={panelId}
      tabIndex={isSelected ? 0 : -1}
      disabled={disabled}
      className={joinClasses(
        "pf-tabs__trigger",
        isSelected && "pf-tabs__trigger--selected",
        className,
      )}
      onClick={() => {
        if (!disabled) setValue(value);
      }}
    >
      <span className="pf-tabs__trigger-inner">{children}</span>
    </button>
  );
}
