import type { Meta, StoryObj } from "@storybook/react";
import { radioArg, selectArg, textArg } from "../../storybook/argTypes";
import { maxWidth } from "../../storybook/decorators";
import {
  atomParameters,
  matrixParameters,
  playgroundParameters,
} from "../../storybook/parameters";
import { Typography, typographyColors, typographyVariants } from "./index";

const meta: Meta<typeof Typography> = {
  title: "Platform/Atoms/Typography",
  component: Typography,
  tags: ["autodocs"],
  parameters: atomParameters,
  decorators: [maxWidth("36rem")],
  args: {
    variant: "body1",
    color: "primary",
    children: "The quick brown fox jumps over the lazy dog.",
  },
  argTypes: {
    variant: selectArg(typographyVariants, "Type scale role"),
    color: radioArg(typographyColors, "Semantic text color"),
    children: textArg("Text content"),
    component: selectArg(
      ["p", "span", "h1", "h2", "h3", "h4", "h5", "h6", "div"] as const,
      "Override the rendered HTML element",
      "Accessibility",
    ),
  },
};

export default meta;

type Story = StoryObj<typeof Typography>;

export const Playground: Story = {
  parameters: playgroundParameters,
};

export const VariantMatrix: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-stack">
      {typographyVariants.map((variant) => (
        <Typography key={variant} variant={variant}>
          {variant} — The quick brown fox
        </Typography>
      ))}
    </div>
  ),
};

export const ColorMatrix: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-stack">
      {typographyColors
        .filter((c) => c !== "inherit")
        .map((color) => (
          <Typography key={color} variant="body1" color={color}>
            body1 / {color}
          </Typography>
        ))}
      <div style={{ color: "var(--pf-color-accent-muted)" }}>
        <Typography variant="body1" color="inherit">
          body1 / inherit (parent tinted)
        </Typography>
      </div>
    </div>
  ),
};
