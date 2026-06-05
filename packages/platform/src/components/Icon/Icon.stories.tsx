import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters, matrixParameters } from "../../storybook/parameters";
import { iconNames, iconSizes } from "./Icon.types";
import { Icon } from "./Icon";

const meta: Meta<typeof Icon> = {
  title: "Platform/Atoms/Icon",
  component: Icon,
  tags: ["autodocs"],
  parameters: atomParameters,
  argTypes: {
    name: { control: "select", options: [...iconNames] },
    size: { control: "radio", options: [...iconSizes] },
    weight: {
      control: "select",
      options: ["thin", "light", "regular", "bold", "fill", "duotone"],
    },
  },
  args: {
    name: "info",
    size: "md",
    weight: "regular",
  },
};

export default meta;

type Story = StoryObj<typeof Icon>;

export const Playground: Story = {};

export const AllIcons: Story = {
  parameters: matrixParameters,
  render: () => (
    <ul
      className="pf-stack"
      style={{
        listStyle: "none",
        margin: 0,
        padding: 0,
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(8rem, 1fr))",
        gap: "1rem",
        alignItems: "center",
      }}
    >
      {iconNames.map((name) => (
        <li
          key={name}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.35rem",
            fontSize: "0.7rem",
            color: "var(--pf-color-text-muted)",
          }}
        >
          <Icon name={name} size="lg" />
          <span style={{ fontFamily: "var(--pf-font-mono)" }}>{name}</span>
        </li>
      ))}
    </ul>
  ),
};
