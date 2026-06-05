import type { TableHeaderProps } from "./Table.types";
import { joinClasses } from "./utils";

export function TableHeader({
  children,
  className,
  ...rest
}: TableHeaderProps) {
  return (
    <thead {...rest} className={joinClasses("pf-table__head", className)}>
      {children}
    </thead>
  );
}
