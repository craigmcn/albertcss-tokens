import StyleDictionary from "style-dictionary";
import { fileHeader } from "style-dictionary/utils";
import {
  figmaColor,
  figmaFiles,
  figmaPrimitives,
  figmaStyles,
} from "./figma-export.js";
import { docsTokens, themed } from "./docs-export.js";

StyleDictionary.registerFormat({
  name: "figma/primitives",
  format: figmaPrimitives,
});
StyleDictionary.registerFormat({ name: "figma/color", format: figmaColor });
StyleDictionary.registerFormat({ name: "figma/styles", format: figmaStyles });

// One variable per semantic colour, light-dark(light, dark), so components
// don't pair them by hand; it follows color-scheme, which [data-theme] sets.
// Palette dark-mode colours stay plain primitives, as in Figma. Values only:
// it ignores outputReferences, descriptions and the selector option.
StyleDictionary.registerFormat({
  name: "css/themed-variables",
  format: async ({ dictionary }) => {
    const lines = themed(dictionary.allTokens).map(({ token, dark }) => {
      const value = dark
        ? `light-dark(${token.$value}, ${dark.$value})`
        : token.$value;
      return `  --${token.name}: ${value};`;
    });
    // The :root form outranks a page's own `:root { color-scheme }`, which Vite's
    // starter CSS has, whichever stylesheet loads last.
    const forced = (theme) =>
      `:root[data-theme="${theme}"],\n[data-theme="${theme}"] {\n  color-scheme: ${theme};\n}\n`;
    return (
      (await fileHeader({})) +
      `:root {\n  color-scheme: light dark;\n${lines.join("\n")}\n}\n\n` +
      `${forced("light")}\n${forced("dark")}`
    );
  },
});

StyleDictionary.registerFormat({
  name: "docs/tokens",
  format: ({ dictionary }) =>
    JSON.stringify(docsTokens(dictionary.allTokens), null, 2) + "\n",
});

export default {
  source: ["tokens/**/*.json"],
  platforms: {
    css: {
      transformGroup: "css",
      buildPath: "dist/css/",
      files: [
        {
          destination: "tokens.css",
          format: "css/themed-variables",
        },
      ],
    },
    // The same transforms as the CSS, so both show the same values.
    docs: {
      transformGroup: "css",
      buildPath: "dist/docs/",
      files: [{ destination: "tokens.json", format: "docs/tokens" }],
    },
    // Files for Figma's native variable import; formats read original values.
    figma: {
      transforms: ["name/kebab"],
      buildPath: "dist/figma/",
      files: figmaFiles,
    },
  },
};
