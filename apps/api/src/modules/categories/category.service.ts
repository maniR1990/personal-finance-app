import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type {
  CategoryCreateInput,
  CategoryItemAddInput,
  CategoryItemUpdateInput,
  CategoryUpdateInput,
} from "@personalfinance/core";
import type { BudgetCategoryType } from "../../../generated/prisma";
import { PrismaService } from "../../config/prisma.service";
import { newObjectId } from "../../shared/utils/object-id";

// ── Seed catalog (mirrors PlanService defaults; source of truth once templates
//    are adopted as the live seeding mechanism). ──────────────────────────────

type SeedEntry = {
  slug: string;
  name: string;
  type: BudgetCategoryType;
  sortOrder: number;
  defaultItems: Array<{
    name: string;
    plannedAmount: number;
    sortOrder: number;
    expenseGroups?: Array<{ name: string; plannedAmount: number }>;
  }>;
};

const SEED_CATALOG: SeedEntry[] = [
  {
    slug: "investments",
    name: "Investments",
    type: "INVESTMENT",
    sortOrder: 0,
    defaultItems: [
      { name: "Emergency Fund Build-Up",  plannedAmount: 20000, sortOrder: 0 },
      { name: "Equity SIP (FI goal)",     plannedAmount: 60000, sortOrder: 1 },
      { name: "Gold ETF/SGB",             plannedAmount: 10000, sortOrder: 2 },
      { name: "Child Education SIP",      plannedAmount: 10000, sortOrder: 3 },
      { name: "Debt/Balanced Fund",       plannedAmount: 20000, sortOrder: 4 },
    ],
  },
  {
    slug: "insurance",
    name: "Insurance",
    type: "EXPENSE",
    sortOrder: 1,
    defaultItems: [
      { name: "Term Insurance",                     plannedAmount: 7313, sortOrder: 0 },
      { name: "Vehicle Insurance",                  plannedAmount:  500, sortOrder: 1 },
      { name: "Family Health Insurance (sinking)",  plannedAmount: 3100, sortOrder: 2 },
      { name: "Parents Health Insurance (sinking)", plannedAmount: 4900, sortOrder: 3 },
    ],
  },
  {
    slug: "subscriptions",
    name: "Subscriptions",
    type: "EXPENSE",
    sortOrder: 2,
    defaultItems: [],
  },
  {
    slug: "household",
    name: "Household",
    type: "EXPENSE",
    sortOrder: 3,
    defaultItems: [
      {
        name: "Groceries & Essentials",
        plannedAmount: 19000,
        sortOrder: 0,
        expenseGroups: [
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
        ],
      },
      { name: "EB (Electricity)",    plannedAmount:  5000, sortOrder: 1 },
      { name: "Gas",                 plannedAmount:   920, sortOrder: 2 },
      { name: "Internet",            plannedAmount:  1000, sortOrder: 3 },
      { name: "Outside Food",        plannedAmount:  1000, sortOrder: 4 },
      { name: "House Maintenance",   plannedAmount:  3000, sortOrder: 5 },
      { name: "Other Fee",           plannedAmount:  2500, sortOrder: 6 },
      { name: "Fuel / Local Travel", plannedAmount:  3000, sortOrder: 7 },
    ],
  },
  {
    slug: "unplanned",
    name: "Unplanned / Misc",
    type: "EXPENSE",
    sortOrder: 4,
    defaultItems: [],
  },
  {
    slug: "sinking",
    name: "Sinking Funds",
    type: "SINKING_FUND",
    sortOrder: 5,
    defaultItems: [
      { name: "School Fees",                          plannedAmount: 6700, sortOrder:  0 },
      { name: "Festivals/Birthdays/Anniversary/misc", plannedAmount: 3000, sortOrder:  1 },
      { name: "Medical Emergency Buffer",             plannedAmount: 2500, sortOrder:  2 },
      { name: "Car / Bike Maintenance",               plannedAmount: 1500, sortOrder:  3 },
      { name: "Renewal (PUC/Emission)",               plannedAmount:  150, sortOrder:  4 },
      { name: "Appliance / Gadget Replacement",       plannedAmount: 2000, sortOrder:  5 },
      { name: "Home Repairs",                         plannedAmount: 5000, sortOrder:  6 },
      { name: "Back to School",                       plannedAmount: 1000, sortOrder:  7 },
      { name: "Vacation Fund",                        plannedAmount: 4000, sortOrder:  8 },
      { name: "Parents Support",                      plannedAmount: 2000, sortOrder:  9 },
      { name: "Other Gifts / Offerings",              plannedAmount: 1000, sortOrder: 10 },
      { name: "Daughter Marriage Fund",               plannedAmount: 8000, sortOrder: 11 },
    ],
  },
  {
    slug: "grocery",
    name: "Grocery",
    type: "EXPENSE",
    sortOrder: 6,
    defaultItems: [
      { name: "Meat",                    plannedAmount: 0, sortOrder:  0 },
      { name: "Rice",                    plannedAmount: 0, sortOrder:  1 },
      { name: "Oils & Dairy",            plannedAmount: 0, sortOrder:  2 },
      { name: "Vegetables",              plannedAmount: 0, sortOrder:  3 },
      { name: "Fruits",                  plannedAmount: 0, sortOrder:  4 },
      { name: "Dals",                    plannedAmount: 0, sortOrder:  5 },
      { name: "Snacks",                  plannedAmount: 0, sortOrder:  6 },
      { name: "Spices & Masala",         plannedAmount: 0, sortOrder:  7 },
      { name: "Ghee & Nuts",             plannedAmount: 0, sortOrder:  8 },
      { name: "Soaps & Hygiene",         plannedAmount: 0, sortOrder:  9 },
      { name: "Kitchen Supplies",        plannedAmount: 0, sortOrder: 10 },
      { name: "Others",                  plannedAmount: 0, sortOrder: 11 },
      { name: "Bathroom & Home Cleaner", plannedAmount: 0, sortOrder: 12 },
      { name: "Flowers & Temple",        plannedAmount: 0, sortOrder: 13 },
    ],
  },
];

