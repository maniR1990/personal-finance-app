import type { Meta, StoryObj } from "@storybook/react";
import { useEffect, useState } from "react";
import { atomParameters } from "../../storybook/parameters";
import { Progress } from "./Progress";

const meta: Meta<typeof Progress> = {
  title: "Platform/Components/Progress",
  component: Progress,
  tags: ["autodocs"],
  parameters: atomParameters,
  args: {
    label: "Sync progress",
    max: 100,
    size: "md",
  },
};

export default meta;

type Story = StoryObj<typeof Progress>;

export const Determinate: Story = {
  args: { value: 62 },
};

export const Indeterminate: Story = {
  render: () => (
    <Progress label="Connecting to bank" indeterminate max={100} />
  ),
};

export const Animated: Story = {
  render: function AnimatedStory() {
    const [v, setV] = useState(0);
    useEffect(() => {
      const id = setInterval(() => {
        setV((x) => (x >= 100 ? 0 : x + 4));
      }, 120);
      return () => clearInterval(id);
    }, []);
    return <Progress label="Importing transactions" value={v} />;
  },
};
