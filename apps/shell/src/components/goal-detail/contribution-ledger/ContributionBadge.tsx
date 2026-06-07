"use client";

import { BADGE_CONFIG, resolveState } from "../constants/badges";
import type { GoalContribution } from "../types";

interface Props {
  contribution: GoalContribution;
}

/** Pure display badge — reads BADGE_CONFIG[state]; zero inline if-branches. */
export function ContributionBadge({ contribution }: Props) {
  const state = resolveState(contribution);
  const config = BADGE_CONFIG[state];
  const label = config.label(contribution);

  return (
    <span className={`pf-contrib__badge pf-contrib__badge--${state}`}>
      {label}
    </span>
  );
}
