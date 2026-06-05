import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

export type BentoGridLayout = "dashboard" | "analytics" | "default";

export interface BentoGridProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  layout?: BentoGridLayout;
}

export function BentoGrid({
  children,
  className,
  layout = "default",
  ...rest
}: BentoGridProps) {
  return (
    <div
      {...rest}
      className={cn(
        "pf-bento-grid",
        layout === "dashboard" && "pf-bento-grid--dashboard",
        layout === "analytics" && "pf-bento-grid--analytics",
        className,
      )}
    >
      {children}
    </div>
  );
}
