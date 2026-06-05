import { Icon } from "../Icon";
import { joinClasses } from "../../utils/joinClasses";
import {
  useAccordionItem,
  useAccordionRoot,
} from "./AccordionContexts";
import type { AccordionTriggerProps } from "./Accordion.types";

export function AccordionTrigger({
  className,
  children,
  ...rest
}: AccordionTriggerProps) {
  const { isOpen, toggle } = useAccordionRoot();
  const { itemValue, headerId, panelId } = useAccordionItem();
  const open = isOpen(itemValue);

  return (
    <button
      {...rest}
      type="button"
      id={headerId}
      className={joinClasses("pf-accordion__trigger", className)}
      aria-expanded={open}
      aria-controls={panelId}
      onClick={() => toggle(itemValue)}
    >
      <span className="pf-accordion__trigger-inner">{children}</span>
      <span className="pf-accordion__chevron" aria-hidden>
        <Icon name={open ? "caretDown" : "caretRight"} size="sm" />
      </span>
    </button>
  );
}
