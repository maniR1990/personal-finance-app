export interface GoalLineItem {
  id: string;
  name: string;
  notes?: string | null;
  plannedAmount: number;
  actualAmount?: number | null;
  status?: string | null;
  settledAt?: string | null;
  cancelledAt?: string | null;
}

export interface GoalTask {
  id: string;
  task: string;
  dueDate?: string | null;
  done: boolean;
  doneAt?: string | null;
}

export interface GoalContact {
  id: string;
  name: string;
  role?: string | null;
  phone?: string | null;
}

export interface GoalKeyInfo {
  id: string;
  label: string;
  value: string;
}

export interface GoalExperience {
  id: string;
  date: string;
  entry: string;
}

export interface GoalContribution {
  id: string;
  itemId: string;
  month: string;           // "YYYY-MM"
  amount: number;          // paise
  seededAmount: number;    // paise — snapshot at seed time; immutable
  type: "SEEDED" | "MANUAL" | "OPENING_BALANCE";
  status: "ACTIVE" | "SKIPPED" | "CANCELLED";
  isEdited: boolean;
  editedAt: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LiveBalance {
  openingBalance: number;        // paise
  totalContributed: number;      // paise
  totalWithdrawn: number;        // paise
  balance: number;               // paise
  isOverdrawn: boolean;
  contributionMonthCount: number;
  lastContributionMonth: string | null;
  needsAttention: boolean;
  isFunded: boolean;
}

export interface GoalDetail {
  itemId: string;
  description: string | null;
  lineItems: GoalLineItem[];
  tasks: GoalTask[];
  contacts: GoalContact[];
  keyInfo: GoalKeyInfo[];
  experience: GoalExperience[];
  openingBalance: number;             // paise; 0 until migration/onboarding
  openingBalanceSetAt: string | null; // ISO datetime; null = not yet anchored
  fundedAt: string | null;            // ISO datetime; set once when goal first funded, never overwritten
  liveBalance: LiveBalance | null;    // injected by API GET; null in empty shell
}
