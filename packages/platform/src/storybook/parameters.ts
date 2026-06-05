import type { Parameters } from "@storybook/react";

/** Default parameters for platform atom stories. */
export const atomParameters: Parameters = {
  layout: "padded",
  controls: {
    expanded: true,
    sort: "requiredFirst",
  },
  docs: {
    toc: true,
  },
};

export const playgroundParameters: Parameters = {
  ...atomParameters,
  docs: {
    ...atomParameters.docs,
    description: {
      story:
        "Use **Controls** (right panel) to change variant, color, size, and state. Switch **Color theme** in the toolbar for greige vs slate.",
    },
  },
};

export const matrixParameters: Parameters = {
  ...atomParameters,
  controls: { disable: true },
  docs: {
    ...atomParameters.docs,
    description: {
      story: "Full matrix of supported variants — not interactive; use **Playground** to tweak props.",
    },
  },
};
