import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { startOfMonth } from "date-fns";
import { GlobalMonthPicker } from "./GlobalMonthPicker";
import { LedgerDatePicker } from "./LedgerDatePicker";
import { toPlanMonthYear } from "./datePicker.utils";

const meta: Meta = {
  title: "Platform/Components/DatePicker",
  parameters: { layout: "centered" },
};

export default meta;

export const GlobalMonth: StoryObj = {
  name: "Global month (header)",
  render: function GlobalMonthStory() {
    const [month, setMonth] = useState(() => startOfMonth(new Date(2026, 4, 1)));
    const [planId, setPlanId] = useState(() => toPlanMonthYear(month));

    return (
      <div className="pf-stack" style={{ alignItems: "flex-start" }}>
        <GlobalMonthPicker
          value={month}
          onChange={setMonth}
          onPlanMonthChange={setPlanId}
          minYear={2024}
          maxYear={2028}
        />
        <p className="pf-caption">
          Plan API id: <code>{planId}</code>
        </p>
      </div>
    );
  },
};

export const LedgerDate: StoryObj = {
  name: "Ledger date (table cell)",
  render: function LedgerDateStory() {
    const [date, setDate] = useState<Date | null>(new Date(2026, 4, 17));

    return (
      <div style={{ width: "12rem" }}>
        <LedgerDatePicker
          value={date}
          onChange={setDate}
          onCommit={(d) => console.log("committed", d)}
        />
        <p className="pf-caption" style={{ marginTop: "0.75rem" }}>
          Try typing <code>17/05</code> then Enter. Arrow down opens calendar.
        </p>
      </div>
    );
  },
};

export const HeaderAndTable: StoryObj = {
  name: "Header + table row",
  render: function CombinedStory() {
    const [month, setMonth] = useState(() => startOfMonth(new Date(2026, 4, 1)));
    const [txDate, setTxDate] = useState<Date | null>(new Date(2026, 4, 17));

    return (
      <div className="pf-stack" style={{ width: "min(28rem, 100%)" }}>
        <header
          className="pf-row"
          style={{ justifyContent: "space-between", alignItems: "center" }}
        >
          <span className="pf-label">Dashboard</span>
          <GlobalMonthPicker value={month} onChange={setMonth} />
        </header>
        <table className="pf-table" style={{ width: "100%" }}>
          <thead>
            <tr>
              <th>Description</th>
              <th>Date</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Groceries</td>
              <td>
                <LedgerDatePicker value={txDate} onChange={setTxDate} />
              </td>
              <td>₹500</td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  },
};
