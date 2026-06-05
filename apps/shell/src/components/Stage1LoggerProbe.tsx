"use client";

import { useEffect } from "react";
import { logUiEvent } from "../lib/logger";

/**
 * Single mount probe: proves Client Components can emit structured UI logs.
 */
export function Stage1LoggerProbe() {
  useEffect(() => {
    logUiEvent("stage1.ui.mount", {
      stage: 1,
      component: "Stage1LoggerProbe",
    });
  }, []);

  return (
    <p aria-hidden className="pf-text-muted pf-status">
      Logger probe mounted (check console).
    </p>
  );
}
