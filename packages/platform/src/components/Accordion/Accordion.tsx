"use client";

import { useCallback, useMemo, useState } from "react";
import { joinClasses } from "../../utils/joinClasses";
import { AccordionRootContext } from "./AccordionContexts";
import type { AccordionProps } from "./Accordion.types";

export function Accordion({
  type = "single",
  collapsible = true,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  values: valuesProp,
  defaultValues,
  onValuesChange,
  children,
  className,
  ...rest
}: AccordionProps) {
  const isMultiple = type === "multiple";
  const [uSingle, setUSingle] = useState<string | null>(defaultValue ?? null);
  const [uMulti, setUMulti] = useState<string[]>(() => defaultValues ?? []);

  const isOpen = useCallback(
    (itemValue: string) => {
      if (isMultiple) {
        const list =
          valuesProp !== undefined ? valuesProp : uMulti;
        return list.includes(itemValue);
      }
      const cur = valueProp !== undefined ? valueProp : uSingle;
      return cur === itemValue;
    },
    [isMultiple, valuesProp, uMulti, valueProp, uSingle],
  );

  const toggle = useCallback(
    (itemValue: string) => {
      if (isMultiple) {
        const list = valuesProp !== undefined ? [...valuesProp] : [...uMulti];
        const i = list.indexOf(itemValue);
        if (i >= 0) list.splice(i, 1);
        else list.push(itemValue);
        if (valuesProp !== undefined) {
          onValuesChange?.(list);
        } else {
          setUMulti(list);
          onValuesChange?.(list);
        }
        return;
      }
      const cur = valueProp !== undefined ? valueProp : uSingle;
      let next: string | null;
      if (cur === itemValue && collapsible) {
        next = null;
      } else {
        next = itemValue;
      }
      if (valueProp !== undefined) {
        onValueChange?.(next);
      } else {
        setUSingle(next);
        onValueChange?.(next);
      }
    },
    [
      isMultiple,
      valuesProp,
      uMulti,
      valueProp,
      uSingle,
      collapsible,
      onValuesChange,
      onValueChange,
    ],
  );

  const ctx = useMemo(
    () => ({
      mode: type,
      collapsible,
      isOpen,
      toggle,
    }),
    [type, collapsible, isOpen, toggle],
  );

  return (
    <AccordionRootContext.Provider value={ctx}>
      <div {...rest} className={joinClasses("pf-accordion", className)}>
        {children}
      </div>
    </AccordionRootContext.Provider>
  );
}
