"use client";

import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters } from "../../storybook/parameters";
import { CategoryIcon } from "../CategoryIcon";
import { BudgetVarianceChart } from "./BudgetVarianceChart";
import { CashFlowRiverChart } from "./CashFlowRiverChart";
import { LifestyleCreepChart } from "./LifestyleCreepChart";
import { NoSpendHeatmap } from "./NoSpendHeatmap";
import { Sparkline } from "./Sparkline";
import { WhereDidItGoChart } from "./WhereDidItGoChart";

const meta: Meta = {
  title: "Platform/Components/Charts",
  parameters: atomParameters,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj;

const whereData = [
  { label: "Household", actual: 24_500 },
  { label: "Sinking Funds", actual: 8_200 },
  { label: "Subscriptions", actual: 3_100 },
  { label: "Savings transfers", actual: 12_000 },
];

const budgetRows = [
  { category: "Groceries", planned: 8_000, actual: 6_200 },
  { category: "Transport", planned: 4_000, actual: 5_850 },
  { category: "Dining out", planned: 3_500, actual: 2_100 },
];

const creepPoints = [
  { month: "Jan", expense: 38_000 },
  { month: "Feb", expense: 41_500 },
  { month: "Mar", expense: 40_100 },
  { month: "Apr", expense: 43_900 },
  { month: "May", expense: 45_200 },
  { month: "Jun", expense: 48_750 },
];

export const WhereDidItGoDonut: Story = {
  name: 'Where Did It Go (donut)',
  render: () => (
    <div style={{ maxWidth: "22rem", marginInline: "auto" }}>
      <WhereDidItGoChart
        title="Where did it go?"
        data={whereData}
        centerLabel="Total spent"
      />
    </div>
  ),
};

export const BudgetVarianceBars: Story = {
  name: 'Am I Over Budget (bars)',
  render: () => (
    <div style={{ maxWidth: "36rem", marginInline: "auto" }}>
      <BudgetVarianceChart
        title="Am I over budget?"
        rows={budgetRows}
      />
    </div>
  ),
};

export const LifestyleCreepArea: Story = {
  name: 'Lifestyle Creep (area)',
  render: () => (
    <div style={{ maxWidth: "40rem", marginInline: "auto" }}>
      <LifestyleCreepChart
        title="Lifestyle creep"
        tooltipValueLabel="Total expense"
        points={creepPoints}
      />
    </div>
  ),
};

const sankeyFlows = [
  { label: "Household", value: 24_500 },
  { label: "Sinking funds", value: 8_200 },
  { label: "Subscriptions", value: 3_100 },
  { label: "Savings", value: 12_000 },
];

const mockHeatDays = [
  { day: 1, state: "noSpend" as const },
  { day: 2, state: "withinBudget" as const },
  { day: 3, state: "overBudget" as const },
  { day: 9, state: "noSpend" as const },
  { day: 10, state: "noSpend" as const },
  { day: 11, state: "withinBudget" as const },
];

export const CashFlowRiverSankey: Story = {
  name: "Cash flow river (Sankey)",
  render: () => (
    <div style={{ maxWidth: "48rem", marginInline: "auto" }}>
      <CashFlowRiverChart
        title="Income routing"
        sourceLabel="Total income"
        outflows={sankeyFlows}
      />
    </div>
  ),
};

export const NoSpendHeatmapCalendar: Story = {
  name: "No-spend heatmap (month)",
  render: () => (
    <div style={{ maxWidth: "22rem", marginInline: "auto" }}>
      <NoSpendHeatmap
        year={2026}
        month={5}
        days={mockHeatDays}
      />
    </div>
  ),
};

export const NoSpendHeatmapNoHeaders: Story = {
  name: "No-spend heatmap (hide weekday strip)",
  render: () => (
    <div style={{ maxWidth: "22rem", marginInline: "auto" }}>
      <NoSpendHeatmap
        year={2026}
        month={5}
        days={mockHeatDays}
        showWeekDayHeaders={false}
      />
    </div>
  ),
};

const mockYearDots: { month: number; day: number; state: "noSpend" | "withinBudget" | "overBudget" }[] =
  [
    { month: 1, day: 1, state: "noSpend" },
    { month: 2, day: 14, state: "withinBudget" },
    { month: 5, day: 3, state: "overBudget" },
    { month: 8, day: 20, state: "noSpend" },
  ];

export const NoSpendHeatmapYearly: Story = {
  name: "No-spend heatmap (full year)",
  render: () => (
    <div style={{ maxWidth: "52rem", marginInline: "auto" }}>
      <NoSpendHeatmap variant="year" year={2026} days={mockYearDots} />
    </div>
  ),
};

const mockWeekDots = [
  { month: 5, day: 12, state: "noSpend" as const },
  { month: 5, day: 13, state: "withinBudget" as const },
  { month: 5, day: 14, state: "overBudget" as const },
  { month: 5, day: 15, state: "noSpend" as const },
];

export const NoSpendHeatmapWeekStrip: Story = {
  name: "No-spend heatmap (one calendar week)",
  render: () => (
    <div style={{ maxWidth: "22rem", marginInline: "auto" }}>
      <NoSpendHeatmap
        variant="week"
        year={2026}
        anchorMonth={5}
        anchorDay={14}
        days={mockWeekDots}
      />
    </div>
  ),
};

const gasSeries = [720, 680, 750, 890, 820, 980];

export const SparklinesInTable: Story = {
  name: "Sparklines (table preview)",
  render: () => (
    <div style={{ maxWidth: "32rem", marginInline: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th align="left" style={{ padding: "8px", borderBottom: "1px solid #ddd" }}>
              Category
            </th>
            <th align="right" style={{ padding: "8px", borderBottom: "1px solid #ddd" }}>
              Actual (₹)
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td
              align="left"
              style={{ padding: "8px", borderBottom: "1px solid #eee", verticalAlign: "middle" }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <CategoryIcon categoryKey="gas" categoryLabel="Gas bill" />
                Gas
              </span>
            </td>
            <td
              align="right"
              style={{ padding: "8px", borderBottom: "1px solid #eee", verticalAlign: "middle" }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                9,800
                <Sparkline values={gasSeries} />
              </span>
            </td>
          </tr>
          <tr>
            <td
              align="left"
              style={{ padding: "8px", verticalAlign: "middle" }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <CategoryIcon categoryKey="internet" categoryLabel="Broadband" />
                Internet
              </span>
            </td>
            <td align="right" style={{ padding: "8px", verticalAlign: "middle" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                1,299
                <Sparkline values={[1299, 1299, 1299]} />
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  ),
};
