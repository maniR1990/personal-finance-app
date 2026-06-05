import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  label?: ReactNode;
  helperText?: ReactNode;
  error?: boolean;
  errorMessage?: ReactNode;
  fullWidth?: boolean;
  id?: string;
  /** Applied to the root wrapper (not the native input). */
  className?: string;
  /** Applied to the native `<input>`. */
  inputClassName?: string;
}
