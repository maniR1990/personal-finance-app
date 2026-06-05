import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import {
  booleanArg,
  formFieldArgTypes,
  hiddenControl,
  textArg,
} from "../../storybook/argTypes";
import { maxWidth } from "../../storybook/decorators";
import {
  atomParameters,
  matrixParameters,
  playgroundParameters,
} from "../../storybook/parameters";
import { Select } from "./index";

const accountOptions = [
  { value: "checking", label: "Checking" },
  { value: "savings", label: "Savings" },
  { value: "credit", label: "Credit card" },
  { value: "investment", label: "Investment", disabled: true },
];

const meta: Meta<typeof Select> = {
  title: "Platform/Atoms/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: atomParameters,
  decorators: [maxWidth("24rem")],
  args: {
    label: "Account",
    placeholder: "",
    helperText: "Used for transfers and reporting.",
    error: false,
    errorMessage: "Select a valid option.",
    disabled: false,
    fullWidth: false,
    options: accountOptions,
    defaultValue: "checking",
  },
  argTypes: {
    ...formFieldArgTypes,
    placeholder: textArg("Empty option label at top of list", "Content"),
    options: { control: false, description: "Set in Playground args (object array)" },
    children: hiddenControl,
    value: textArg("Controlled value", "State"),
    defaultValue: {
      control: "select",
      options: accountOptions.map((o) => o.value),
      description: "Initial selection (uncontrolled)",
      table: { category: "State" },
    },
    onChange: { action: "changed", table: { category: "Events" } },
  },
};

export default meta;

type Story = StoryObj<typeof Select>;

export const Playground: Story = {
  parameters: playgroundParameters,
};

export const StateMatrix: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-stack">
      <Select label="Default" options={accountOptions} defaultValue="checking" />
      <Select
        label="Placeholder"
        placeholder="Choose account"
        options={accountOptions}
      />
      <Select
        label="With helper"
        helperText="Used for display and exports."
        options={accountOptions}
        defaultValue="savings"
      />
      <Select
        label="Error"
        error
        errorMessage="Select a valid tax year."
        options={[
          { value: "2024", label: "2024" },
          { value: "2025", label: "2025" },
        ]}
      />
      <Select label="Disabled" disabled options={accountOptions} defaultValue="checking" />
      <Select label="Full width" fullWidth options={accountOptions} defaultValue="savings" />
    </div>
  ),
};

export const Controlled: Story = {
  render: function ControlledStory() {
    const [value, setValue] = useState("checking");
    return (
      <Select
        label="Account"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        options={accountOptions}
        helperText={`Selected: ${value}`}
      />
    );
  },
};
