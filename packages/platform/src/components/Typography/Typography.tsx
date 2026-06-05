import type { ElementType } from "react";
import type { TypographyProps, TypographyVariant } from "./Typography.types";

const variantClass: Record<TypographyVariant, string> = {
  h1: "pf-typography--h1",
  h2: "pf-typography--h2",
  h3: "pf-typography--h3",
  h4: "pf-typography--h4",
  h5: "pf-typography--h5",
  h6: "pf-typography--h6",
  subtitle1: "pf-typography--subtitle1",
  subtitle2: "pf-typography--subtitle2",
  body1: "pf-typography--body1",
  body2: "pf-typography--body2",
  caption: "pf-typography--caption",
  overline: "pf-typography--overline",
};

const defaultElement: Record<TypographyVariant, ElementType> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
  subtitle1: "h6",
  subtitle2: "h6",
  body1: "p",
  body2: "p",
  caption: "span",
  overline: "span",
};

function joinClasses(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Semantic text with design-system typography variants.
 */
export function Typography({
  variant = "body1",
  component,
  color = "primary",
  className,
  children,
  ...rest
}: TypographyProps) {
  const Component = component ?? defaultElement[variant];
  const classes = joinClasses(
    "pf-typography",
    variantClass[variant],
    color !== "primary" && `pf-typography--color-${color}`,
    className,
  );

  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
