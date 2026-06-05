import type { Meta, StoryObj } from "@storybook/react";
import {
  booleanArg,
  formFieldArgTypes,
  hiddenControl,
  selectArg,
  textArg,
} from "../../storybook/argTypes";
import { maxWidth } from "../../storybook/decorators";
import {
  atomParameters,
  matrixParameters,
  playgroundParameters,
} from "../../storybook/parameters";
import { Input } from "./index";

const meta: Meta<typeof Input> = {
  title: "Platform/Atoms/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: atomParameters,
  decorators: [maxWidth("24rem")],
  args: {
    label: "Account name",
    placeholder: "e.g. Everyday checking",
    helperText: "Visible on statements and in search.",
    error: false,
    errorMessage: "This field is required.",
    disabled: false,
    fullWidth: false,
    type: "text",
    name: "accountName",
  },
  argTypes: {
    ...formFieldArgTypes,
    placeholder: textArg("Native input placeholder"),
    type: selectArg(
      ["text", "email", "password", "number", "search", "tel", "url"] as const,
      "HTML input type",
      "Form",
    ),
    value: textArg("Controlled value", "State"),
    defaultValue: textArg("Uncontrolled default", "State"),
    inputClassName: hiddenControl,
    className: hiddenControl,
    onChange: { action: "changed", table: { category: "Events" } },
  },
};

export default meta;

type Story = StoryObj<typeof Input>;

export const Playground: Story = {
  parameters: playgroundParameters,
};

export const StateMatrix: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-stack">
      <Input label="Default" placeholder="Account name" />
      <Input
        label="With helper"
        helperText="Supporting text below the field."
        placeholder="Memo"
      />
      <Input
        label="Error"
        error
        errorMessage="Enter a valid email address."
        type="email"
        defaultValue="not-an-email"
      />
      <Input label="Disabled" defaultValue="REF-2048" disabled helperText="Read only." />
      <Input label="Full width" fullWidth placeholder="Optional notes" />
    </div>
  ),
};
