"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type CrossFilterContextValue = {
  categoryId: string | null;
  setCategoryId: (id: string | null) => void;
  clear: () => void;
};

const CrossFilterContext = createContext<CrossFilterContextValue | null>(null);

export function CrossFilterProvider({ children }: { children: ReactNode }) {
  const [categoryId, setCategoryIdState] = useState<string | null>(null);

  const setCategoryId = useCallback((id: string | null) => {
    setCategoryIdState(id);
  }, []);

  const clear = useCallback(() => setCategoryIdState(null), []);

  const value = useMemo(
    () => ({ categoryId, setCategoryId, clear }),
    [categoryId, setCategoryId, clear],
  );

  return (
    <CrossFilterContext.Provider value={value}>
      {children}
    </CrossFilterContext.Provider>
  );
}

export function useCrossFilter(): CrossFilterContextValue {
  const ctx = useContext(CrossFilterContext);
  if (ctx == null) {
    throw new Error("useCrossFilter must be used within CrossFilterProvider");
  }
  return ctx;
}
