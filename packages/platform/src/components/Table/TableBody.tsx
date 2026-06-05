"use client";

import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
} from "react";
import type { TableBodyProps, TableRowProps } from "./Table.types";
import { TableRowNavProvider } from "./TableRowNavContext";
import { joinClasses } from "./utils";

export function TableBody({ children, className, ...rest }: TableBodyProps) {
  let rowIndex = 0;

  const mapped = Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    const index = rowIndex;
    rowIndex += 1;
    return (
      <TableRowNavProvider rowIndex={index}>
        {cloneElement(child as ReactElement<TableRowProps>, {
          "data-pf-table-row": index,
        })}
      </TableRowNavProvider>
    );
  });

  return (
    <tbody {...rest} className={joinClasses("pf-table__body", className)}>
      {mapped}
    </tbody>
  );
}
