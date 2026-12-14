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
  // Components A–Z, as the Figma library's pages are. Comparing titles only
  // keeps each component's stories in the order its file lists them.
  storySorts: [
    (a, b) =>
      a.title === b.title
        ? 0
        : a.title.localeCompare(b.title, undefined, { numeric: true }),
  ],
};
export default config;
