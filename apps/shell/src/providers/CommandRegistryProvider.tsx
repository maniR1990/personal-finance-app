"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type CommandAction =
  | "new-expense"
  | "new-income"
  | "transfer"
  | "new-goal"
  | "pay-cc";

type CommandRegistry = {
  registerHandler: (action: CommandAction, fn: () => void) => () => void;
  run: (action: CommandAction) => void;
};

const CommandRegistryContext = createContext<CommandRegistry | null>(null);

export function CommandRegistryProvider({ children }: { children: ReactNode }) {
  const [handlers, setHandlers] = useState<Partial<Record<CommandAction, () => void>>>(
    {},
  );

  const registerHandler = useCallback((action: CommandAction, fn: () => void) => {
    setHandlers((prev) => ({ ...prev, [action]: fn }));
    return () => {
      setHandlers((prev) => {
        const next = { ...prev };
        delete next[action];
        return next;
      });
    };
  }, []);

  const run = useCallback(
    (action: CommandAction) => {
      handlers[action]?.();
    },
    [handlers],
  );

  const value = useMemo(
    () => ({ registerHandler, run }),
    [registerHandler, run],
  );

  return (
    <CommandRegistryContext.Provider value={value}>
      {children}
    </CommandRegistryContext.Provider>
  );
}

export function useCommandRegistry(): CommandRegistry {
  const ctx = useContext(CommandRegistryContext);
  if (ctx == null) {
    throw new Error("useCommandRegistry must be used within CommandRegistryProvider");
  }
  return ctx;
}
