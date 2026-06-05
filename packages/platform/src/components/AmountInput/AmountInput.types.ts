import type { InputHTMLAttributes, ReactNode } from "react";

export interface AmountInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> {
  /** Currency symbol shown as a left-side prefix. Defaults to "₹". */
  currency?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
  errorMessage?: ReactNode;
  fullWidth?: boolean;
  id?: string;
  /** Applied to the root wrapper div. */
  className?: string;
  /** Applied to the native <input>. */
  inputClassName?: string;
}
