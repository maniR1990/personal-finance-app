import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";

/** Repo root (apps/storybook/.storybook → ../../..) */
const rootDir = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const platformSrc = join(rootDir, "packages/platform/src");

const config: StorybookConfig = {
  // Relative to `.storybook/` — absolute paths break on Windows (joined with `.storybook\`).
  stories: ["../../../packages/platform/src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-essentials", "@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  docs: {
    autodocs: "tag",
  },
  async viteFinal(config) {
    return mergeConfig(config, {
      assetsInclude: ["**/*.woff2"],
      resolve: {
        // More specific aliases first — bare `@personalfinance/platform` points at index.ts,
        // so subpaths like `/styles/global.scss` need their own entries (Vite does not use package.json exports).
        alias: [
          {
            find: "@personalfinance/platform/styles/global.scss",
            replacement: join(platformSrc, "styles/global.scss"),
          },
          {
            find: "@personalfinance/platform/styles/tokens.scss",
            replacement: join(platformSrc, "styles/_tokens.scss"),
          },
          {
            find: "@personalfinance/platform/styles/typography.scss",
            replacement: join(platformSrc, "styles/_typography.scss"),
          },
          {
            find: "@personalfinance/platform",
            replacement: join(platformSrc, "index.ts"),
          },
          {
            find: "@personalfinance/core",
            replacement: join(rootDir, "packages/core/src/index.ts"),
          },
          {
            find: "@personalfinance/kernel",
            replacement: join(rootDir, "packages/kernel/src/index.ts"),
          },
        ],
      },
    });
  },
};

export default config;
