"use client";

import { createContext, useContext, type ReactNode } from "react";

const TableSortableContext = createContext(false);

export function TableSortableActiveProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <TableSortableContext.Provider value>
      {children}
    </TableSortableContext.Provider>
  );
}

export function useTableSortableActive() {
  return useContext(TableSortableContext);
}
