"use client";

import {
  useCallback,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { toast } from "../components/Toaster";

export type UseOptimisticListOptions<T> = {
  /** Persist after local optimistic apply — failures roll back and toast */
  onPersist?: (items: readonly T[]) => Promise<void>;
  errorMessage?: string;
};

/**
 * Optimistic list mutations for dense tables — reorder, patch rows, instant UI with rollback.
 */
export function useOptimisticList<T extends { id: string }>(
  initialItems: readonly T[],
  options: UseOptimisticListOptions<T> = {},
) {
  const [committed, setCommitted] = useState(() => [...initialItems]);
  const committedRef = useRef(committed);
  committedRef.current = committed;

  const [optimistic, setOptimistic] = useOptimistic(
    committed,
    (_current, next: T[]) => next,
  );
  const [isPending, startTransition] = useTransition();

  const apply = useCallback(
    (next: T[], shouldPersist: boolean) => {
      const snapshot = committedRef.current;
      startTransition(async () => {
        setOptimistic(next);
        if (!shouldPersist || options.onPersist == null) {
          setCommitted(next);
          return;
        }
        try {
          await options.onPersist(next);
          setCommitted(next);
        } catch {
          setCommitted([...snapshot]);
          toast.error(
            options.errorMessage ?? "Could not save your changes.",
          );
        }
      });
    },
    [options, setOptimistic],
  );

  const setItems = useCallback(
    (next: T[], shouldPersist = false) => {
      apply(next, shouldPersist);
    },
    [apply],
  );

  const reorderByIds = useCallback(
    (orderedIds: readonly string[]) => {
      const map = new Map(committedRef.current.map((row) => [row.id, row]));
      const next = orderedIds
        .map((id) => map.get(id))
        .filter((row): row is T => row != null);
      if (next.length !== committedRef.current.length) return;
      apply(next, true);
    },
    [apply],
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<T>) => {
      const next = committedRef.current.map((row) =>
        row.id === id ? { ...row, ...patch } : row,
      );
      apply(next, true);
    },
    [apply],
  );

  return {
    items: optimistic,
    isPending,
    setItems,
    reorderByIds,
    updateItem,
  };
}
