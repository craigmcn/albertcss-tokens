// Prints the use_figma script that creates the variables in dist/figma that
// the AlbertCSS Library doesn't have yet. Figma's import updates existing
// variables but fails on new ones in an existing collection (#97), so new
// tokens are created here first, then a re-import confirms 0 errors.
//
// yarn build && node packages/tokens/scripts/figma-new-variables.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "..", "dist", "figma");
const read = (p) => JSON.parse(fs.readFileSync(path.join(dist, p), "utf8"));
if (!fs.existsSync(path.join(dist, "Primitives", "Value.tokens.json"))) {
  console.error("No dist/figma: run `yarn build` first.");
  process.exit(1);
}

const leaves = (node, p = []) =>
  "$value" in node
    ? [[p.join("/"), node]]
    : Object.entries(node)
        .filter(([k]) => !k.startsWith("$"))
        .flatMap(([k, v]) => leaves(v, [...p, k]));

// One entry per variable: its type, scopes, code syntax, and per-mode value
// (a literal, or { alias, set } naming the variable it points at).
const value = (t) => {
  const alias = t.$extensions?.["com.figma.aliasData"];
  if (alias)
    return {
      alias: alias.targetVariableName,
      set: alias.targetVariableSetName,
    };
  if (t.$type === "color") {
    const [r, g, b] = t.$value.components;
    return { r, g, b, a: t.$value.alpha ?? 1 };
  }
  if (t.$type === "dimension") return t.$value.value;
  return t.$value;
};
const entry = (t) => ({
  type: t.$type === "color" ? "COLOR" : "FLOAT",
  scopes: t.$extensions?.["com.figma.scopes"] ?? [],
  web: t.$extensions?.["com.figma.codeSyntax"]?.WEB,
});

const spec = { Primitives: {}, Color: {} };
for (const [name, t] of leaves(read("Primitives/Value.tokens.json")))
  spec.Primitives[name] = { ...entry(t), values: { Value: value(t) } };
const light = Object.fromEntries(leaves(read("Color/Light.tokens.json")));
const dark = Object.fromEntries(leaves(read("Color/Dark.tokens.json")));
for (const [name, t] of Object.entries(light))
  spec.Color[name] = {
    ...entry(t),
    values: { Light: value(t), Dark: value(dark[name] ?? t) },
  };

const body = `
// Creates only what's missing, so it's safe to re-run; existing variables
// are left to the import, which updates them.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const byName = (set, name) => {
  const c = cols.find((x) => x.name === set);
  if (!c) throw new Error("Missing collection " + set);
  return vars.find((v) => v.variableCollectionId === c.id && v.name === name);
};
const created = [];
for (const [set, entries] of Object.entries(SPEC)) {
  const col = cols.find((c) => c.name === set);
  if (!col) throw new Error("Missing collection " + set);
  const modeId = Object.fromEntries(col.modes.map((m) => [m.name, m.modeId]));
  for (const [name, e] of Object.entries(entries)) {
    if (byName(set, name)) continue;
    const v = figma.variables.createVariable(name, col, e.type);
    v.scopes = e.scopes;
    if (e.web) v.setVariableCodeSyntax("WEB", e.web);
    for (const [mode, val] of Object.entries(e.values)) {
      if (!modeId[mode]) throw new Error(set + " has no mode " + mode);
      let out = val;
      if (val && typeof val === "object" && "alias" in val) {
        // An alias may point at a variable created earlier in this run.
        const target = byName(val.set, val.alias) ??
          created.find((c) => c.set === val.set && c.v.name === val.alias)?.v;
        if (!target) throw new Error(name + ": missing alias " + val.alias);
        out = figma.variables.createVariableAlias(target);
      }
      v.setValueForMode(modeId[mode], out);
    }
    created.push({ v, set });
  }
}
return created.map(({ v, set }) => ({ set, name: v.name, id: v.id, scopes: v.scopes,
  web: v.codeSyntax.WEB, values: v.valuesByMode }));
`;

process.stdout.write(
  `const SPEC = ${JSON.stringify(spec)};\n${body.trimStart()}`,
);
