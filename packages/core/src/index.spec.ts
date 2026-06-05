import { describe, expect, it } from "vitest";
import {
  APP_SLUG,
  accountCreateSchema,
  appDisplayName,
  monthlyPlanIdSchema,
  monthlyPlanSchema,
} from "./index";

describe("core", () => {
  it("exposes app slug and display name", () => {
    expect(APP_SLUG).toBe("personalfinance");
    expect(appDisplayName()).toBe("Personal finance");
  });

  it("validates account create input", () => {
    expect(
      accountCreateSchema.parse({
        name: "HDFC",
        type: "SAVINGS",
      }),
    ).toEqual({
      name: "HDFC",
      type: "SAVINGS",
    });
    expect(() => accountCreateSchema.parse({ name: "", type: "CASH" })).toThrow();
  });

  it("validates monthly plan id and shape", () => {
    expect(monthlyPlanIdSchema.parse("May-2026")).toBe("May-2026");
    expect(() => monthlyPlanIdSchema.parse("2026-05")).toThrow();

    const plan = monthlyPlanSchema.parse({
      id: "May-2026",
      totalIncome: 220_000,
      totalExpense: 180_000,
      isAudited: false,
      categories: [
        {
          id: "cat1",
          name: "HOUSEHOLD",
          type: "EXPENSE",
          carryForwardBalance: 0,
          items: [],
        },
      ],
    });
    expect(plan.categories).toHaveLength(1);
  });
});
