import { createConsola } from "@personalfinance/kernel";

/**
 * Browser-safe structured logger for the UI layer (consola from kernel).
 */
const base = createConsola({
  level: process.env.NODE_ENV === "production" ? 1 : 4,
  defaults: { tag: "ui" },
});

export const uiLogger = base.withTag("ui");

export function logUiEvent(
  message: string,
  context?: Record<string, unknown>,
): void {
  uiLogger.info(message, context ?? {});
}
