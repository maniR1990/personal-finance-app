import { Button } from "../Button";
import { Icon } from "../Icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../DropdownMenu";
import type { TableActionMenuProps } from "./TableActionMenu.types";

/**
 * Row actions for data tables. Menu portals above the table (`z-index`) and
 * escapes `overflow: hidden` on `.pf-table`.
 */
export function TableActionMenu({
  items,
  onSelect,
  triggerLabel = "Row actions",
  className,
  disabled,
}: TableActionMenuProps) {
  return (
    <div className={className ? `pf-table-action-menu ${className}` : "pf-table-action-menu"}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={disabled}>
          <Button
            type="button"
            variant="text"
            size="small"
            aria-label={triggerLabel}
            disabled={disabled}
            startIcon={<Icon name="dotsThreeVertical" size="md" aria-hidden />}
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" side="bottom">
          {items.map((item) => (
            <DropdownMenuItem
              key={item.value}
              disabled={item.disabled}
              destructive={item.destructive}
              onSelect={() => onSelect(item.value)}
            >
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
