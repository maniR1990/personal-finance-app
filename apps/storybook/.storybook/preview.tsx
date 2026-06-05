import type { Preview } from "@storybook/react";
import type { ReactNode } from "react";
import "./preview-fonts";
import "@personalfinance/platform/styles/global.scss";

function StoryShell({
  children,
  theme = "greige",
}: {
  children: ReactNode;
  theme?: "greige" | "slate";
}) {
  return (
    <div
      data-theme={theme}
      style={{
        minHeight: "100vh",
        padding: "1.5rem",
        fontFamily: "var(--pf-font-sans)",
      }}
    >
      {children}
    </div>
  );
}

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
    controls: {
      expanded: true,
      sort: "requiredFirst",
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
      controls: {
        exclude: ["style", "className", "inputClassName"],
      },
    },
    options: {
      storySort: {
        order: [
          "Platform",
          [
            "Design system",
            "Atoms",
            ["Button", "Icon", "Typography", "Input", "Checkbox", "Select", "Radio", "Badge", "Pill"],
            "Components",
            ["Table", "Charts", "InfoHover", "Separator", "Progress", "Tabs", "Accordion", "DropdownMenu", "Dialog", "TableActionMenu", "Toaster"],
            "ThemeSwitcher",
            "WorkspaceBanner",
          ],
        ],
      },
    },
    a11y: {
      config: {
        rules: [{ id: "color-contrast", enabled: true }],
      },
    },
  },
  globalTypes: {
    theme: {
      name: "Color theme",
      description: "Warm greige vs soft slate palette",
      defaultValue: "greige",
      toolbar: {
        icon: "paintbrush",
        items: [
          { value: "greige", title: "Warm Greige", icon: "circlehollow" },
          { value: "slate", title: "Soft Slate", icon: "circle" },
        ],
        dynamicTitle: true,
        showName: true,
      },
    },
  },
  decorators: [
    (Story, context) => (
      <StoryShell theme={context.globals.theme as "greige" | "slate"}>
        <Story />
      </StoryShell>
    ),
  ],
};

export default preview;
