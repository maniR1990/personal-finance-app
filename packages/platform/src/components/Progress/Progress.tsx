import { joinClasses } from "../../utils/joinClasses";
import type { ProgressProps } from "./Progress.types";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

/**
 * Linear progress (determinate or indeterminate). Use after saves, imports, or budgets loading.
 */
export function Progress({
  value = 0,
  max = 100,
  indeterminate = false,
  size = "md",
  label,
  className,
  ...rest
}: ProgressProps) {
  const pct = indeterminate
    ? undefined
    : clamp((value / max) * 100, 0, 100);

  return (
    <div
      {...rest}
      role="progressbar"
      aria-label={label}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : max}
      aria-valuenow={indeterminate ? undefined : clamp(value, 0, max)}
      aria-valuetext={indeterminate ? undefined : `${Math.round(pct ?? 0)}%`}
      className={joinClasses(
        "pf-progress",
        `pf-progress--size-${size}`,
        indeterminate && "pf-progress--indeterminate",
        className,
      )}
    >
      <div className="pf-progress__track">
        <div
          className="pf-progress__fill"
          style={
            indeterminate || pct === undefined
              ? undefined
              : { width: `${pct}%` }
          }
        />
      </div>
    </div>
  );
}
