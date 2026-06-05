import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { atomParameters, playgroundParameters } from "../../storybook/parameters";
import { Radio, RadioGroup } from "./index";

const meta: Meta<typeof RadioGroup> = {
  title: "Platform/Atoms/Radio",
  component: RadioGroup,
  tags: ["autodocs"],
  parameters: atomParameters,
  args: {
    label: "Account type",
    defaultValue: "checking",
    orientation: "vertical",
  },
};

export default meta;

type Story = StoryObj<typeof RadioGroup>;

export const Playground: Story = {
  parameters: playgroundParameters,
  render: (args) => (
    <RadioGroup {...args}>
      <Radio value="checking" label="Checking" />
      <Radio value="savings" label="Savings" />
      <Radio value="credit" label="Credit card" />
    </RadioGroup>
  ),
};

export const Controlled: Story = {
  render: function ControlledStory() {
    const [value, setValue] = useState("monthly");
    return (
      <RadioGroup
        label="Summary frequency"
        value={value}
        onValueChange={setValue}
        helperText={`Selected: ${value}`}
      >
        <Radio value="weekly" label="Weekly" />
        <Radio value="monthly" label="Monthly" />
        <Radio value="yearly" label="Yearly" />
      </RadioGroup>
    );
  },
};

export const Horizontal: Story = {
  args: { orientation: "horizontal", label: "Theme preference" },
  render: (args) => (
    <RadioGroup {...args} defaultValue="greige">
      <Radio value="greige" label="Warm greige" />
      <Radio value="slate" label="Soft slate" />
    </RadioGroup>
  ),
};
