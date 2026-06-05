"use client";

import type { TableProps } from "./Table.types";
import { TableKeyboardProvider } from "./TableKeyboardContext";
import { joinClasses } from "./utils";

/**
 * Root layout for a data table: toolbar, scrollable `<table>`, and pagination.
 * Set `keyboardNavigation` for Excel-style Tab / arrow grid and Enter-to-edit on cells.
 */
export function Table({
  children,
  className,
  striped,
  stickyHeader,
  stickyHeaderOffset,
  compact,
  responsive = "scroll",
  keyboardNavigation = false,
  style,
  ...rest
}: TableProps) {
  const root = (
    <div
      {...rest}
      style={{
        ...(stickyHeaderOffset != null && stickyHeaderOffset !== ""
          ? { "--pf-table-sticky-top": stickyHeaderOffset }
          : {}),
        ...style,
      }}
      className={joinClasses(
        "pf-table",
        striped && "pf-table--striped",
        stickyHeader && "pf-table--sticky-header",
        compact && "pf-table--compact",
        keyboardNavigation && "pf-table--keyboard-nav",
        responsive === "stack" && "pf-table--responsive-stack",
        responsive === "scroll" && "pf-table--responsive-scroll",
        className,
      )}
    >
      {children}
    </div>
  );

  if (!keyboardNavigation) {
    return root;
  }

  return <TableKeyboardProvider enabled>{root}</TableKeyboardProvider>;
}
