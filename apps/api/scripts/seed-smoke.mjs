/**
 * Seeds May-2026 plan with real budget data from spreadsheet.
 * Run from repo root: node apps/api/scripts/seed-smoke.mjs
 *
 * Category order:
 *   1. HOUSEHOLD ESSENTIALS       35,420  (EXPENSE)
 *   2. INSURANCE & PROTECTION     15,813  (EXPENSE)
 *   3. SINKING FUNDS              36,850  (SINKING_FUND)
 *   4. SUBSCRIPTIONS & LEARNING    2,000  (EXPENSE)
 *   5. INVESTMENTS & GOALS       120,000  (INVESTMENT)
 *
 *   totalExpense (non-investment) = 90,083
 *   totalIncome                  = 220,000
 *   surplus                      =   9,917
 */
import { PrismaClient } from "../generated/prisma/index.js";
import { randomBytes } from "node:crypto";

const prisma = new PrismaClient();

function oid() {
  return randomBytes(12).toString("hex");
}

function mayCategories() {
  return [
    // ── 1. HOUSEHOLD ESSENTIALS ──────────────────────────────────────────
    {
      id: oid(),
      name: "HOUSEHOLD ESSENTIALS",
      type: "EXPENSE",
      carryForwardBalance: 0,
      items: [
        {
          id: oid(),
          name: "Groceries & Essentials",
          plannedAmount: 19000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "Can adjust slightly",
          expenseGroups: [
            { id: oid(), name: "Meat",                                          plannedAmount: 3000 },
            { id: oid(), name: "Rice | ATTA",                                   plannedAmount: 2500 },
            { id: oid(), name: "Oil | Milk",                                    plannedAmount: 2500 },
            { id: oid(), name: "Vegies",                                        plannedAmount: 2000 },
            { id: oid(), name: "Fruits",                                        plannedAmount: 2000 },
            { id: oid(), name: "Dals",                                          plannedAmount: 1500 },
            { id: oid(), name: "Spices | Masala | Salt | Pickle",               plannedAmount: 1000 },
            { id: oid(), name: "Snacks",                                        plannedAmount:  500 },
            { id: oid(), name: "Ghee | nuts",                                   plannedAmount: 1200 },
            { id: oid(), name: "Soap | brush | paste | handwash",               plannedAmount:  500 },
            { id: oid(), name: "Detergent | wash soap | utensil | brush",       plannedAmount:  500 },
            { id: oid(), name: "Others",                                        plannedAmount: 1000 },
            { id: oid(), name: "Bathroom cleaner | home cleaner",               plannedAmount:  300 },
            { id: oid(), name: "Flowers | temple | others",                     plannedAmount:  500 },
            // Total: 3000+2500+2500+2000+2000+1500+1000+500+1200+500+500+1000+300+500 = 19000
          ],
        },
        {
          id: oid(),
          name: "EB (Electricity)",
          plannedAmount: 5000,
          frequency: "BI_MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹10K every 2 months (avg ₹5K/mo)",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Gas",
          plannedAmount: 920,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "Cylinder / pipeline / monthly",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Internet",
          plannedAmount: 1000,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Outside Food",
          plannedAmount: 1000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "House Maintenance",
          plannedAmount: 3000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "Repairs, cleaning, etc.",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Other Fee",
          plannedAmount: 2500,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "Adhaar card renewal, account starting…",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Fuel / Local Travel",
          plannedAmount: 3000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "Personal commute",
          expenseGroups: [],
        },
      ],
      // Subtotal: 19000+5000+920+1000+1000+3000+2500+3000 = 35420
    },

    // ── 2. INSURANCE & PROTECTION ────────────────────────────────────────
    {
      id: oid(),
      name: "INSURANCE & PROTECTION",
      type: "EXPENSE",
      carryForwardBalance: 0,
      items: [
        {
          id: oid(),
          name: "Term Insurance",
          plannedAmount: 7313,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "Life cover — auto-debit",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Vehicle Insurance",
          plannedAmount: 500,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "Annual premium saved monthly",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Family Health Insurance",
          plannedAmount: 3100,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "₹37K/year — saving monthly for annual premium",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Parents Health Insurance",
          plannedAmount: 4900,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "₹58K/year — saving monthly for annual premium",
          expenseGroups: [],
        },
      ],
      // Subtotal: 7313+500+3100+4900 = 15813
    },

    // ── 3. SINKING FUNDS ─────────────────────────────────────────────────
    {
      id: oid(),
      name: "SINKING FUNDS",
      type: "SINKING_FUND",
      carryForwardBalance: 0,
      items: [
        {
          id: oid(),
          name: "School Fees",
          plannedAmount: 6700,
          targetAmount: 80000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹80K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Festivals / Birthdays / Anniversary / misc",
          plannedAmount: 3000,
          targetAmount: 35000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹35K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Medical Emergency Buffer",
          plannedAmount: 2500,
          targetAmount: 30000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹30K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Car / Bike Maintenance",
          plannedAmount: 1500,
          targetAmount: 18000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹12-18K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Renewal (PUC / emission)",
          plannedAmount: 150,
          targetAmount: 1800,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹1K-2K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Appliance / Gadget Replacement",
          plannedAmount: 2000,
          targetAmount: 30000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹20-30K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Home Repairs / Interior",
          plannedAmount: 5000,
          targetAmount: 150000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Back to School",
          plannedAmount: 1000,
          targetAmount: 12000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹1K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Vacation Fund",
          plannedAmount: 4000,
          targetAmount: 60000,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "₹30-60K/year",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Parents Support",
          plannedAmount: 2000,
          targetAmount: null,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Other Gifts / Offerings",
          plannedAmount: 1000,
          targetAmount: null,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Daughter Marriage Fund",
          plannedAmount: 8000,
          targetAmount: null,
          frequency: "MONTHLY",
          isAuto: false,
          status: "ACTIVE",
          notes: "Transfer to Sukanya Post Office. Long-term goal.",
          expenseGroups: [],
        },
      ],
      // Subtotal: 6700+3000+2500+1500+150+2000+5000+1000+4000+2000+1000+8000 = 36850
    },

    // ── 4. SUBSCRIPTIONS & LEARNING ──────────────────────────────────────
    {
      id: oid(),
      name: "SUBSCRIPTIONS & LEARNING",
      type: "EXPENSE",
      carryForwardBalance: 0,
      items: [
        {
          id: oid(),
          name: "Courses + ChatGPT",
          plannedAmount: 2000,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "Can increase if needed",
          expenseGroups: [],
        },
      ],
      // Subtotal: 2000
    },

    // ── 5. INVESTMENTS & GOALS ───────────────────────────────────────────
    {
      id: oid(),
      name: "INVESTMENTS & GOALS",
      type: "INVESTMENT",
      carryForwardBalance: 0,
      items: [
        {
          id: oid(),
          name: "Emergency Fund Build-Up",
          plannedAmount: 20000,
          targetAmount: 300000,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "Until ₹3L target reached",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Equity SIP (FI goal)",
          plannedAmount: 60000,
          targetAmount: null,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "Growth — Financial Independence goal",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Gold ETF / SGB",
          plannedAmount: 10000,
          targetAmount: null,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "Wealth + marriage alternative",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Child Education SIP",
          plannedAmount: 10000,
          targetAmount: null,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "Education beyond school fees",
          expenseGroups: [],
        },
        {
          id: oid(),
          name: "Debt / Balanced Fund",
          plannedAmount: 20000,
          targetAmount: null,
          frequency: "MONTHLY",
          isAuto: true,
          status: "ACTIVE",
          notes: "Stability buffer",
          expenseGroups: [],
        },
      ],
      // Subtotal: 20000+60000+10000+10000+20000 = 120000
    },
  ];
}

async function main() {
  // totalExpense (non-investment): 35420 + 15813 + 36850 + 2000 = 90083
  // totalInvestment: 120000  →  total outflow: 210083  →  surplus: 9917

  await prisma.monthlyPlan.upsert({
    where: { id: "May-2026" },
    create: {
      id: "May-2026",
      totalIncome: 220000,
      totalExpense: 90083,
      isAudited: false,
      categories: mayCategories(),
    },
    update: {
      totalIncome: 220000,
      totalExpense: 90083,
      categories: mayCategories(),
    },
  });

  console.log("Seeded plan May-2026 ✓");
  console.log("  Income            : ₹2,20,000");
  console.log("  ─────────────────────────────");
  console.log("  Household         : ₹35,420");
  console.log("  Insurance         : ₹15,813");
  console.log("  Sinking Funds     : ₹36,850");
  console.log("  Subscriptions     :  ₹2,000");
  console.log("  ─────────────────────────────");
  console.log("  Subtotal Expense  : ₹90,083");
  console.log("  Investments       :₹1,20,000");
  console.log("  ─────────────────────────────");
  console.log("  Total Outflow     :₹2,10,083");
  console.log("  Surplus           :  ₹9,917");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
