// Prints the use_figma script that creates or updates the AlbertCSS Library's
// text and effect styles from dist/figma/styles.json. Figma's import has no
// composite types, so styles go through the Plugin API (ADR, DESIGN_PROCESS.md).
//
// yarn build && node packages/tokens/scripts/figma-styles.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const styles = fs.readFileSync(
  path.join(here, "..", "dist", "figma", "styles.json"),
  "utf8",
);

const body = `
// Creates or updates each style by name, so re-running after a token change
// updates the styles in place and keeps every node that uses them.
const vars = await figma.variables.getLocalVariablesAsync();
const V = Object.fromEntries(vars.map((v) => [v.name, v]));
const textStyles = await figma.getLocalTextStylesAsync();
const effectStyles = await figma.getLocalEffectStylesAsync();
const created = [];
const updated = [];
for (const t of STYLES.text) {
  const v = V[t.fontSize.variable];
  if (!v) throw new Error("Missing variable " + t.fontSize.variable);
  await figma.loadFontAsync(t.font);
  let s = textStyles.find((x) => x.name === t.name);
  if (s) updated.push(s.id);
  else {
    s = figma.createTextStyle();
    s.name = t.name;
    created.push(s.id);
  }
  s.fontName = t.font;
  s.setBoundVariable("fontSize", v);
  s.lineHeight = t.lineHeight;
  s.description = t.description;
}
for (const e of STYLES.effect) {
  let s = effectStyles.find((x) => x.name === e.name);
  if (s) updated.push(s.id);
  else {
    s = figma.createEffectStyle();
    s.name = e.name;
    created.push(s.id);
  }
  s.effects = e.effects.map((x) => ({ ...x, visible: true, blendMode: "NORMAL" }));
  s.description = e.description;
}
const check = (await figma.getLocalTextStylesAsync()).map(async (s) => ({
  name: s.name,
  size: s.fontSize,
  bound: (await figma.variables.getVariableByIdAsync(s.boundVariables.fontSize?.id))?.name,
  lineHeight: s.lineHeight,
}));
return {
  created,
  updated,
  text: await Promise.all(check),
  effect: (await figma.getLocalEffectStylesAsync()).map((s) => \`\${s.name}: \${s.effects.length}\`),
};
`;

process.stdout.write(
  `const STYLES = ${JSON.stringify(JSON.parse(styles))};\n${body.trimStart()}`,
);
