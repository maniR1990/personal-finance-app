/** Days since last contribution before needsAttention is raised. Mirrors API constant. */
export const ATTENTION_THRESHOLD_DAYS = 45;

/** Paise — goals diverging by more than this are flagged during shadow comparison (Phase 4). */
export const DIVERGENCE_THRESHOLD_PAISE = 100;

/** 0.1% — if divergence rate exceeds this, block Phase 4 flag flip. */
export const DIVERGENCE_ALERT_PCT = 0.001;
