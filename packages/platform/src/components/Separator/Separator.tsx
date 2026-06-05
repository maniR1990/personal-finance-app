import type { SeparatorProps } from "./Separator.types";
import { joinClasses } from "../../utils/joinClasses";

/**
 * Visual divider between blocks or inline groups. Prefer `decorative` for layout-only breaks.
 */
export function Separator({
  orientation = "horizontal",
  decorative = true,
  className,
  ...rest
}: SeparatorProps) {
  return (
    <div
      {...rest}
      role={decorative ? "none" : "separator"}
      aria-orientation={decorative ? undefined : orientation}
      aria-hidden={decorative ? true : undefined}
      className={joinClasses(
        "pf-separator",
        orientation === "vertical" && "pf-separator--vertical",
        className,
      )}
    />
  );
}
