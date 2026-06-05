import type { HTMLAttributes, ReactNode } from "react";

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "value"> {
  children?: ReactNode;
  /** Controlled active tab id */
  value?: string;
  /** Uncontrolled default */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** `horizontal` (default) or `vertical` tab strip */
  orientation?: "horizontal" | "vertical";
}

export interface TabsTriggerProps extends Omit<HTMLAttributes<HTMLButtonElement>, "value"> {
  children?: ReactNode;
  /** Stable id matching a `TabsContent` */
  value: string;
  disabled?: boolean;
}

export interface TabsContentProps extends Omit<HTMLAttributes<HTMLDivElement>, "value"> {
  children?: ReactNode;
  value: string;
  /** Keep mounted when inactive (still `hidden`) */
  forceMount?: boolean;
}
