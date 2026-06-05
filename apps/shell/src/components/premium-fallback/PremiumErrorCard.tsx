"use client";

import { AlertCircle } from "lucide-react";
import type { FallbackProps } from "react-error-boundary";
import { cn } from "../../lib/cn";

export type PremiumErrorCardProps = Pick<FallbackProps, "resetErrorBoundary"> & {
  className?: string;
  /** Optional body copy — keep short and calm */
  description?: string;
};

const defaultDescription =
  "We could not read data from your local database. Your information is still on this device; nothing was sent away.";

/** Soft, minimal error fallback — pairs with `react-error-boundary` */
export function PremiumErrorCard({
  resetErrorBoundary,
  className,
  description = defaultDescription,
}: PremiumErrorCardProps) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-md flex-col items-center rounded-2xl border border-stone-200/90 bg-white/90 px-8 py-10 text-center shadow-[0_1px_3px_rgba(15,23,42,0.06)] backdrop-blur-[2px]",
        "dark:border-zinc-800 dark:bg-zinc-950/55",
        className,
      )}
    >
      <div
        className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/[0.07] text-amber-700/80 ring-1 ring-amber-700/10 dark:bg-amber-400/[0.06] dark:text-amber-300/70 dark:ring-amber-300/15"
        aria-hidden
      >
        <AlertCircle className="h-5 w-5" strokeWidth={1.5} />
      </div>

      <h2 className="text-balance text-[0.95rem] font-medium tracking-tight text-stone-800 dark:text-zinc-100">
        Unable to load data.
      </h2>

      <p className="mt-2.5 max-w-[28ch] text-pretty text-[0.8125rem] leading-relaxed text-stone-500 dark:text-zinc-400">
        {description}
      </p>

      <button
        type="button"
        className={cn(
          "mt-8 inline-flex items-center justify-center rounded-lg border border-stone-200/95 bg-white px-5 py-2.5 text-[0.8125rem] font-medium text-stone-800",
          "transition-[background-color,box-shadow,color] duration-150",
          "hover:border-stone-300 hover:bg-stone-50/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-400/40 active:scale-[0.99]",
          "dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-100 dark:hover:border-zinc-600 dark:hover:bg-zinc-800/50",
        )}
        onClick={resetErrorBoundary}
      >
        Try again
      </button>
    </div>
  );
}
