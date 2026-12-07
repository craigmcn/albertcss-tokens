// Prints the use_figma script that creates or updates the AlbertCSS Library's
// text and effect styles from dist/figma/styles.json. Figma's import has no
// composite types, so styles go through the Plugin API (ADR, DESIGN_PROCESS.md).
//
// yarn build && node packages/tokens/scripts/figma-styles.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = path.join(here, "..", "dist", "figma", "styles.json");
if (!fs.existsSync(file)) {
  console.error("No dist/figma/styles.json: run `yarn build` first.");
  process.exit(1);
}
const styles = fs.readFileSync(file, "utf8");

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
  if (t.fontWeight) {
    const w = V[t.fontWeight.variable];
    if (!w) throw new Error("Missing variable " + t.fontWeight.variable);
    s.setBoundVariable("fontWeight", w);
  }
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
// Read back only the styles this script owns: others may have no bound size.
const names = new Set([...STYLES.text, ...STYLES.effect].map((x) => x.name));
const allText = await figma.getLocalTextStylesAsync();
const allEffect = await figma.getLocalEffectStylesAsync();
const text = [];
for (const s of allText.filter((x) => names.has(x.name))) {
  const name = async (id) =>
    id ? (await figma.variables.getVariableByIdAsync(id))?.name : null;
  text.push({
    name: s.name,
    font: s.fontName,
    size: s.fontSize,
    bound: await name(s.boundVariables?.fontSize?.id),
    weight: await name(s.boundVariables?.fontWeight?.id),
    lineHeight: s.lineHeight,
  });
}
// Styles under our prefixes with no token behind them, e.g. after a rename.
const orphans = [...allText, ...allEffect]
  .filter((x) => /^(Body|Heading|Elevation)\\//.test(x.name) && !names.has(x.name))
  .map((x) => x.name);
return {
  created,
  updated,
  text,
  effect: allEffect
    .filter((x) => names.has(x.name))
    .map((s) => \`\${s.name}: \${s.effects.length}\`),
  orphans,
};
`;

process.stdout.write(
  `const STYLES = ${JSON.stringify(JSON.parse(styles))};\n${body.trimStart()}`,
);
