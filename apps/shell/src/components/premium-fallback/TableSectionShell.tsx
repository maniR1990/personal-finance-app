"use client";

import { Suspense, useState, type ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { PremiumErrorCard } from "./PremiumErrorCard";
import { TableSkeleton } from "./TableSkeleton";

export type TableSectionShellProps = {
  children: ReactNode;
  suspenseFallback?: ReactNode;
};

/**
 * Outer `ErrorBoundary` + inner `Suspense` preset for data tables.
 * Remount attempt counter ensures `use()-backed retries get a fresh promise after “Try again”.
 */
export function TableSectionShell({
  children,
  suspenseFallback,
}: TableSectionShellProps) {
  const [attemptId, setAttemptId] = useState(0);

  return (
    <ErrorBoundary
      key={attemptId}
      FallbackComponent={() => (
        <PremiumErrorCard
          resetErrorBoundary={() => {
            setAttemptId((id) => id + 1);
          }}
        />
      )}
    >
      <Suspense fallback={suspenseFallback ?? <TableSkeleton />}>
        {children}
      </Suspense>
    </ErrorBoundary>
  );
}
