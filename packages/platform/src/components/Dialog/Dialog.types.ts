import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export interface DialogProps {
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface DialogTriggerProps {
  children: ReactElement;
  asChild?: boolean;
  className?: string;
}

export interface DialogContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  className?: string;
  hideClose?: boolean;
}

export interface DialogDescriptionProps extends HTMLAttributes<HTMLElement> {
  children?: ReactNode;
  /**
   * `default` — lead paragraph under the title.
   * `hint` — screen-reader text (for `aria-describedby`) plus a compact [i] hover control for sighted users.
   */
  variant?: "default" | "hint";
  /** When `variant` is `hint`, used as the info control’s accessible name */
  hintLabel?: string;
}
