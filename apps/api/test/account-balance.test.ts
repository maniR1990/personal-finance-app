import { describe, expect, it } from "vitest";
import {
  inflowDelta,
  outflowDelta,
  reverseDelta,
} from "../src/shared/utils/account-balance";

describe("account-balance", () => {
  it("cash savings: expense decreases, income increases", () => {
    expect(outflowDelta("SAVINGS", 100)).toBe(-100);
    expect(inflowDelta("SAVINGS", 100)).toBe(100);
  });

  it("credit card: expense increases liability balance", () => {
    expect(outflowDelta("CREDIT_CARD", 100)).toBe(100);
    expect(inflowDelta("CREDIT_CARD", 100)).toBe(-100);
  });

  it("reverseDelta negates prior adjustment", () => {
    expect(reverseDelta(-100)).toBe(100);
  });
});
