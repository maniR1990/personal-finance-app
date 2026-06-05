import type { HTMLAttributes, ReactNode } from "react";

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "type"> {
  children?: ReactNode;
  type?: "single" | "multiple";
  /** When `type` is `single`, allow closing the last open item (default true). */
  collapsible?: boolean;
  /** Controlled — single mode */
  value?: string | null;
  /** Uncontrolled — single */
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  /** Controlled — multiple */
  values?: string[];
  defaultValues?: string[];
  onValuesChange?: (values: string[]) => void;
}

export interface AccordionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, "value"> {
  children?: ReactNode;
  value: string;
}

export interface AccordionTriggerProps extends HTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}

export interface AccordionContentProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}
