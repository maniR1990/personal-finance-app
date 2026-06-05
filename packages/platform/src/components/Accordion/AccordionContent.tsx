import { joinClasses } from "../../utils/joinClasses";
import {
  useAccordionItem,
  useAccordionRoot,
} from "./AccordionContexts";
import type { AccordionContentProps } from "./Accordion.types";

export function AccordionContent({
  className,
  children,
  ...rest
}: AccordionContentProps) {
  const { isOpen } = useAccordionRoot();
  const { itemValue, headerId, panelId } = useAccordionItem();
  const open = isOpen(itemValue);

  return (
    <div
      {...rest}
      id={panelId}
      role="region"
      aria-labelledby={headerId}
      hidden={!open}
      className={joinClasses("pf-accordion__panel", className)}
    >
      <div className="pf-accordion__panel-inner">{children}</div>
    </div>
  );
}
