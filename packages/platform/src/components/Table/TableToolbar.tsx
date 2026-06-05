import type { ReactNode } from "react";
import { InfoHover } from "../InfoHover";
import type { TableToolbarProps } from "./Table.types";
import { joinClasses } from "./utils";

function infoLabelForDescription(description: ReactNode): string {
  if (typeof description === "string") {
    const t = description.trim();
    return t.length > 0 ? t : "More information";
  }
  return "More information about this table";
}

/**
 * Top bar for table title, description, and actions (search, filters, buttons).
 * Optional `description` is shown in a compact [i] hover panel so the toolbar stays short.
 */
export function TableToolbar({
  children,
  className,
  title,
  description,
  actions,
  ...rest
}: TableToolbarProps) {
  const hasTitle = title != null && title !== "";
  const hasDescription = description != null && description !== "";
  const hasMeta = hasTitle || hasDescription;

  return (
    <div {...rest} className={joinClasses("pf-table__toolbar", className)}>
      {hasMeta ? (
        <div className="pf-table__toolbar-meta">
          <div className="pf-table__toolbar-heading">
            {hasTitle ? (
              <h2 className="pf-table__toolbar-title">{title}</h2>
            ) : null}
            {hasDescription ? (
              <InfoHover
                className="pf-table__toolbar-info"
                label={infoLabelForDescription(description)}
                content={
                  typeof description === "string" ? (
                    <p className="pf-info-hover__text">{description}</p>
                  ) : (
                    <div className="pf-info-hover__rich">{description}</div>
                  )
                }
              />
            ) : null}
          </div>
        </div>
      ) : null}
      {actions != null ? (
        <div className="pf-table__toolbar-actions">{actions}</div>
      ) : null}
      {children != null ? (
        <div className="pf-table__toolbar-slot">{children}</div>
      ) : null}
    </div>
  );
}
