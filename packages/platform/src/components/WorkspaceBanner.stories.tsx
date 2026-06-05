import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters, playgroundParameters } from "../storybook/parameters";
import { WorkspaceBanner } from "./WorkspaceBanner";

const meta: Meta<typeof WorkspaceBanner> = {
  title: "Platform/WorkspaceBanner",
  component: WorkspaceBanner,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof WorkspaceBanner>;

export const Playground: Story = {
  parameters: playgroundParameters,
};
