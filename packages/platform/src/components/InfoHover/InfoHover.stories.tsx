import type { Meta, StoryObj } from "@storybook/react";
import { atomParameters } from "../../storybook/parameters";
import { InfoHover } from "./InfoHover";

const meta: Meta<typeof InfoHover> = {
  title: "Platform/Components/InfoHover",
  component: InfoHover,
  tags: ["autodocs"],
  parameters: atomParameters,
};

export default meta;

type Story = StoryObj<typeof InfoHover>;

export const Playground: Story = {
  args: {
    label: "About this field",
    content: (
      <p className="pf-info-hover__text">
        This is supplementary copy. It stays out of the layout until you hover or
        focus the “i” control (on touch, tap toggles).
      </p>
    ),
  },
};

export const RichContent: Story = {
  args: {
    label: "Formatting rules",
    content: (
      <div className="pf-info-hover__rich">
        <p>
          <strong>Tip:</strong> use short hints here; long policy text belongs in
          help docs.
        </p>
      </div>
    ),
  },
};
