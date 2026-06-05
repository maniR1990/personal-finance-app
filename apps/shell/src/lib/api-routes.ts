export const ROUTES = {
  health: "/api/health",

  plans: {
    boot: (monthYear: string) =>
      `/api/plans/${encodeURIComponent(monthYear)}`,
    history: (params: URLSearchParams) =>
      `/api/plans/history?${params.toString()}`,
    audit: (monthYear: string) =>
      `/api/plans/${encodeURIComponent(monthYear)}/audit`,
    goals: (monthYear: string) =>
      `/api/plans/${encodeURIComponent(monthYear)}/goals`,
    income: (planId: string) =>
      `/api/plans/${encodeURIComponent(planId)}/income`,
    categoryBySlug: (planId: string, slug: string) =>
      `/api/plans/${encodeURIComponent(planId)}/categories/${slug}`,
    categoryById: (planId: string, categoryId: string) =>
      `/api/plans/${encodeURIComponent(planId)}/categories/by-id/${categoryId}`,
  },

  goals: {
    update: (goalId: string) => `/api/plans/goals/${goalId}`,
    delete: (goalId: string) => `/api/plans/goals/${goalId}`,
    activate: (goalId: string) => `/api/plans/goals/${goalId}/activate`,
    complete: (goalId: string) => `/api/plans/goals/${goalId}/complete`,
    abandon: (goalId: string) => `/api/plans/goals/${goalId}/abandon`,
  },

  transactions: {
    create: "/api/transactions",
    transfer: "/api/transactions/transfer",
    update: (txId: string) => `/api/transactions/${txId}`,
    delete: (txId: string) => `/api/transactions/${txId}`,
  },

  accounts: {
    list: "/api/accounts",
    create: "/api/accounts",
    update: (accountId: string) =>
      `/api/accounts/${encodeURIComponent(accountId)}`,
    reconcile: (accountId: string) =>
      `/api/accounts/${encodeURIComponent(accountId)}/reconcile`,
    delete: (accountId: string) =>
      `/api/accounts/${encodeURIComponent(accountId)}`,
  },

  engine: {
    rollover: "/api/engine/rollover",
    sweep: "/api/engine/sweep",
    sweepUndo: "/api/engine/sweep/undo",
  },

  goalDetails: {
    get:   (itemId: string) => `/api/goal-details/${encodeURIComponent(itemId)}`,
    patch: (itemId: string) => `/api/goal-details/${encodeURIComponent(itemId)}`,
  },
} as const;
