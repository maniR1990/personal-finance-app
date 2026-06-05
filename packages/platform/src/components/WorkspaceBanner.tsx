import { appDisplayName } from "@personalfinance/core";

/**
 * Thin presentational shell used to prove workspace + Next transpile wiring.
 */
export function WorkspaceBanner() {
  return (
    <p className="pf-banner">
      {appDisplayName()} — kernel / core / platform linked
    </p>
  );
}
