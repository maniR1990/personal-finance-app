"use client";

import type { TableElementProps } from "./Table.types";
import { useTableKeyboard } from "./TableKeyboardContext";
import { joinClasses } from "./utils";

/** Native `<table>` with design-system styles. Place {@link TableHeader} and {@link TableBody} inside. */
export function TableElement({
  children,
  className,
  onKeyDown,
  ...rest
}: TableElementProps) {
  const keyboard = useTableKeyboard();

  return (
    <table
      {...rest}
      className={joinClasses("pf-table__element", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) {
          keyboard?.handleTableKeyDown(event);
        }
      }}
    >
      {children}
    </table>
  );
}
