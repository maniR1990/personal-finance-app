import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters } from "../../storybook/parameters";
import { Separator } from "./Separator";

const meta: Meta<typeof Separator> = {
  title: "Platform/Components/Separator",
  component: Separator,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof Separator>;

export const Horizontal: Story = {
  render: () => (
    <div className="pf-stack" style={{ maxWidth: "20rem" }}>
      <p className="pf-caption">Section A</p>
      <Separator />
      <p className="pf-caption">Section B</p>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
      <span>Left</span>
      <Separator orientation="vertical" />
      <span>Right</span>
    </div>
  ),
};
