"use client";

import { createContext, useContext } from "react";

export type DialogContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
  setTitleId: (id: string) => void;
  setDescriptionId: (id: string) => void;
};

export const DialogContext = createContext<DialogContextValue | null>(null);

export function useDialog(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (ctx == null) {
    throw new Error("Dialog components must be used within Dialog");
  }
  return ctx;
}
