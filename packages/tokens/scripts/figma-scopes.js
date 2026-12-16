// Prints the use_figma script that resets every AlbertCSS Library variable's
// scopes to the ones in dist/figma. The import drops some (STROKE_COLOR from
// the focus rings and checked colours, each time), so this runs after it.
//
// yarn build && node packages/tokens/scripts/figma-scopes.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(here, "..", "dist", "figma");
const read = (p) => JSON.parse(fs.readFileSync(path.join(dist, p), "utf8"));
const files = ["Primitives/Value.tokens.json", "Color/Light.tokens.json"];
if (!files.every((f) => fs.existsSync(path.join(dist, f)))) {
  console.error("No dist/figma: run `yarn build` first.");
  process.exit(1);
}

const leaves = (node, p = []) =>
  "$value" in node
    ? [[p.join("/"), node]]
    : Object.entries(node)
        .filter(([k]) => !k.startsWith("$"))
        .flatMap(([k, v]) => leaves(v, [...p, k]));

// Scopes belong to the variable, not a mode, so Light names the Color set.
// An empty list means hidden (palette colours), not "all scopes".
const scopes = (file) =>
  Object.fromEntries(
    leaves(read(file)).map(([name, t]) => [
      name,
      t.$extensions?.["com.figma.scopes"] ?? [],
    ]),
  );
const spec = {
  Primitives: scopes(files[0]),
  Color: scopes(files[1]),
};

const body = `
// Sets only the variables whose scopes differ, so a second run returns
// changed: []. missing is in the build but not the library (run
// figma-new-variables.js); extra is in the library with no token.
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const changed = [], missing = [], extra = [];
for (const [set, entries] of Object.entries(SCOPES)) {
  const col = cols.find((c) => c.name === set);
  if (!col) throw new Error("Missing collection " + set);
  const inSet = vars.filter((v) => v.variableCollectionId === col.id);
  for (const [name, want] of Object.entries(entries)) {
    const v = inSet.find((x) => x.name === name);
    if (!v) { missing.push(set + "/" + name); continue; }
    const have = [...v.scopes].sort().join(",");
    if (have === [...want].sort().join(",")) continue;
    v.scopes = want;
    changed.push(set + "/" + name + ": " + (have || "(none)") + " -> " + ([...want].sort().join(",") || "(none)"));
  }
  for (const v of inSet) if (!Object.hasOwn(entries, v.name)) extra.push(set + "/" + v.name);
}
return { changed, missing, extra };
`;

process.stdout.write(
  `const SCOPES = ${JSON.stringify(spec)};\n${body.trimStart()}`,
);
