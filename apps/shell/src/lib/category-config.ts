export type Tier3Option = { id: string; name: string };
export type Tier2Option = { id: string; name: string; groups: Tier3Option[] };
export type Tier1Option = { id: string; name: string; type: string; items: Tier2Option[] };

export const INCOME_CATEGORIES: Tier1Option[] = [
  { id: "income_salary",    name: "Salary / Regular Pay",  type: "INCOME", items: [] },
  { id: "income_freelance", name: "Freelance / Consulting", type: "INCOME", items: [] },
  { id: "income_business",  name: "Business Revenue",       type: "INCOME", items: [] },
  { id: "income_bonus",     name: "Bonus / Incentive",      type: "INCOME", items: [] },
  { id: "income_dividends", name: "Dividends / Returns",    type: "INCOME", items: [] },
  { id: "income_interest",  name: "Interest Income",        type: "INCOME", items: [] },
  { id: "income_other",     name: "Other Income",           type: "INCOME", items: [] },
];
