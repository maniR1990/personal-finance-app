/** All user-visible strings for the contribution ledger and goal detail page.
 *  No string literals in JSX — always import from here so copy changes are one-line edits. */
export const COPY = {
  badges: {
    seeded:         "AUTO-SEEDED",
    edited:         "EDITED",
    skipped:        "SKIPPED",
    manual:         "MANUAL",
    openingBalance: "OPENING BALANCE",
  },

  emptyStates: {
    noContributions:      "Contributions will appear at the start of next month. You can add a manual top-up now.",
    noOpeningBalance:     "Set an opening balance to activate live balance tracking.",
    nonMonthlyFrequency:  "Auto-contributions unavailable for this frequency. Log manually using + Top-up.",
    noExpenses:           "No expenses logged. Track a withdrawal to see your balance shift.",
  },

  openingBalance: {
    bannerHeading:  "Set your opening balance",
    bannerBody:     "We're upgrading to a full ledger. Confirm the balance on record as your starting point — contributions and expenses from today will be tracked separately.",
    confirmCta:     (amount: string) => `Confirm ${amount}`,
    adjustCta:      "Adjust",
    amountLabel:    "Opening balance (₹)",
    asOfLabel:      "As of date",
    submitBtn:      "Set balance",
    cancelBtn:      "Cancel",
    dismissBtn:     "Skip for now",
    pinnedLabel:    "Pre-ledger balance",
  },

  contributions: {
    auditHint:             (amount: string) => `Seeded amount ${amount} preserved in audit log`,
    setZeroConfirm:        (amount: string) => `This skips the contribution. The original ${amount} is kept in the audit log.`,
    targetDriftAnnotation: "Target updated after this was seeded.",
    topUpBtn:              "+ Top-up",
    cancelBtn:             "Cancel",
    saveBtn:               "Save",
    setZeroBtn:            "Set ₹0",
    confirmSkipBtn:        "Confirm skip",
    noteLabel:             "Note (optional)",
    amountLabel:           "Amount (₹)",
    monthLabel:            "Month",
  },

  toasts: {
    saved:         "Saved",
    conflictError: "Someone else updated this — reload to see the latest.",
    networkError:  "Could not save. Check your connection.",
  },

  balance: {
    overdrawnSub:       "Overdrawn",
    fundedSub:          "Target reached",
    noOpeningBalanceSub:"Set opening balance →",
    attentionNotice:    "Confirm your contributions are up to date",
    investmentSub:      "total invested to date",
    contributionsSub:   "contributions − expenses",
  },

  tabs: {
    contributions:     "Contributions",
    expenses:          "Expenses",
    contributionsOnly: "Contributions only",
  },

  infoCard: {
    title:              "Goal Info",
    monthlyTarget:      "Monthly target",
    targetAmount:       "Target amount",
    targetDate:         "Target date",
    onTrack:            "On track",
    monthsContributing: "Months active",
    clickToSetDate:     "Click to set",
    onTrackYes:         "Yes",
    onTrackNo:          "No",
    onTrackFunded:      "Funded",
    onTrackOverdue:     "Overdue",
    onTrackAtRisk:      "At risk",
  },

  statusBanner: {
    fundedTitle:        "Goal funded!",
    fundedBody:         (date: string) => `Target reached on ${date}. Keep contributing or start spending.`,
    fundedDismiss:      "Got it",
    overdrawnTitle:     "Balance overdrawn",
    overdrawnBody:      "Settled expenses exceed your saved balance. Add contributions or review spending.",
  },
} as const;
