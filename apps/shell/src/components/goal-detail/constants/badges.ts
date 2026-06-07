import { formatInr } from "../../../lib/metrics";
import type { GoalContribution } from "../types";
import { COPY } from "./copy";

export type ContributionState =
  | "seeded"
  | "edited"
  | "skipped"
  | "manual"
  | "opening-balance";

export interface BadgeConfig {
  /** Badge label — may embed dynamic "WAS ₹X" text for edited/skipped rows. */
  label: (c: GoalContribution) => string;
  /** CSS custom property name for the status dot color. */
  dotColorVar: string;
  /** CSS class applied to the amount cell. */
  amountClass: string;
  canEdit: boolean;
  canDelete: boolean;
  /** Ghost hint shown inside the edit form. Null = no hint. */
  auditHint: ((seededRupees: number) => string) | null;
}

/** Derive contribution display state from the record's fields.
 *  Add new states here — zero `if` branches in rendering components. */
export function resolveState(c: GoalContribution): ContributionState {
  if (c.type === "OPENING_BALANCE") return "opening-balance";
  if (c.type === "MANUAL") return "manual";
  if (c.status === "SKIPPED") return "skipped";
  if (c.isEdited) return "edited";
  return "seeded";
}

function wasLabel(seededPaise: number): string {
  return `WAS ${formatInr(Math.floor(seededPaise / 100))}`;
}

export const BADGE_CONFIG: Record<ContributionState, BadgeConfig> = {
  seeded: {
    label:       () => COPY.badges.seeded,
    dotColorVar: "--c-text-3",
    amountClass: "pf-contrib__amount--positive",
    canEdit:     true,
    canDelete:   false,
    auditHint:   (rupees) => COPY.contributions.auditHint(formatInr(rupees)),
  },

  edited: {
    label:       (c) => `${COPY.badges.edited} · ${wasLabel(c.seededAmount)}`,
    dotColorVar: "--c-warning",
    amountClass: "pf-contrib__amount--positive",
    canEdit:     true,
    canDelete:   false,
    auditHint:   null,
  },

  skipped: {
    label:       (c) => `${COPY.badges.skipped} · ${wasLabel(c.seededAmount)}`,
    dotColorVar: "--c-text-3",
    amountClass: "pf-contrib__amount--muted",
    canEdit:     true,
    canDelete:   false,
    auditHint:   null,
  },

  manual: {
    label:       () => COPY.badges.manual,
    dotColorVar: "--c-success",
    amountClass: "pf-contrib__amount--positive",
    canEdit:     true,
    canDelete:   true,
    auditHint:   null,
  },

  "opening-balance": {
    label:       () => COPY.badges.openingBalance,
    dotColorVar: "--pf-contrib-dot-purple",
    amountClass: "pf-contrib__amount--neutral",
    canEdit:     false,
    canDelete:   false,
    auditHint:   null,
  },
};
