import type { StorybookConfig } from "@storybook/react-vite";
import remarkGfm from "remark-gfm";

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-a11y",
    {
      name: "@storybook/addon-docs",
      // Without this, Markdown tables in .mdx doc pages render as plain
      // text — Storybook's MDX compiler doesn't include GFM (the extension
      // that adds pipe-table syntax) by default.
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
  ],
  framework: "@storybook/react-vite",
};
export default config;
