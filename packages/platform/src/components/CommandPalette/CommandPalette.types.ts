import type { ReactNode } from "react";

export type CommandPaletteItem = {
  id: string;
  label: string;
  /** Optional keywords for fuzzy filter */
  keywords?: string;
  icon?: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
};

export type CommandPaletteGroup = {
  heading?: string;
  items: readonly CommandPaletteItem[];
};

export type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: readonly CommandPaletteGroup[];
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
};
