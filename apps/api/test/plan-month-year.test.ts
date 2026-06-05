import { describe, expect, it } from "vitest";
import {
  comparePlanMonthYear,
  formatPlanMonthLabel,
  parsePlanMonthYear,
} from "../src/shared/utils/plan-month-year";

describe("plan-month-year", () => {
  it("parses May-2026", () => {
    const d = parsePlanMonthYear("May-2026");
    expect(d).not.toBeNull();
    expect(d!.getFullYear()).toBe(2026);
    expect(d!.getMonth()).toBe(4);
  });

  it("sorts chronologically", () => {
    expect(comparePlanMonthYear("Apr-2026", "May-2026")).toBeLessThan(0);
    expect(comparePlanMonthYear("May-2026", "Apr-2026")).toBeGreaterThan(0);
  });

  it("formats short labels", () => {
    expect(formatPlanMonthLabel("May-2026")).toBe("May '26");
  });
});
