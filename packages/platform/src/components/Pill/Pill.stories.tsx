import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { radioArg } from "../../storybook/argTypes";
import { atomParameters, playgroundParameters } from "../../storybook/parameters";
import { badgeTones } from "../Badge";
import { Pill } from "./index";

const meta: Meta<typeof Pill> = {
  title: "Platform/Atoms/Pill",
  component: Pill,
  tags: ["autodocs"],
  parameters: atomParameters,
  args: {
    children: "Housing",
    tone: "muted",
    size: "md",
  },
  argTypes: {
    tone: radioArg(badgeTones),
    size: radioArg(["sm", "md"] as const),
    children: { control: "text", table: { category: "Content" } },
  },
};

export default meta;

type Story = StoryObj<typeof Pill>;

export const Playground: Story = {
  parameters: playgroundParameters,
};

export const Dismissible: Story = {
  render: function DismissibleStory() {
    const [tags, setTags] = useState(["Rent", "Food", "Transport"]);
    return (
      <div className="pf-row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
        {tags.map((t) => (
          <Pill
            key={t}
            tone="primary"
            onDismiss={() => setTags((s) => s.filter((x) => x !== t))}
            dismissLabel={`Remove ${t}`}
          >
            {t}
          </Pill>
        ))}
      </div>
    );
  },
};
