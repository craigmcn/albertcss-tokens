// Checks tokens/*.json against the DTCG 2025.10 value shapes we use, before
// Style Dictionary runs. Native Figma import rejects a whole file over one bad
// value, with no reason given, so problems are caught here with a path instead.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { needsDescription } from "./token-tier.js";

// The tests pass a folder of their own.
const tokensDir =
  process.argv[2] ?? fileURLToPath(new URL("../tokens", import.meta.url));

// "string" isn't a DTCG type. It covers values with no 2025.10 shape yet
// (shadows until #53, easing keywords, radius.circle's 50%): listed, not failed.
const NON_DTCG_TYPES = new Set(["string"]);
const GROUP_PROPS = new Set([
  "$type",
  "$description",
  "$extensions",
  "$deprecated",
  "$extends",
]);
const TOKEN_PROPS = new Set([
  "$type",
  "$value",
  "$description",
  "$extensions",
  "$deprecated",
]);
const ALIAS = /^\{([^{}]+)\}$/;

const isNum = (n) => typeof n === "number" && Number.isFinite(n);
const unitValue = (units) => (v) =>
  v !== null &&
  typeof v === "object" &&
  isNum(v.value) &&
  units.includes(v.unit) &&
  Object.keys(v).length === 2
    ? null
    : `expected { value: number, unit: ${units.map((u) => `"${u}"`).join(" | ")} }`;

const checkValue = {
  color(v) {
    if (v === null || typeof v !== "object") return "expected a colour object";
    if (v.colorSpace !== "srgb") return 'expected colorSpace "srgb"';
    const c = v.components;
    if (
      !Array.isArray(c) ||
      c.length !== 3 ||
      !c.every((n) => isNum(n) && n >= 0 && n <= 1)
    )
      return "expected components: three numbers from 0 to 1";
    if ("alpha" in v && !(isNum(v.alpha) && v.alpha >= 0 && v.alpha <= 1))
      return "expected alpha from 0 to 1";
    if ("hex" in v) {
      if (!/^#[0-9a-f]{6}$/i.test(v.hex)) return "expected hex as #rrggbb";
      const fromHex = [1, 3, 5].map((i) => parseInt(v.hex.slice(i, i + 2), 16));
      if (fromHex.some((n, i) => Math.round(c[i] * 255) !== n))
        return `hex ${v.hex} doesn't match components`;
    }
    return null;
  },
  dimension: unitValue(["px", "rem"]),
  duration: unitValue(["ms", "s"]),
  number: (v) => (isNum(v) ? null : "expected a number"),
  // 2025.10 also allows keywords ("semi-bold"); numbers only, so CSS and Figma
  // get the same value without a keyword table.
  fontWeight: (v) =>
    isNum(v) && v >= 1 && v <= 1000 ? null : "expected a number from 1 to 1000",
  fontFamily: (v) =>
    typeof v === "string" ||
    (Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === "string"))
      ? null
      : "expected a string or an array of strings",
  string: (v) => (typeof v === "string" ? null : "expected a string"),
};

// Style Dictionary deep-merges files, but a shallow merge here would silently
// drop a group split across files, so a shared top-level key is an error.
const tree = {};
const fileOf = {};
const fileErrors = [];
for (const file of fs
  .readdirSync(tokensDir)
  .filter((f) => f.endsWith(".json"))) {
  const json = JSON.parse(fs.readFileSync(path.join(tokensDir, file), "utf8"));
  for (const key of Object.keys(json)) {
    if (key in tree)
      fileErrors.push(
        `top-level group "${key}" is in both ${fileOf[key]} and ${file}`,
      );
    tree[key] = json[key];
    fileOf[key] = file;
  }
}

const tokens = new Map();
const errors = [...fileErrors];

function collect(node, parts, inheritedType) {
  const where = parts.join(".");
  if ("$value" in node) {
    for (const key of Object.keys(node))
      if (!TOKEN_PROPS.has(key))
        errors.push(`${where}: unknown property ${key}`);
    // The docs site's token reference is built from these.
    if (
      needsDescription(parts) &&
      !(typeof node.$description === "string" && node.$description.trim())
    )
      errors.push(
        `${where}: no $description` +
          // The likelier mistake for a colour is a component nobody listed.
          (parts[0] === "color"
            ? ", or if it's one component's colour, its group isn't in COMPONENT_GROUPS in scripts/token-tier.js"
            : ""),
      );
    tokens.set(where, { ...node, $type: node.$type ?? inheritedType });
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) {
      if (!GROUP_PROPS.has(key))
        errors.push(`${where}: unknown group property ${key}`);
      continue;
    }
    if (/[{}.]/.test(key))
      errors.push(`${where}.${key}: names can't contain { } or .`);
    if (child === null || typeof child !== "object")
      errors.push(`${[...parts, key].join(".")}: expected a token or group`);
    else collect(child, [...parts, key], node.$type ?? inheritedType);
  }
}
collect(tree, [], undefined);

// Follows an alias chain to the token holding the literal value.
function resolve(name, seen = []) {
  if (seen.includes(name))
    throw new Error(`circular alias ${[...seen, name].join(" → ")}`);
  const token = tokens.get(name);
  if (!token) throw new Error(`alias to missing token {${name}}`);
  const ref = typeof token.$value === "string" && ALIAS.exec(token.$value);
  return ref ? resolve(ref[1], [...seen, name]) : { name, token };
}

const nonDtcg = [];
for (const [name, token] of tokens) {
  const { $type, $value } = token;
  if (!$type) {
    errors.push(`${name}: no $type`);
    continue;
  }
  if (!checkValue[$type]) {
    errors.push(`${name}: unsupported $type "${$type}"`);
    continue;
  }
  if (NON_DTCG_TYPES.has($type)) nonDtcg.push(name);
  const ref = typeof $value === "string" && ALIAS.exec($value);
  if (ref) {
    try {
      const target = resolve(ref[1], [name]);
      if (target.token.$type !== $type)
        errors.push(
          `${name}: ${$type} resolves to ${target.name}, a ${target.token.$type}`,
        );
    } catch (e) {
      errors.push(`${name}: ${e.message}`);
    }
    continue;
  }
  const problem = checkValue[$type]($value);
  if (problem)
    errors.push(`${name}: ${problem}, got ${JSON.stringify($value)}`);
}

// tokens.css and Figma's Color modes pair each dark semantic token with its
// light twin; the CSS skips dark tokens, so an orphan would vanish silently.
const DARK = "color.dark-mode.semantic.";
for (const name of tokens.keys()) {
  if (!name.startsWith(DARK)) continue;
  const light = `color.semantic.${name.slice(DARK.length)}`;
  if (!tokens.has(light)) errors.push(`${name}: no light twin ${light}`);
}

if (errors.length) {
  console.error(
    `✖ ${errors.length} token problem(s):\n  ${errors.join("\n  ")}`,
  );
  process.exit(1);
}
console.log(
  `✔︎ ${tokens.size} tokens valid (${nonDtcg.length} typed "string", no DTCG shape yet)`,
);
