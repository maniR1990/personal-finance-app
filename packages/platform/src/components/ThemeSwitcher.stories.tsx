import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters, playgroundParameters } from "../storybook/parameters";
import { ThemeSwitcher } from "./ThemeSwitcher";

const meta: Meta<typeof ThemeSwitcher> = {
  title: "Platform/ThemeSwitcher",
  component: ThemeSwitcher,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof ThemeSwitcher>;

export const Playground: Story = {
  parameters: playgroundParameters,
};