// ── Service ───────────────────────────────────────────────────────────────────

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  async migrateTemplateNames() {
    const renames: Array<{ slug: string; newName: string }> = [
      { slug: "investments",  newName: "Investments" },
      { slug: "insurance",    newName: "Insurance" },
      { slug: "subscriptions", newName: "Subscriptions" },
      { slug: "household",    newName: "Household" },
      { slug: "unplanned",    newName: "Unplanned / Misc" },
      { slug: "sinking",      newName: "Sinking Funds" },
      { slug: "grocery",      newName: "Grocery" },
    ];
    for (const { slug, newName } of renames) {
      const tpl = await this.prisma.categoryTemplate.findUnique({ where: { slug } });
      if (tpl && tpl.name !== newName) {
        await this.prisma.categoryTemplate.update({ where: { slug }, data: { name: newName } });
      }
    }
  }

  async list(includeArchived = false) {
    const rows = await this.prisma.categoryTemplate.findMany({
      where: includeArchived ? undefined : { isArchived: false },
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) {
      return this.seed();
    }
    return rows;
  }

  async create(input: CategoryCreateInput) {
    const collision = await this.prisma.categoryTemplate.findUnique({
      where: { slug: input.slug },
    });
    if (collision) {
      throw new ConflictException(
        `Category with slug '${input.slug}' already exists`,
      );
    }
    return this.prisma.categoryTemplate.create({
      data: {
        slug: input.slug,
        name: input.name,
        type: input.type as BudgetCategoryType,
        sortOrder: input.sortOrder,
        defaultItems: input.defaultItems.map((item, idx) => ({
          id: item.id ?? newObjectId(),
          name: item.name,
          plannedAmount: item.plannedAmount,
          sortOrder: item.sortOrder ?? idx,
          expenseGroups: (item.expenseGroups ?? []).map((g) => ({
            id: newObjectId(),
            name: g.name,
            plannedAmount: g.plannedAmount,
          })),
        })),
      },
    });
  }

  async get(slug: string) {
    return this.require(slug);
  }

  async update(slug: string, input: CategoryUpdateInput) {
    await this.require(slug);
    return this.prisma.categoryTemplate.update({
      where: { slug },
      data: {
        ...(input.name !== undefined      && { name: input.name }),
        ...(input.type !== undefined      && { type: input.type as BudgetCategoryType }),
        ...(input.sortOrder !== undefined && { sortOrder: input.sortOrder }),
        ...(input.isArchived !== undefined && { isArchived: input.isArchived }),
      },
    });
  }

  async remove(slug: string) {
    const cat = await this.require(slug);

    // Guard: block deletion if any live (un-audited) plan contains this
    // category name. Plans embed copies, so the template's id is irrelevant —
    // the name is the correlation key used during seeding.
    const activePlans = await this.prisma.monthlyPlan.findMany({
      where: { isAudited: false },
      select: { id: true, categories: true },
    });
    const usedInLivePlan = activePlans.some((plan) =>
      plan.categories.some((c) => c.name === cat.name),
    );
    if (usedInLivePlan) {
      throw new ConflictException(
        `Category '${slug}' is referenced in at least one active (un-audited) plan. ` +
        `Archive it via PATCH /:slug with { "isArchived": true } instead, ` +
        `or audit all plans that use this category first.`,
      );
    }

    await this.prisma.categoryTemplate.delete({ where: { slug } });
    return { deleted: slug };
  }

  // ── Sub-category (default item) operations ──────────────────────────────────

  async addItem(slug: string, input: CategoryItemAddInput) {
    const cat = await this.require(slug);
    const newItem = {
      id: newObjectId(),
      name: input.name,
      plannedAmount: input.plannedAmount,
      sortOrder: input.sortOrder ?? cat.defaultItems.length,
    };
    return this.prisma.categoryTemplate.update({
      where: { slug },
      data: { defaultItems: [...cat.defaultItems, newItem] },
    });
  }

  async updateItem(
    slug: string,
    itemId: string,
    input: CategoryItemUpdateInput,
  ) {
    const cat = await this.require(slug);
    const idx = cat.defaultItems.findIndex((i) => i.id === itemId);
    if (idx === -1) {
      throw new NotFoundException(
        `Item '${itemId}' not found in category '${slug}'`,
      );
    }
    const items = cat.defaultItems.map((item) => ({ ...item }));
    const item = items[idx]!;
    if (input.name !== undefined)          item.name = input.name;
    if (input.plannedAmount !== undefined)  item.plannedAmount = input.plannedAmount;
    if (input.sortOrder !== undefined)      item.sortOrder = input.sortOrder;
    return this.prisma.categoryTemplate.update({
      where: { slug },
      data: { defaultItems: items },
    });
  }

  async removeItem(slug: string, itemId: string) {
    const cat = await this.require(slug);
    const filtered = cat.defaultItems.filter((i) => i.id !== itemId);
    if (filtered.length === cat.defaultItems.length) {
      throw new NotFoundException(
        `Item '${itemId}' not found in category '${slug}'`,
      );
    }
    return this.prisma.categoryTemplate.update({
      where: { slug },
      data: { defaultItems: filtered },
    });
  }

  // ── Helpers ─────────────────────────────────────────────────────────────────

  private async require(slug: string) {
    const cat = await this.prisma.categoryTemplate.findUnique({
      where: { slug },
    });
    if (!cat) {
      throw new NotFoundException(`Category '${slug}' not found`);
    }
    return cat;
  }

  private async seed() {
    const created = await Promise.all(
      SEED_CATALOG.map((entry) =>
        this.prisma.categoryTemplate.create({
          data: {
            slug: entry.slug,
            name: entry.name,
            type: entry.type,
            sortOrder: entry.sortOrder,
            defaultItems: entry.defaultItems.map((item) => ({
              id: newObjectId(),
              name: item.name,
              plannedAmount: item.plannedAmount,
              sortOrder: item.sortOrder,
              expenseGroups: (item.expenseGroups ?? []).map((g) => ({
                id: newObjectId(),
                name: g.name,
                plannedAmount: g.plannedAmount,
              })),
            })),
          },
        }),
      ),
    );
    return created.sort((a, b) => a.sortOrder - b.sortOrder);
  }
}
