import type { PillProps } from "./Pill.types";
import { Icon } from "../Icon";
import { joinClasses } from "../../utils/joinClasses";

/**
 * Rounded chip for filters, tags, or removable tokens.
 */
export function Pill({
  children,
  className,
  tone = "default",
  size = "md",
  onDismiss,
  dismissLabel = "Remove",
  ...rest
}: PillProps) {
  return (
    <span
      {...rest}
      className={joinClasses(
        "pf-pill",
        `pf-pill--tone-${tone}`,
        `pf-pill--size-${size}`,
        onDismiss != null && "pf-pill--dismissible",
        className,
      )}
    >
      <span className="pf-pill__text">{children}</span>
      {onDismiss != null ? (
        <button
          type="button"
          className="pf-pill__dismiss"
          aria-label={dismissLabel}
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
        >
          <Icon name="x" size="sm" aria-hidden />
        </button>
      ) : null}
    </span>
  );
}
