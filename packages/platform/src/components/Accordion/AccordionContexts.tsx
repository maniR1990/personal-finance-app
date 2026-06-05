"use client";

import { createContext, useContext } from "react";

export type AccordionRootContextType = {
  mode: "single" | "multiple";
  collapsible: boolean;
  isOpen: (itemValue: string) => boolean;
  toggle: (itemValue: string) => void;
};

export const AccordionRootContext =
  createContext<AccordionRootContextType | null>(null);

export function useAccordionRoot(): AccordionRootContextType {
  const ctx = useContext(AccordionRootContext);
  if (ctx == null) {
    throw new Error(
      "AccordionItem and its children must be used within <Accordion>",
    );
  }
  return ctx;
}

export type AccordionItemContextType = {
  itemValue: string;
  headerId: string;
  panelId: string;
};

export const AccordionItemContext =
  createContext<AccordionItemContextType | null>(null);

export function useAccordionItem(): AccordionItemContextType {
  const ctx = useContext(AccordionItemContext);
  if (ctx == null) {
    throw new Error(
      "AccordionTrigger and AccordionContent must be used within <AccordionItem>",
    );
  }
  return ctx;
}
