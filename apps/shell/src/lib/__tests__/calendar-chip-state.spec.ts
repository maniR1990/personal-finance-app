import { describe, it, expect } from "vitest";
import { calendarChipState } from "../calendar-chip-state";

describe("calendarChipState", () => {
  // ── PAY chip ────────────────────────────────────────────────────────────────

  it("returns 'pay' for an unpaid item with no form open", () => {
    expect(
      calendarChipState({ isPaid: false, isUndoing: false, isPaying: false }),
    ).toBe("pay");
  });

  it("returns 'pay' regardless of isAutoDebit — auto-debit items must be trackable", () => {
    // Regression: previously !isAutoDebit guarded the PAY button, silently hiding
    // Internet / insurance / SIP entries that the user had marked as auto-debit.
    // calendarChipState intentionally takes no isAutoDebit param — the caller must
    // not gate chip visibility on it.
    const unpaidNoForm = { isPaid: false, isUndoing: false, isPaying: false };
    expect(calendarChipState(unpaidNoForm)).toBe("pay");
  });

  // ── PAID chip ───────────────────────────────────────────────────────────────

  it("returns 'paid' when a linked transaction exists and undo form is closed", () => {
    expect(
      calendarChipState({ isPaid: true, isUndoing: false, isPaying: false }),
    ).toBe("paid");
  });

  // ── NONE — inline form open, chip suppressed ─────────────────────────────

  it("returns 'none' while the pay form is open", () => {
    expect(
      calendarChipState({ isPaid: false, isUndoing: false, isPaying: true }),
    ).toBe("none");
  });

  it("returns 'none' while the undo confirm form is open (PAID chip hidden)", () => {
    expect(
      calendarChipState({ isPaid: true, isUndoing: true, isPaying: false }),
    ).toBe("none");
  });
});
