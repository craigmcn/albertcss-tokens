// Style Dictionary formats for Figma's native variable import (ADR in
// docs/DESIGN_PROCESS.md). Each output file is one mode of one collection,
// in the shape Figma's own DTCG export uses.

const PRIMITIVES = "Primitives";
const COLOR = "Color";

// Non-colour groups worth binding in Figma, with the pickers they show in.
// Line height, font family, motion and elevation are left out: Figma reads
// a number variable on line height as px, and the rest have no Figma use yet.
const DIMENSION_SCOPES = {
  spacing: ["GAP"],
  radius: ["CORNER_RADIUS"],
  border: ["STROKE_FLOAT"],
  font: ["FONT_SIZE"],
  breakpoint: ["WIDTH_HEIGHT"],
  container: ["WIDTH_HEIGHT"],
};

// Semantic colours by role, so a text colour isn't offered for a fill.
function colorScopes(path) {
  const leaf = path.at(-1);
  const role = ["default", "danger", "info", "success", "warning"].includes(
    leaf,
  )
    ? path.at(-2)
    : leaf;
  if (/bg$/i.test(role) || role === "surface")
    return ["FRAME_FILL", "SHAPE_FILL"];
  if (/text$/i.test(role)) return ["TEXT_FILL"];
  if (/border$/i.test(role)) return ["STROKE_COLOR"];
  if (role === "focusRing") return ["STROKE_COLOR", "EFFECT_COLOR"];
  throw new Error(`No Figma scope for ${path.join(".")}`);
}

const cssVar = (path) =>
  `var(--${path.map((p) => p.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())).join("-")})`;

const isAlias = (v) => typeof v === "string" && /^\{.+\}$/.test(v);

function setPath(root, path, value) {
  let node = root;
  for (const key of path.slice(0, -1)) node = node[key] ??= {};
  node[path.at(-1)] = value;
}

function toPx(value) {
  if (value.unit === "px") return value;
  return { value: value.value * 16, unit: "px" };
}

function file(tree, mode) {
  return (
    JSON.stringify(
      { ...tree, $extensions: { "com.figma.modeName": mode } },
      null,
      2,
    ) + "\n"
  );
}

function byPath(dictionary) {
  return new Map(dictionary.allTokens.map((t) => [t.path.join("."), t]));
}

const isPalette = (t) => t.path[0] === "color" && !t.path.includes("semantic");

export const figmaPrimitives = ({ dictionary }) => {
  const tree = {};
  for (const t of dictionary.allTokens) {
    const original = t.original.$value;
    // Primitives are written as literals; an alias here would be dropped or
    // written raw, so fail until the export resolves them.
    if (
      isAlias(original) &&
      (isPalette(t) || (t.$type === "dimension" && DIMENSION_SCOPES[t.path[0]]))
    )
      throw new Error(
        `${t.path.join(".")}: primitive aliases aren't exported to Figma`,
      );
    if (isPalette(t)) {
      // Hidden from pickers: designers bind the semantic colours instead.
      setPath(tree, t.path, {
        $type: "color",
        $value: original,
        $extensions: {
          "com.figma.scopes": [],
          "com.figma.codeSyntax": { WEB: cssVar(t.path) },
        },
      });
    } else if (
      t.$type === "dimension" &&
      DIMENSION_SCOPES[t.path[0]] &&
      typeof original === "object"
    ) {
      setPath(tree, t.path, {
        $type: "dimension",
        $value: toPx(original),
        $extensions: {
          "com.figma.scopes": DIMENSION_SCOPES[t.path[0]],
          "com.figma.codeSyntax": { WEB: cssVar(t.path) },
        },
      });
    }
  }
  return file(tree, "Value");
};

