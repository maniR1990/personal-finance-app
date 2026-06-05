"use client";

import { createContext, useContext, type ReactNode } from "react";

const TableRowNavContext = createContext<number | undefined>(undefined);

export function TableRowNavProvider({
  rowIndex,
  children,
}: {
  rowIndex: number;
  children: ReactNode;
}) {
  return (
    <TableRowNavContext.Provider value={rowIndex}>
      {children}
    </TableRowNavContext.Provider>
  );
}

export function useTableRowNavIndex() {
  return useContext(TableRowNavContext);
}
