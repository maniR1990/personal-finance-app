import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

export const typographyVariants = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "subtitle1",
  "subtitle2",
  "body1",
  "body2",
  "caption",
  "overline",
] as const;

export type TypographyVariant = (typeof typographyVariants)[number];

export const typographyColors = [
  "primary",
  "secondary",
  "muted",
  "error",
  "inherit",
] as const;

export type TypographyColor = (typeof typographyColors)[number];

export interface TypographyProps extends ComponentPropsWithoutRef<"p"> {
  variant?: TypographyVariant;
  component?: ElementType;
  color?: TypographyColor;
  className?: string;
  children?: ReactNode;
}
