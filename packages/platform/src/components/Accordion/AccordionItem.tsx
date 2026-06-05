import { useId } from "react";
import { joinClasses } from "../../utils/joinClasses";
import { AccordionItemContext } from "./AccordionContexts";
import type { AccordionItemProps } from "./Accordion.types";

export function AccordionItem({
  value,
  className,
  children,
  ...rest
}: AccordionItemProps) {
  const uid = useId().replace(/:/g, "");
  const headerId = `pf-acc-h-${uid}`;
  const panelId = `pf-acc-p-${uid}`;

  return (
    <AccordionItemContext.Provider
      value={{ itemValue: value, headerId, panelId }}
    >
      <div
        {...rest}
        className={joinClasses("pf-accordion__item", className)}
        data-accordion-item={value}
      >
        {children}
      </div>
    </AccordionItemContext.Provider>
  );
}
