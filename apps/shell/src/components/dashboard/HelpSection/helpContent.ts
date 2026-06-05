import {
  ArrowDownToLine,
  PieChart,
  ListTree,
  Zap,
  CalendarDays,
  BookMarked,
  type LucideIcon,
} from "lucide-react";

export type HelpStep = {
  number: number;
  title: string;
  body: string;
  term?: string;
};

export type HelpKeyTerm = {
  term: string;
  definition: string;
};

export type HelpTabData = {
  id: string;
  label: string;
  phase: string;
  tagline: string;
  Icon: LucideIcon;
  steps: HelpStep[];
  keyTerms: HelpKeyTerm[];
};

export const HELP_TABS: HelpTabData[] = [
  {
    id: "inflow",
    label: "Capital Inflow",
    phase: "Phase 1",
    tagline: "Where your money enters the system",
    Icon: ArrowDownToLine,
    steps: [
      {
        number: 1,
        title: "Total Bank Cash",
        body: "The sum of all liquid assets across your linked bank accounts. This is your real working capital — what is actually spendable right now, not what you are owed.",
        term: "Total Bank Cash",
      },
      {
        number: 2,
        title: "Credit Card Debt",
        body: "Outstanding balances owed across all credit lines. Tracked separately because it represents a liability offset — money you have already spent but not yet paid back to the bank.",
        term: "Credit Card Debt",
      },
      {
        number: 3,
        title: "Unassigned Balance",
        body: "Cash that has arrived in your accounts but has not yet been routed through the allocation engine. Think of it as money sitting in the intake queue, waiting for rules to be applied.",
        term: "Unassigned Balance",
      },
      {
        number: 4,
        title: "The Trigger Signal",
        body: "A non-zero Unassigned balance is your prompt to run the Salary Day Routine. Until that money is routed, it cannot be tracked against any budget pillar or variance metric — it is invisible to the system.",
      },
    ],
    keyTerms: [
      { term: "Liquid Assets", definition: "Cash in savings or current accounts; immediately accessible without penalty" },
      { term: "Unassigned", definition: "Income received but not yet allocated to a budget pillar via the routing engine" },
      { term: "Liability Offset", definition: "Credit card debt that reduces your effective net working capital" },
    ],
  },
  {
    id: "allocation",
    label: "Allocation Engine",
    phase: "Phase 2",
    tagline: "Splitting income across the 6 pillars",
    Icon: PieChart,
    steps: [
      {
        number: 1,
        title: "The Monthly Routing Donut",
        body: "The donut chart visualises the percentage split across your 6 macro pillars. Each slice represents the proportion of total income designated to that category this month.",
        term: "Monthly Routing",
      },
      {
        number: 2,
        title: "The 6 Pillars",
        body: "Investments (wealth building), Insurance (risk coverage), Subscriptions (fixed recurring), Household (living costs), Sinking Funds (planned large purchases), Surplus (discretionary buffer). Every rupee must land in one pillar.",
        term: "6 Pillars",
      },
      {
        number: 3,
        title: "Progress Bar Semantics",
        body: "Each pillar's linear bar shows Actual ÷ Planned. At 100% you have fully consumed that allocation. Bars exceeding 100% fire as over-budget alerts. The bar never lies — it is arithmetic, not estimation.",
        term: "Progress Bars",
      },
      {
        number: 4,
        title: "Editing Routing Rules",
        body: "Navigate to Monthly Routing and adjust the percentage sliders. Changes take effect from the next salary cycle. Existing transactions are never retroactively re-allocated — history is immutable.",
      },
    ],
    keyTerms: [
      { term: "Routing Rule", definition: "A percentage-based rule that auto-splits new income across pillars when the engine runs" },
      { term: "Pillar", definition: "One of the 6 top-level budget categories in the allocation engine" },
      { term: "Over-Budget Alert", definition: "Triggered when a pillar's Actual spend exceeds its Planned allocation" },
    ],
  },
  {
    id: "budgeting",
    label: "Budgeting Layer",
    phase: "Phase 3",
    tagline: "Micro-strategy within each pillar",
    Icon: ListTree,
    steps: [
      {
        number: 1,
        title: "Drill Down into a Pillar",
        body: "Click any pillar card to open its line-item breakdown. For example, Investments might contain: Emergency Fund (₹15,000), Equity SIP (₹20,000), Gold ETF (₹5,000). Each sub-allocation is tracked independently.",
        term: "Line Items",
      },
      {
        number: 2,
        title: "Setting Planned Amounts",
        body: "Each line item carries a Planned Amount — the target spend for that sub-category this month. The sum of all line-item plans should equal the pillar's total routing allocation to keep the maths clean.",
        term: "Planned Amount",
      },
      {
        number: 3,
        title: "Variance Interpretation",
        body: "Variance = Actual − Planned. Negative variance means underspend — healthy for savings goals. Positive variance means overspend and requires your attention. The dashboard surfaces this colour-coded at a glance.",
        term: "Variance",
      },
      {
        number: 4,
        title: "Due Dates and Auto-Debit Flags",
        body: "Assign a Due Day (1–28) to surface a line item in the Financial Calendar. Mark it as Auto-Debit if the payment processes without manual action. Both fields drive the Runway Alert system and calendar heatmap.",
        term: "Due Day",
      },
    ],
    keyTerms: [
      { term: "Variance", definition: "Actual spend minus planned budget — negative is surplus, positive is overrun" },
      { term: "Auto-Debit", definition: "A recurring item that processes automatically; confirm on the calendar to log it" },
      { term: "Due Day", definition: "Day-of-month a bill is expected; drives calendar display and 5-day runway alerts" },
    ],
  },
  {
    id: "execution",
    label: "Log Transactions",
    phase: "Phase 4",
    tagline: "Recording every rupee that moves",
    Icon: Zap,
    steps: [
      {
        number: 1,
        title: "Open the Dialog",
        body: "Tap the + button. Select Expense or Income at the top — the form adapts. Income mode hides category selection because incoming money lands in the Unassigned pool first, not a pillar directly.",
      },
      {
        number: 2,
        title: "Quick-Amount Modifiers",
        body: "Use the +₹100, +₹500, +₹1k, +₹5k chips to build amounts without typing. Tap them sequentially to accumulate (e.g., +₹1k then +₹500 = ₹1,500). Direct keyboard entry also works for precise amounts.",
        term: "Quick Modifiers",
      },
      {
        number: 3,
        title: "Category and Line Item",
        body: "Select the target Pillar first; the Line Item dropdown populates from that pillar's sub-categories. This determines which budget's Actual figure is incremented — precision here drives all downstream reporting.",
      },
      {
        number: 4,
        title: "Date Picker",
        body: "Type dd/mm format or click the calendar icon. Defaults to today. Backdating correctly adjusts that historical day's variance metrics — useful for logging transactions you forgot to record at the time.",
        term: "Timeline Picker",
      },
      {
        number: 5,
        title: "AI SMS Auto-Fill",
        body: "Click the sparkle bar at the top. Paste any bank debit or credit SMS. The parser extracts amount, merchant name, and date — pre-fills the form in under a second. Always verify before saving.",
        term: "SMS Auto-Fill",
      },
      {
        number: 6,
        title: "Save and Add Another",
        body: "Keeps the dialog open and retains the selected category so you can log a batch of expenses from the same pillar rapidly. Only the amount and description fields reset between entries.",
        term: "Sticky Category",
      },
    ],
    keyTerms: [
      { term: "Quick Modifiers", definition: "Pre-set amount chips (+₹100 to +₹5k) for fast numeric entry without typing" },
      { term: "SMS Auto-Fill", definition: "AI parser that reads bank SMS text to pre-fill transaction amount, merchant, and date" },
      { term: "Sticky Category", definition: "Category selection persists across Save and Add Another iterations for batch logging" },
    ],
  },
  {
    id: "calendar",
    label: "Financial Calendar",
    phase: "Phase 5",
    tagline: "The 30-day payment timeline",
    Icon: CalendarDays,
    steps: [
      {
        number: 1,
        title: "The 30-Day Mini Heatmap",
        body: "Every day of the current month is rendered. Days with scheduled payments carry a dot indicator. Today is highlighted with an accent ring so you always know your position in the month.",
        term: "30-Day Heatmap",
      },
      {
        number: 2,
        title: "Auto-Debit Events",
        body: "Displayed with a solid amber dot. These are fixed-schedule recurring items — insurance premiums, SIPs, EMIs — that process without your action. Confirm them after the debit posts to automatically log the expense and update variance.",
        term: "Auto-Debit",
      },
      {
        number: 3,
        title: "Manual Expense Events",
        body: "Displayed with an outlined dot. These are line items with a Due Day set but requiring your manual payment — utility bills, rent, subscriptions billed via invoice. The calendar serves as your reminder; you must log these manually.",
        term: "Manual Events",
      },
      {
        number: 4,
        title: "Runway Alert Strip",
        body: "The amber banner above the dashboard surfaces every bill due within the next 5 days, ranked by urgency. It auto-dismisses per item once you have logged a matching transaction for that line item this month.",
        term: "Runway Alert",
      },
    ],
    keyTerms: [
      { term: "Due Day", definition: "Day-of-month a payment is expected; powers both the calendar heatmap and alert strip" },
      { term: "Runway Alert", definition: "Proactive 5-day warning strip for upcoming obligations surfaced above the dashboard" },
      { term: "Calendar Confirm", definition: "One-tap action that logs the auto-debit and clears the calendar indicator simultaneously" },
    ],
  },
  {
    id: "rules",
    label: "Essential Rules",
    phase: "Rituals",
    tagline: "Three governing rules across every month boundary",
    Icon: BookMarked,
    steps: [
      {
        number: 1,
        title: "Salary Day Routine",
        body: "When salary hits your account, the Unassigned balance rises. Open Monthly Routing and press Run Allocation. The engine splits the new income across all 6 pillars using your percentage rules. This is always a manual trigger — giving you full control over timing.",
        term: "Salary Day Routine",
      },
      {
        number: 2,
        title: "Goal State Rule — Persistent Accumulation",
        body: "Sinking Fund and Investment goal items (e.g. School Fees, Home Repairs, Emergency Fund) carry their accumulated balance forward intact every month. The system never zeroes a goal's currentAmount — it grows continuously until you mark it Completed or Abandoned.",
        term: "Persistent Accumulation",
      },
      {
        number: 3,
        title: "Budget Ledger Rule — Zero-Based Reset",
        body: "Expense category items (Household, Subscriptions, etc.) begin every new month with a clean ledger. Prior-month spending is never appended to the next month's planned limits. Each month is a fresh zero-based accounting cycle — only the planned amounts carry over as your budget template.",
        term: "Zero-Based Reset",
      },
      {
        number: 4,
        title: "Month-End Sweep — Surplus Transfer",
        body: "Before closing a month, run the Month-End Sweep from Settings → System Maintenance. The engine calculates positive variance (planned minus actual) across all EXPENSE line items, aggregates the surplus, and deposits it into your designated Emergency Fund or Surplus goal. This is a manual trigger — run it before navigating to the new month.",
        term: "Month-End Sweep",
      },
      {
        number: 5,
        title: "Rollover — Opening the New Month",
        body: "Navigate to the next month in the month picker. If no plan exists for that month yet, the system auto-creates one by copying your budget template from the previous month. Goal balances and sinking-fund carry-forward pools transfer intact. EXPENSE item spending resets to zero. The rollover fires once and is idempotent — navigating back and forward is safe.",
        term: "Auto Rollover",
      },
      {
        number: 6,
        title: "Calendar-to-Budget Sync",
        body: "Confirming a calendar auto-debit event automatically creates a matched expense in the ledger and increments that line item's Actual amount immediately. One confirmation covers both systems — there is no double-entry.",
        term: "Calendar-to-Budget Sync",
      },
      {
        number: 7,
        title: "The Monthly Sequence",
        body: "Follow this order every month: (1) Run Salary Routine on pay day, (2) Confirm auto-debits as they process throughout the month, (3) Log manual expenses daily, (4) At month-end — run the Sweep from Settings to transfer surplus to your Emergency Fund, (5) Navigate to the new month — the system auto-creates it and rolls goal balances forward. Deviation breaks variance accuracy.",
      },
    ],
    keyTerms: [
      { term: "Allocation Run", definition: "Manual trigger that distributes the Unassigned balance across pillars via routing rules" },
      { term: "Zero-Based Reset", definition: "EXPENSE item spending resets to zero each new month; only the planned budget template carries over" },
      { term: "Persistent Accumulation", definition: "Sinking Fund and Investment goal balances grow continuously across months until the goal is complete" },
      { term: "Month-End Sweep", definition: "Manual action that aggregates surplus from EXPENSE items and transfers it into the Emergency Fund or Surplus goal before rollover" },
      { term: "Auto Rollover", definition: "System auto-creates the new month's plan when you navigate to it; goal balances carry forward, expense ledgers reset" },
      { term: "Double-Entry Prevention", definition: "Calendar confirmation auto-creates the ledger record so you never log the same transaction twice" },
    ],
  },
];
