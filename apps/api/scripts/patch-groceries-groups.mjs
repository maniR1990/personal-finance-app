/**
 * Ensures "Groceries & Essentials" expense groups exist in all non-audited plans
 * AND updates the CategoryTemplate so future months get them automatically.
 *
 * Run from repo root: node apps/api/scripts/patch-groceries-groups.mjs
 */
import { PrismaClient } from "../generated/prisma/index.js";
import { randomBytes } from "node:crypto";

const prisma = new PrismaClient();

function oid() {
  return randomBytes(12).toString("hex");
}

const GROCERY_GROUPS = [
  { name: "Meat",                                    plannedAmount: 3000 },
  { name: "Rice | ATTA",                             plannedAmount: 2500 },
  { name: "Oil | Milk",                              plannedAmount: 2500 },
  { name: "Vegies",                                  plannedAmount: 2000 },
  { name: "Fruits",                                  plannedAmount: 2000 },
  { name: "Dals",                                    plannedAmount: 1500 },
  { name: "Snacks",                                  plannedAmount:  500 },
  { name: "Spices | Masala | Salt | Pickle",         plannedAmount: 1000 },
  { name: "Ghee | nuts",                             plannedAmount: 1200 },
  { name: "Soap | brush | paste | handwash",         plannedAmount:  500 },
  { name: "Detergent | wash soap | utensil | brush", plannedAmount:  500 },
  { name: "Others",                                  plannedAmount: 1000 },
  { name: "Bathroom cleaner | home cleaner",         plannedAmount:  300 },
  { name: "Flowers | temple | others",               plannedAmount:  500 },
  // Total: 19,000
];

const DEFAULT_HOUSEHOLD_ITEMS = [
  { name: "Groceries & Essentials",  plannedAmount: 19000, frequency: "MONTHLY",    isAuto: false, expenseGroups: GROCERY_GROUPS },
  { name: "EB (Electricity)",        plannedAmount:  5000, frequency: "BI_MONTHLY", isAuto: false, expenseGroups: [] },
  { name: "Gas",                     plannedAmount:   920, frequency: "MONTHLY",    isAuto: false, expenseGroups: [] },
  { name: "Internet",                plannedAmount:  1000, frequency: "MONTHLY",    isAuto: true,  expenseGroups: [] },
  { name: "Outside Food",            plannedAmount:  1000, frequency: "MONTHLY",    isAuto: false, expenseGroups: [] },
  { name: "House Maintenance",       plannedAmount:  3000, frequency: "MONTHLY",    isAuto: false, expenseGroups: [] },
  { name: "Other Fee",               plannedAmount:  2500, frequency: "MONTHLY",    isAuto: false, expenseGroups: [] },
  { name: "Fuel / Local Travel",     plannedAmount:  3000, frequency: "MONTHLY",    isAuto: false, expenseGroups: [] },
];

function makeGroups(groups) {
  return groups.map((g) => ({ id: oid(), name: g.name, plannedAmount: g.plannedAmount }));
}

function makeBudgetItems(items) {
  return items.map((i) => ({
    id: oid(),
    name: i.name,
    plannedAmount: i.plannedAmount,
    frequency: i.frequency,
    isAuto: i.isAuto,
    targetAmount: null,
    targetDate: null,
    currentAmount: null,
    status: "ACTIVE",
    notes: null,
    expenseGroups: makeGroups(i.expenseGroups),
    dueDayOfMonth: null,
    isAutoDebit: null,
    gracePeriodDays: null,
  }));
}

// ── 1. Update CategoryTemplate so future plans are seeded correctly ───────────

async function patchTemplate() {
  const template = await prisma.categoryTemplate.findUnique({ where: { slug: "household" } });
  if (!template) {
    console.log("template: household template not found — skipping");
    return;
  }

  const updatedItems = template.defaultItems.map((item) => {
    if (item.name !== "Groceries & Essentials") return item;
    return {
      ...item,
      expenseGroups: makeGroups(GROCERY_GROUPS),
    };
  });

  await prisma.categoryTemplate.update({
    where: { slug: "household" },
    data: { defaultItems: updatedItems },
  });
  console.log("template: ✓ updated household CategoryTemplate with grocery expense groups");
}

// ── 2. Patch all existing non-audited plans ───────────────────────────────────

async function patchPlans() {
  const plans = await prisma.monthlyPlan.findMany({
    where: { isAudited: false },
    orderBy: { id: "desc" },
  });

  if (plans.length === 0) {
    console.log("plans: no active plans found");
    return;
  }

  for (const plan of plans) {
    const categories = plan.categories.map((cat) => ({
      ...cat,
      items: cat.items.map((i) => ({ ...i })),
    }));

    // Find canonical HOUSEHOLD ESSENTIALS; if missing, add it
    let householdCat = categories.find((c) => c.name === "HOUSEHOLD ESSENTIALS");
    if (!householdCat) {
      householdCat = {
        id: oid(),
        name: "HOUSEHOLD ESSENTIALS",
        type: "EXPENSE",
        carryForwardBalance: 0,
        items: makeBudgetItems(DEFAULT_HOUSEHOLD_ITEMS),
      };
      categories.push(householdCat);
      await prisma.monthlyPlan.update({ where: { id: plan.id }, data: { categories } });
      console.log(`plans ${plan.id}: ✓ added HOUSEHOLD ESSENTIALS with all items + grocery groups`);
      continue;
    }

    // Category exists but no items — seed full item list
    if (householdCat.items.length === 0) {
      householdCat.items = makeBudgetItems(DEFAULT_HOUSEHOLD_ITEMS);
      await prisma.monthlyPlan.update({ where: { id: plan.id }, data: { categories } });
      console.log(`plans ${plan.id}: ✓ seeded all household items (incl. grocery groups)`);
      continue;
    }

    // Category has items — find Groceries & Essentials and replace expense groups
    const groceryIdx = householdCat.items.findIndex((i) => i.name === "Groceries & Essentials");
    if (groceryIdx === -1) {
      console.log(`plans ${plan.id}: "Groceries & Essentials" item not found — skipping`);
      continue;
    }

    const existingGroups = householdCat.items[groceryIdx].expenseGroups ?? [];
    if (existingGroups.length === GROCERY_GROUPS.length) {
      console.log(`plans ${plan.id}: already has ${existingGroups.length} groups — skipping`);
      continue;
    }

    householdCat.items[groceryIdx] = {
      ...householdCat.items[groceryIdx],
      expenseGroups: makeGroups(GROCERY_GROUPS),
    };

    await prisma.monthlyPlan.update({ where: { id: plan.id }, data: { categories } });
    console.log(
      `plans ${plan.id}: ✓ replaced ${existingGroups.length} → ${GROCERY_GROUPS.length} expense groups on "Groceries & Essentials"`,
    );
  }
}

async function main() {
  await patchTemplate();
  await patchPlans();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