// Semantic colours for one mode. Each points straight at the palette token it
// resolves to in that mode, as the CSS does: a token with no dark-mode entry
// keeps its light value, and an alias inside Color would follow the mode instead.
export const figmaColor = ({ dictionary, options }) => {
  const tokens = byPath(dictionary);
  const tree = {};
  // Modes are built from the light tree, so a dark-only token would vanish.
  for (const t of dictionary.allTokens) {
    if (t.path[1] !== "dark-mode" || t.path[2] !== "semantic") continue;
    const light = ["color", ...t.path.slice(2)].join(".");
    if (!tokens.has(light))
      throw new Error(`${t.path.join(".")}: no light token ${light}`);
  }
  for (const t of dictionary.allTokens) {
    if (t.path[0] !== "color" || t.path[1] !== "semantic") continue;
    const rel = t.path.slice(1);
    const source =
      (options.mode === "Dark" &&
        tokens.get(["color", "dark-mode", ...rel].join("."))) ||
      t;

    let target = source;
    while (isAlias(target.original.$value)) {
      const ref = target.original.$value.slice(1, -1);
      target = tokens.get(ref);
      if (!target)
        throw new Error(
          `${source.path.join(".")}: missing alias target ${ref}`,
        );
    }

    const extensions = {
      "com.figma.scopes": colorScopes(rel),
      "com.figma.codeSyntax": { WEB: cssVar(t.path) },
    };
    if (isPalette(target)) {
      extensions["com.figma.aliasData"] = {
        targetVariableName: target.path.join("/"),
        targetVariableSetName: PRIMITIVES,
      };
    }
    setPath(tree, rel, {
      $type: "color",
      $value: target.original.$value,
      $extensions: extensions,
    });
  }
  return file(tree, options.mode);
};

export const figmaFiles = [
  {
    destination: `${PRIMITIVES}/Value.tokens.json`,
    format: "figma/primitives",
  },
  {
    destination: `${COLOR}/Light.tokens.json`,
    format: "figma/color",
    options: { mode: "Light" },
  },
  {
    destination: `${COLOR}/Dark.tokens.json`,
    format: "figma/color",
    options: { mode: "Dark" },
  },
  { destination: "styles.json", format: "figma/styles" },
];

// Text and effect styles: Figma's import has no composite types, so these go
// in one JSON file that scripts/figma-styles.js wraps in a use_figma script.
// Inter stands in for system-ui (roadmap decision 6).
const TEXT_FONT = { family: "Inter", style: "Regular" };

// Parses one CSS box-shadow value into Figma effects; throws on anything else,
// so a new shadow token in a form this doesn't read fails the build.
function parseShadow(css, where) {
  const layers = css.split(/,(?![^(]*\))/).map((l) => l.trim());
  return layers.map((layer) => {
    const m =
      /^(inset\s+)?(-?[\d.]+)(?:px)?\s+(-?[\d.]+)(?:px)?\s+([\d.]+)(?:px)?(?:\s+(-?[\d.]+)(?:px)?)?\s+rgba\((\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\)$/.exec(
        layer,
      );
    if (!m) throw new Error(`${where}: can't read shadow "${layer}"`);
    const [, inset, x, y, blur, spread = "0", r, g, b, a] = m;
    return {
      type: inset ? "INNER_SHADOW" : "DROP_SHADOW",
      offset: { x: Number(x), y: Number(y) },
      radius: Number(blur),
      spread: Number(spread),
      color: {
        r: Number(r) / 255,
        g: Number(g) / 255,
        b: Number(b) / 255,
        a: Number(a),
      },
    };
  });
}

export const figmaStyles = ({ dictionary }) => {
  const tokens = byPath(dictionary);
  // Resolved $value, so an alias still yields a number rather than NaN.
  const lineHeight = tokens.get("font.lineHeight.base").$value;
  if (typeof lineHeight !== "number")
    throw new Error(
      `font.lineHeight.base: expected a number, got ${lineHeight}`,
    );
  const text = dictionary.allTokens
    .filter((t) => t.path[0] === "font" && t.path[1] === "size")
    .map((t) => ({
      name: `Body/${t.path[2]}`,
      font: TEXT_FONT,
      fontSize: {
        variable: t.path.join("/"),
        px: toPx(t.original.$value).value,
      },
      lineHeight: { unit: "PERCENT", value: lineHeight * 100 },
      description: `font-size: ${cssVar(t.path)}; line-height: var(--font-line-height-base). Inter stands in for the system-ui stack.`,
    }))
    .sort((a, b) => a.fontSize.px - b.fontSize.px);
  const effect = dictionary.allTokens
    .filter(
      (t) =>
        t.path[0] === "elevation" &&
        t.path[1] === "shadow" &&
        t.$value !== "none",
    )
    .map((t) => ({
      name: `Elevation/${t.path[2]}`,
      cssVar: cssVar(t.path).slice(4, -1),
      // Layers keep CSS order. Every shadow today is black, so whether Figma
      // stacks the array the same way as CSS doesn't show yet.
      effects: parseShadow(t.$value, t.path.join(".")),
      description: `box-shadow: ${cssVar(t.path)}`,
    }));
  return JSON.stringify({ text, effect }, null, 2) + "\n";
};
