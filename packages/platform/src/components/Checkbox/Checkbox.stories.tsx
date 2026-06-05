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
import { Checkbox } from "./index";

const meta: Meta<typeof Checkbox> = {
  title: "Platform/Atoms/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  parameters: atomParameters,
  decorators: [maxWidth("24rem")],
  args: {
    label: "Remember this device",
    helperText: "",
    error: false,
    errorMessage: "You must accept to continue.",
    disabled: false,
    indeterminate: false,
    defaultChecked: true,
  },
  argTypes: {
    ...formFieldArgTypes,
    label: textArg("Checkbox label"),
    indeterminate: booleanArg("Partial selection (select-all pattern)", "State"),
    checked: booleanArg("Controlled checked state", "State"),
    defaultChecked: booleanArg("Initial checked (uncontrolled)", "State"),
    value: textArg("Submitted value", "Form"),
    className: hiddenControl,
    onChange: { action: "changed", table: { category: "Events" } },
  },
};

export default meta;

type Story = StoryObj<typeof Checkbox>;

export const Playground: Story = {
  parameters: playgroundParameters,
};

export const StateMatrix: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-stack">
      <Checkbox label="Default" defaultChecked />
      <Checkbox label="With helper" helperText="You can change this in settings." />
      <Checkbox
        label="Error"
        error
        errorMessage="You must accept the terms to continue."
      />
      <Checkbox label="Disabled" disabled />
    </div>
  ),
};

export const Indeterminate: Story = {
  parameters: { ...matrixParameters, controls: { disable: false } },
  render: function IndeterminateStory() {
    const [checked, setChecked] = useState(false);
    const [indeterminate, setIndeterminate] = useState(true);

    return (
      <div className="pf-stack">
        <Checkbox
          label="Select all transactions"
          checked={checked}
          indeterminate={indeterminate}
          onChange={(e) => {
            setChecked(e.target.checked);
            setIndeterminate(false);
          }}
        />
        <Checkbox label="Rent" defaultChecked />
        <Checkbox label="Groceries" />
      </div>
    );
  },
};
