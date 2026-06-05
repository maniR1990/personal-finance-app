import type { InputHTMLAttributes, ReactNode } from "react";

export interface RadioGroupProps {
  children?: ReactNode;
  className?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
  errorMessage?: ReactNode;
  /** Controlled selected value */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  /** Stack options vertically (default) or in a row */
  orientation?: "vertical" | "horizontal";
  id?: string;
}

export interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "name" | "checked"> {
  value: string;
  label?: ReactNode;
  className?: string;
  disabled?: boolean;
}
