import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

const repo = "https://github.com/craigmcn/albertcss-tokens";

export default defineConfig({
  site: "https://albertcss-docs.craigmcn.com",
  vite: {
    build: {
      // Astro leaves light-dark() alone today. Aimed at older browsers, the
      // minifier would rewrite it, and a theme set on part of a page would fail.
      target: ["chrome123", "edge123", "firefox120", "safari17.5"],
    },
  },
  integrations: [
    starlight({
      title: "Albert CSS",
      description:
        "Design tokens and accessible components for the web, usable with React or plain HTML.",
      locales: { root: { label: "English", lang: "en-CA" } },
      social: [{ icon: "github", label: "GitHub", href: repo }],
      editLink: { baseUrl: `${repo}/edit/main/packages/docs/` },
      // Unwrapped, each wide block becomes an unnamed scrolling region, which
      // screen readers list one after another.
      expressiveCode: { defaultProps: { wrap: true } },
      customCss: ["./src/styles/theme.css"],
      sidebar: [
        {
          label: "Get started",
          items: [
            { label: "Overview", link: "/" },
            "get-started/using-react",
            "get-started/using-html",
            "get-started/theming",
          ],
        },
        {
          label: "Foundations",
          items: [
            "foundations/colour",
            "foundations/typography",
            "foundations/spacing-and-layout",
            "foundations/shape-and-depth",
            "foundations/motion",
          ],
        },
        { label: "Storybook", link: "/storybook/" },
      ],
    }),
  ],
});
