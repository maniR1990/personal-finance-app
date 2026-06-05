"use client";

import { createContext, useContext } from "react";

export type TableRowExpandContextValue = {
  /** `id` on the nested panel `<td>` for `aria-controls` */
  panelId: string;
  expanded: boolean;
  toggle: () => void;
};

export const TableRowExpandContext =
  createContext<TableRowExpandContextValue | null>(null);

export function useTableRowExpand(): TableRowExpandContextValue {
  const ctx = useContext(TableRowExpandContext);
  if (ctx == null) {
    throw new Error(
      "TableExpanderButton must be used inside an expandable TableRow (with nested + nestedColSpan).",
    );
  }
  return ctx;
}
