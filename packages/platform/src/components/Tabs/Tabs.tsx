"use client";

import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { joinClasses } from "../../utils/joinClasses";
import { TabsContext } from "./TabsContext";
import type { TabsProps } from "./Tabs.types";

export function Tabs({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  children,
  className,
  ...rest
}: TabsProps) {
  const baseId = useId().replace(/:/g, "");
  const listRef = useRef<HTMLDivElement>(null);
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp! : internal;

  useLayoutEffect(() => {
    if (isControlled) return;
    if (value !== "") return;
    const list = listRef.current;
    if (list == null) return;
    const first = list.querySelector<HTMLElement>(
      '[role="tab"][data-tab-value]',
    );
    const v = first?.dataset.tabValue;
    if (v) setInternal(v);
  }, [isControlled, value]);
  const setValue = useCallback(
    (next: string) => {
      if (!isControlled) {
        setInternal(next);
      }
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const ctx = useMemo(
    () => ({ value, setValue, baseId, listRef }),
    [value, setValue, baseId],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <div {...rest} className={joinClasses("pf-tabs", className)}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}
