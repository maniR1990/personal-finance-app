"use client";

import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters } from "../../storybook/parameters";
import { CategoryIcon } from "./CategoryIcon";

const meta: Meta<typeof CategoryIcon> = {
  title: "Platform/Components/CategoryIcon",
  component: CategoryIcon,
  parameters: atomParameters,
  tags: ["autodocs"],
  args: {
    categoryKey: "electricity",
    categoryLabel: "Electricity (EB)",
  },
};

export default meta;

type Story = StoryObj<typeof CategoryIcon>;

export const Default: Story = {};

export const WithLabelInline: Story = {
  args: {
    categoryKey: "internet",
    categoryLabel: "Internet",
    showLabel: true,
  },
};

export const CustomOverrides: Story = {
  args: {
    categoryKey: "gaming",
    categoryLabel: "Gaming subscriptions",
    icons: { gaming: "🕹️" },
  },
};
