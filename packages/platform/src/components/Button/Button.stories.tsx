import type { ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import {
  booleanArg,
  hiddenControl,
  radioArg,
  selectArg,
  textArg,
} from "../../storybook/argTypes";
import { maxWidth } from "../../storybook/decorators";
import {
  atomParameters,
  matrixParameters,
  playgroundParameters,
} from "../../storybook/parameters";
import { Icon } from "../Icon";
import {
  Button,
  buttonColors,
  buttonSizes,
  buttonVariants,
} from "./index";

type PlaygroundArgs = ComponentProps<typeof Button> & {
  showStartIcon?: boolean;
  showEndIcon?: boolean;
};

const meta: Meta<PlaygroundArgs> = {
  title: "Platform/Atoms/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: atomParameters,
  decorators: [maxWidth("20rem")],
  args: {
    children: "Save changes",
    variant: "contained",
    color: "primary",
    size: "medium",
    disabled: false,
    fullWidth: false,
    type: "button",
    showStartIcon: false,
    showEndIcon: false,
  },
  argTypes: {
    variant: radioArg(buttonVariants, "Visual style"),
    color: selectArg(buttonColors, "Semantic color"),
    size: radioArg(buttonSizes, "Padding and type scale"),
    children: textArg("Button label", "Content"),
    disabled: booleanArg(),
    fullWidth: booleanArg(),
    type: selectArg(["button", "submit", "reset"] as const, undefined, "Form"),
    showStartIcon: booleanArg("Leading icon slot", "Icons"),
    showEndIcon: booleanArg("Trailing icon slot", "Icons"),
    startIcon: hiddenControl,
    endIcon: hiddenControl,
    className: hiddenControl,
    onClick: { action: "clicked", table: { category: "Events" } },
  },
};

export default meta;

type Story = StoryObj<PlaygroundArgs>;

function renderButton({
  showStartIcon,
  showEndIcon,
  ...props
}: PlaygroundArgs) {
  return (
    <Button
      {...props}
      startIcon={
        showStartIcon ? (
          <Icon name="arrowRight" size="sm" aria-hidden />
        ) : undefined
      }
      endIcon={
        showEndIcon ? <Icon name="check" size="sm" aria-hidden /> : undefined
      }
    />
  );
}

export const Playground: Story = {
  parameters: playgroundParameters,
  render: renderButton,
};

export const VariantMatrix: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-stack" style={{ gap: "1.5rem" }}>
      {buttonColors.map((color) => (
        <div key={color}>
          <p className="pf-label" style={{ marginBottom: "0.5rem" }}>
            {color}
          </p>
          <div className="pf-row" style={{ flexWrap: "wrap", gap: "0.5rem" }}>
            {buttonVariants.map((variant) => (
              <Button key={`${color}-${variant}`} variant={variant} color={color}>
                {variant}
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

export const SizeMatrix: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-row" style={{ flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
      {buttonSizes.map((size) => (
        <Button key={size} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const States: Story = {
  parameters: matrixParameters,
  render: () => (
    <div className="pf-stack" style={{ maxWidth: "16rem" }}>
      <Button fullWidth>Full width</Button>
      <Button disabled>Disabled</Button>
      <Button type="submit">Submit</Button>
    </div>
  ),
};
