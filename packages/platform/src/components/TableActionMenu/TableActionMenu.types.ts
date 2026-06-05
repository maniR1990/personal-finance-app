import type { ReactNode } from "react";

export interface TableActionMenuItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
}

export interface TableActionMenuProps {
  items: TableActionMenuItem[];
  onSelect: (value: string) => void;
  /** Accessible name for the trigger (default: "Row actions") */
  triggerLabel?: string;
  className?: string;
  disabled?: boolean;
}
