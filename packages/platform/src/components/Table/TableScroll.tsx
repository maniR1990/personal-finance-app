import type { TableScrollProps } from "./Table.types";
import { joinClasses } from "./utils";

/** Horizontal scroll wrapper around the native `<table>`. */
export function TableScroll({ children, className, ...rest }: TableScrollProps) {
  return (
    <div {...rest} className={joinClasses("pf-table__scroll", className)}>
      {children}
    </div>
  );
}
