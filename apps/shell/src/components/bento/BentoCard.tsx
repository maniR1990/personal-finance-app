import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/cn";

export type BentoCardVariant = "metric" | "primary" | "compact";

export interface BentoCardProps extends HTMLAttributes<HTMLElement> {
  title: string;
  description?: string;
  action?: ReactNode;
  variant?: BentoCardVariant;
  children?: ReactNode;
  areaClassName?: string;
}

export function BentoCard({
  title,
  description,
  action,
  variant = "primary",
  children,
  className,
  areaClassName,
  ...rest
}: BentoCardProps) {
  return (
    <article
      {...rest}
      className={cn(
        "pf-bento-card",
        variant === "metric" && "pf-bento-card--metric",
        variant === "primary" && "pf-bento-card--primary",
        variant === "compact" && "pf-bento-card--compact",
        areaClassName,
        className,
      )}
    >
      <header className="pf-bento-card__header">
        <div>
          <h2 className="pf-bento-card__title">{title}</h2>
          {description ? (
            <p className="pf-bento-card__description">{description}</p>
          ) : null}
        </div>
        {action ? <div>{action}</div> : null}
      </header>
      {children != null ? (
        <div className="pf-bento-card__body">{children}</div>
      ) : null}
    </article>
  );
}

export function BentoMetricValue({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={cn("pf-bento-card__metric-value", className)}>{children}</p>;
}
