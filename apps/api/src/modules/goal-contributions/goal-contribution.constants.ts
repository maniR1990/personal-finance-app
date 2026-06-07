/** Maximum goals processed per transaction in the rollover seeder. Prevents long-running locks. */
export const SEEDER_BATCH_SIZE = 50;

/** MongoDB statement timeout for seeder transactions (milliseconds). */
export const SEEDER_STATEMENT_TIMEOUT_MS = 30_000;

/** Days since last contribution before a goal is flagged needsAttention. */
export const ATTENTION_THRESHOLD_DAYS = 45;

/** Category types that contain goal items eligible for contribution seeding. */
export const GOAL_CATEGORY_TYPES = ["SINKING_FUND", "INVESTMENT"] as const;

/** Goal item frequencies eligible for auto-seeding. */
export const SEEDABLE_FREQUENCIES = ["MONTHLY"] as const;

/** Error messages returned in API responses. */
export const CONTRIBUTION_ERRORS = {
  notFound: "Contribution not found",
  concurrencyConflict: "Someone else updated this contribution — reload to see the latest.",
  openingBalanceImmutable: "Opening balance records cannot be edited",
  openingBalanceAlreadySet: "Opening balance is already set for this goal",
} as const;
