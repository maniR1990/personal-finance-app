export interface GoalLineItem {
  id: string;
  name: string;
  notes?: string | null;
  plannedAmount: number;
  actualAmount?: number | null;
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

export interface GoalDetail {
  itemId: string;
  description: string | null;
  lineItems: GoalLineItem[];
  tasks: GoalTask[];
  contacts: GoalContact[];
  keyInfo: GoalKeyInfo[];
  experience: GoalExperience[];
}
