import type { BadgeProps } from "./Badge.types";
import { joinClasses } from "../../utils/joinClasses";

/**
 * Compact status or count label; squared corners.
 */
export function Badge({
  children,
  className,
  tone = "default",
  size = "md",
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={joinClasses(
        "pf-badge",
        `pf-badge--tone-${tone}`,
        `pf-badge--size-${size}`,
        className,
      )}
    >
      {children}
    </span>
  );
}
