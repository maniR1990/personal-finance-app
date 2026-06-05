import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export type DropdownMenuAlign = "start" | "end" | "center";
export type DropdownMenuSide = "top" | "bottom";

export interface DropdownMenuProps {
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface DropdownMenuTriggerProps {
  children: ReactElement;
  asChild?: boolean;
  disabled?: boolean;
  className?: string;
}

export interface DropdownMenuContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  align?: DropdownMenuAlign;
  side?: DropdownMenuSide;
  sideOffset?: number;
}

export interface DropdownMenuItemProps extends HTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
  className?: string;
  disabled?: boolean;
  destructive?: boolean;
  onSelect?: () => void;
}
