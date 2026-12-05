import StyleDictionary from "style-dictionary";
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

export default {
  source: ["tokens/**/*.json"],
  platforms: {
    css: {
      transformGroup: "css",
      buildPath: "dist/css/",
      files: [
        {
          destination: "tokens.css",
          format: "css/variables",
          options: { selector: ":root" },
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
