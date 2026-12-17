// Runs after the build: every Figma colour must equal what the CSS shows in
// that mode (a light-dark() pair's own side, else the one value), every alias
// must name a real Primitives variable, and styles match too.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "dist",
);
const read = (p) => fs.readFileSync(path.join(dist, p), "utf8");

const css = Object.fromEntries(
  [...read("css/tokens.css").matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [
    m[1],
    m[2].trim(),
  ]),
);
// Both sides become "r,g,b,a" with 0–255 channels and alpha to 2dp.
function fromCss(v) {
  const hex = /^#([0-9a-f]{6})$/i.exec(v);
  if (hex)
    return [0, 2, 4]
      .map((i) => parseInt(hex[1].slice(i, i + 2), 16))
      .concat(1)
      .join(",");
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(v);
  if (rgba)
    return [rgba[1], rgba[2], rgba[3], Math.round(rgba[4] * 100) / 100].join(
      ",",
    );
  return v;
}
const fromToken = (v) =>
  [1, 3, 5]
    .map((i) => parseInt(v.hex.slice(i, i + 2), 16))
    .concat(v.alpha ?? 1)
    .join(",");
// light-dark(a, b) → [a, b], splitting at the comma outside rgba()'s own.
function sides(v) {
  const inner = v.slice("light-dark(".length, -1);
  let depth = 0;
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === "(") depth++;
    else if (inner[i] === ")") depth--;
    else if (inner[i] === "," && depth === 0)
      return [inner.slice(0, i).trim(), inner.slice(i + 1).trim()];
  }
  return [v, v];
}
const kebab = (parts) =>
  parts.map((p) => p.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())).join("-");
const leaves = (node, p = []) =>
  "$value" in node
    ? [[p, node]]
    : Object.entries(node)
        .filter(([k]) => !k.startsWith("$"))
        .flatMap(([k, v]) => leaves(v, [...p, k]));

const primitives = new Map(
  leaves(JSON.parse(read("figma/Primitives/Value.tokens.json"))).map(
    ([p, t]) => [p.join("/"), t],
  ),
);
const errors = [];
let checked = 0;
for (const mode of ["Light", "Dark"]) {
  for (const [p, t] of leaves(
    JSON.parse(read(`figma/Color/${mode}.tokens.json`)),
  )) {
    checked++;
    const where = `${mode} ${p.join("/")}`;
    const v = css["color-" + kebab(p)];
    const want = v?.startsWith("light-dark(")
      ? sides(v)[mode === "Dark" ? 1 : 0]
      : v;
    if (!want) errors.push(`${where}: no matching CSS variable`);
    else if (fromCss(want) !== fromToken(t.$value))
      errors.push(`${where}: ${t.$value.hex} doesn't match CSS ${want}`);
    const alias = t.$extensions?.["com.figma.aliasData"];
    if (alias) {
      const target = primitives.get(alias.targetVariableName);
      if (!target)
        errors.push(`${where}: alias to missing ${alias.targetVariableName}`);
      else if (fromToken(target.$value) !== fromToken(t.$value))
        errors.push(
          `${where}: value differs from its alias ${alias.targetVariableName}`,
        );
    }
  }
}

// Styles: each text style's size variable exists in Primitives at the same
// px, and each effect style's parsed layers, written back as CSS, equal the
// shadow in tokens.css (so a parser bug fails here, not just a rename).
const styles = JSON.parse(read("figma/styles.json"));
for (const t of styles.text) {
  const v = primitives.get(t.fontSize.variable);
  if (!v)
    errors.push(`${t.name}: no Primitives variable ${t.fontSize.variable}`);
  else if (v.$value.value !== t.fontSize.px)
    errors.push(`${t.name}: ${t.fontSize.px}px ≠ ${t.fontSize.variable}`);
  if (t.fontWeight) {
    const w = primitives.get(t.fontWeight.variable);
    if (!w)
      errors.push(`${t.name}: no Primitives variable ${t.fontWeight.variable}`);
    else if (w.$value !== t.fontWeight.value)
      errors.push(`${t.name}: weight ≠ ${t.fontWeight.variable}`);
  }
}
// Aliases inside Primitives must name a variable with the same value.
for (const [name, t] of primitives) {
  const alias = t.$extensions?.["com.figma.aliasData"];
  if (!alias) continue;
  const target = primitives.get(alias.targetVariableName);
  if (!target)
    errors.push(`${name}: alias to missing ${alias.targetVariableName}`);
  else if (JSON.stringify(target.$value) !== JSON.stringify(t.$value))
    errors.push(`${name}: value differs from ${alias.targetVariableName}`);
}
const px = (n) => (n === 0 ? "0" : `${n}px`);
const toCss = (effects) =>
  effects
    .map(({ type, offset, radius, spread, color: c }) =>
      [
        ...(type === "INNER_SHADOW" ? ["inset"] : []),
        ...[offset.x, offset.y, radius, spread].map(px),
        `rgba(${[c.r, c.g, c.b].map((v) => Math.round(v * 255)).join(", ")}, ${c.a})`,
      ].join(" "),
    )
    .join(", ");
for (const e of styles.effect) {
  const want = css[e.cssVar.slice(2)];
  const got = toCss(e.effects);
  if (!want) errors.push(`${e.name}: no CSS variable ${e.cssVar}`);
  else if (got !== want) errors.push(`${e.name}: "${got}" ≠ CSS "${want}"`);
}

if (errors.length) {
  console.error(
    `✖ Figma export doesn't match the CSS:\n  ${errors.join("\n  ")}`,
  );
  process.exit(1);
}
console.log(
  `✔︎ Figma export matches tokens.css (${checked} colour values, ${styles.text.length} text and ${styles.effect.length} effect styles)`,
);
