import type { Decorator } from "@storybook/react";

/** Constrain story width for form controls and buttons. */
export function maxWidth(width: string): Decorator {
  return (Story) => (
    <div style={{ maxWidth: width, width: "100%" }}>
      <Story />
    </div>
  );
}
