import type { ButtonHTMLAttributes, ReactNode } from "react";

export const buttonVariants = ["contained", "outlined", "text"] as const;
export type ButtonVariant = (typeof buttonVariants)[number];

export const buttonColors = ["primary", "secondary", "error"] as const;
export type ButtonColor = (typeof buttonColors)[number];

export const buttonSizes = ["small", "medium", "large"] as const;
export type ButtonSize = (typeof buttonSizes)[number];

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
  fullWidth?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  className?: string;
  children?: ReactNode;
}
