import type { RefObject } from "react";

export type TabsContextValue = {
  value: string;
  setValue: (next: string) => void;
  baseId: string;
  listRef: RefObject<HTMLDivElement | null>;
};
