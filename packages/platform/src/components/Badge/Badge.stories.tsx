import type { Meta, StoryObj } from "@storybook/react";
import { radioArg } from "../../storybook/argTypes";
import { atomParameters, playgroundParameters } from "../../storybook/parameters";
import { Badge, badgeTones } from "./index";

const meta: Meta<typeof Badge> = {
  title: "Platform/Atoms/Badge",
  component: Badge,
  tags: ["autodocs"],
  parameters: atomParameters,
  args: {
    children: "Beta",
    tone: "primary",
    size: "md",
  },
  argTypes: {
    tone: radioArg(badgeTones),
    size: radioArg(["sm", "md"] as const),
    children: { control: "text", table: { category: "Content" } },
  },
};

export default meta;

type Story = StoryObj<typeof Badge>;

export const Playground: Story = {
  parameters: playgroundParameters,
};

export const AllTones: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="pf-row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
      {badgeTones.map((tone) => (
        <Badge key={tone} tone={tone}>
          {tone}
        </Badge>
      ))}
    </div>
  ),
};
