import { Icon } from "../Icon";
import { useTableRowExpand } from "./TableRowExpandContext";
import { joinClasses } from "./utils";

export interface TableExpanderButtonProps {
  className?: string;
  /** Visible label for the control (also used as default `aria-label`) */
  label?: string;
}

/**
 * Chevron control for collapsible rows. Must sit inside a `TableRow` that defines
 * `nested`, `nestedColSpan`, and `expanded` / `onExpandedChange` (or `defaultExpanded`).
 */
export function TableExpanderButton({
  className,
  label = "Toggle nested rows",
}: TableExpanderButtonProps) {
  const { panelId, expanded, toggle } = useTableRowExpand();

  return (
    <button
      type="button"
      className={joinClasses("pf-table__expander", className)}
      aria-expanded={expanded}
      aria-controls={panelId}
      aria-label={label}
      onClick={toggle}
    >
      <span className="pf-table__expander-icon" aria-hidden>
        <Icon name={expanded ? "caretDown" : "caretRight"} size="sm" />
      </span>
    </button>
  );
}
