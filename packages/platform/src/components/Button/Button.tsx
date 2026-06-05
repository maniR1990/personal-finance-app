import type { ButtonProps } from "./Button.types";

function joinClasses(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Action control with contained, outlined, and text variants.
 */
export function Button({
  variant = "contained",
  color = "primary",
  size = "medium",
  fullWidth,
  type = "button",
  disabled,
  startIcon,
  endIcon,
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      className={joinClasses(
        "pf-button",
        `pf-button--variant-${variant}`,
        `pf-button--color-${color}`,
        `pf-button--size-${size}`,
        fullWidth && "pf-button--full-width",
        className,
      )}
    >
      {startIcon != null ? (
        <span className="pf-button__icon pf-button__icon--start" aria-hidden>
          {startIcon}
        </span>
      ) : null}
      {children != null && children !== "" ? (
        <span className="pf-button__label">{children}</span>
      ) : null}
      {endIcon != null ? (
        <span className="pf-button__icon pf-button__icon--end" aria-hidden>
          {endIcon}
        </span>
      ) : null}
    </button>
  );
}
