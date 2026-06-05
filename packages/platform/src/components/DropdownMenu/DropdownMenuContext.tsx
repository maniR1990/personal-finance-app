"use client";

import { createContext, useContext, type RefObject } from "react";

export type DropdownMenuContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  menuId: string;
  triggerRef: RefObject<HTMLElement | null>;
};

export const DropdownMenuContext =
  createContext<DropdownMenuContextValue | null>(null);

export function useDropdownMenu(): DropdownMenuContextValue {
  const ctx = useContext(DropdownMenuContext);
  if (ctx == null) {
    throw new Error("DropdownMenu components must be used within DropdownMenu");
  }
  return ctx;
}
