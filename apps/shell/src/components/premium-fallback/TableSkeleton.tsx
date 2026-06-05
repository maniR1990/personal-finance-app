"use client";

import { cn } from "../../lib/cn";

export type TableSkeletonProps = {
  className?: string;
};

const pulse =
  "h-3.5 shrink-0 rounded-md bg-stone-200/85 animate-pulse motion-reduce:animate-none dark:bg-zinc-600/55";

/** Simulated finance table: header + four body rows — wide category, two numeric columns */
export function TableSkeleton({ className }: TableSkeletonProps) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading table"
      className={cn(
        "w-full max-w-4xl overflow-hidden rounded-xl border border-stone-200/85 bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.05)] backdrop-blur-[2px]",
        "dark:border-zinc-800 dark:bg-zinc-950/40",
        className,
      )}
    >
      <div className="border-b border-stone-100 bg-stone-50/55 px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900/30">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-8 gap-y-2">
          <div className="min-w-0">
            <div className={cn(pulse, "w-full max-w-[14rem]")} aria-hidden />
          </div>
          <div className="flex w-28 justify-end">
            <div className={cn(pulse, "w-20")} aria-hidden />
          </div>
          <div className="flex w-24 justify-end">
            <div className={cn(pulse, "w-[4.5rem]")} aria-hidden />
          </div>
        </div>
      </div>

      <div className="divide-y divide-stone-100 px-5 py-1 dark:divide-zinc-800">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={`tb-sk-${i}`}
            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-8 py-4"
          >
            <div className="min-w-0 pr-2">
              <div className={cn(pulse, "w-[min(100%,22rem)]")} aria-hidden />
            </div>
            <div className="flex w-28 justify-end tabular-nums">
              <div className={cn(pulse, "w-20")} aria-hidden />
            </div>
            <div className="flex w-24 justify-end tabular-nums">
              <div className={cn(pulse, "w-14")} aria-hidden />
            </div>
          </div>
        ))}
      </div>

      <span className="sr-only">Loading table data.</span>
    </div>
  );
}
