import type { Preview } from "@storybook/react-vite";
import "@albertcss/tokens/dist/css/tokens.css";
import "./fonts.css";
import "../src/index.css";

const preview: Preview = {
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
