import StyleDictionary from "style-dictionary";
import { fileHeader } from "style-dictionary/utils";
import {
  figmaColor,
  figmaFiles,
  figmaPrimitives,
  figmaStyles,
} from "./figma-export.js";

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
    const value = (t) => t.$value ?? t.value;
    const byPath = new Map(
      dictionary.allTokens.map((t) => [t.path.join("."), t]),
    );
    const lines = [];
    for (const t of dictionary.allTokens) {
      const [group, tier] = t.path;
      if (group === "color" && tier === "dark-mode" && t.path[2] === "semantic")
        continue;
      const dark =
        group === "color" &&
        tier === "semantic" &&
        byPath.get(["color", "dark-mode", ...t.path.slice(1)].join("."));
      const v = dark ? `light-dark(${value(t)}, ${value(dark)})` : value(t);
      lines.push(`  --${t.name}: ${v};`);
    }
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
    // Files for Figma's native variable import; formats read original values.
    figma: {
      transforms: ["name/kebab"],
      buildPath: "dist/figma/",
      files: figmaFiles,
    },
  },
};
