import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import storybook from "eslint-plugin-storybook";
import prettier from "eslint-config-prettier";

export default tseslint.config(
  {
    ignores: [
      "packages/*/dist",
      "packages/components/storybook-static",
      "packages/docs/.astro",
      "figma-plugin",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...storybook.configs["flat/recommended"],
  {
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  prettier,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "module",
    },
  },
  {
    // Node scripts in the tokens package (Style Dictionary config, validator).
    files: ["packages/tokens/**/*.js"],
    languageOptions: {
      globals: { console: "readonly", process: "readonly", URL: "readonly" },
    },
  },
  {
    // Node helpers for the visual tests and the docs site.
    files: ["visual/*.mjs", "scripts/*.mjs", "packages/docs/**/*.mjs"],
    languageOptions: {
      globals: { console: "readonly", process: "readonly", URL: "readonly" },
    },
  },
);
