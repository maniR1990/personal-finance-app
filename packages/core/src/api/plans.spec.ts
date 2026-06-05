import { describe, expect, it } from "vitest";
import { goalUpdateSchema } from "./plans";

describe("goalUpdateSchema", () => {
  it("accepts partial updates", () => {
    const parsed = goalUpdateSchema.parse({ name: "New name" });
    expect(parsed.name).toBe("New name");
  });

  it("rejects empty patch", () => {
    expect(() => goalUpdateSchema.parse({})).toThrow();
  });
});
