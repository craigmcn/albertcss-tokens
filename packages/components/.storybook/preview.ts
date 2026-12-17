import type { Decorator, Preview } from "@storybook/react-vite";
import { createElement } from "react";
import "@albertcss/tokens/dist/css/tokens.css";
import "./fonts.css";
import "../src/index.css";

// Light or Dark sets data-theme, as a page would; System sets nothing, so
// stories follow the OS. Portals render outside the wrapper, so the body
// gets the attribute too, which also turns the page background.
const withTheme: Decorator = (Story, { globals }) => {
  const theme =
    globals.theme === "light" || globals.theme === "dark"
      ? globals.theme
      : undefined;
  // Set before the story renders, not in an effect, so a play function
  // that reads the body already sees the theme.
  if (theme) document.body.dataset.theme = theme;
  else delete document.body.dataset.theme;
  // display: contents, so the wrapper changes no story's layout.
  return createElement(
    "div",
    { "data-theme": theme, style: { display: "contents" } },
    createElement(Story),
  );
};

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: "Colour theme (Foundations/Theming)",
      toolbar: {
        title: "Theme",
        icon: "mirror",
        items: [
          { value: "system", title: "System" },
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "system" },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
