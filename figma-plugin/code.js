// Albert CSS Token Sync — reads DTCG token JSON (tokens/*.json from the
// albertcss-tokens repo) and creates/updates Figma Variables from it.
//
// Three single-mode collections are produced (not modes within one
// collection — Figma restricts multiple modes per collection to paid
// plans, so Light/Dark are kept as separate collections instead):
//   "Color"      — light values.
//   "Color Dark" — color.dark-mode.* value where one exists, otherwise
//                  falls back to the same value as "Color".
//   "Primitives" — everything that isn't a color (spacing, radius, font,
//                  breakpoint), stored as STRING (dimensions, to preserve
//                  rem/px/% units) or FLOAT (plain numbers).

figma.showUI(__html__, { width: 340, height: 480 });

// DTCG alias references (e.g. "{color.primary}") are resolved by Style
// Dictionary at build time, but this plugin reads tokens/*.json directly —
// so references need resolving here too, against the full token tree
// (dot-path lookup, e.g. "color.dark-mode.primary"), before any $value is
// treated as a literal.
function resolveRefPath(refPath, root) {
  var parts = refPath.split(".");
  var node = root;
  for (var i = 0; i < parts.length; i++) {
    if (!node) return undefined;
    node = node[parts[i]];
  }
  return node;
}

function resolveValue(value, root, seen) {
  if (typeof value !== "string") return value;
  var match = /^\{([^}]+)\}$/.exec(value);
  if (!match) return value;
  var refPath = match[1];
  if (seen.indexOf(refPath) !== -1) {
    throw new Error("Circular token reference: {" + refPath + "}");
  }
  var target = resolveRefPath(refPath, root);
  if (!target || typeof target !== "object" || !("$value" in target)) {
    throw new Error("Unresolved token reference: {" + refPath + "}");
  }
  return resolveValue(target.$value, root, seen.concat([refPath]));
}

function resolveTokens(node, root) {
  if (node && typeof node === "object" && "$value" in node) {
    node.$value = resolveValue(node.$value, root, []);
    return;
  }
  if (node && typeof node === "object") {
    for (var key in node) {
      if (Object.prototype.hasOwnProperty.call(node, key)) {
        resolveTokens(node[key], root);
      }
    }
  }
}

function collectLeaves(node, path, out) {
  if (node && typeof node === "object" && "$value" in node) {
    out.push({ path: path, type: node.$type, value: node.$value });
    return out;
  }
  if (node && typeof node === "object") {
    for (var key in node) {
      if (Object.prototype.hasOwnProperty.call(node, key)) {
        collectLeaves(node[key], path.concat([key]), out);
      }
    }
  }
  return out;
}

// Figma's numeric properties (corner radius, auto-layout gap/padding, etc.)
// only accept FLOAT variables, in px, with no unit — convert rem/px dimension
// strings to a plain px number (16px base, matching the CSS default) so those
// variables are actually bindable. Percentage values (e.g. radius.circle's
// "50%") have no static px equivalent, since they scale with element size in
// CSS — those are left as STRING and won't appear as bindable options.
function dimensionToFloat(value) {
  var remMatch = /^(-?[\d.]+)rem$/.exec(value);
  if (remMatch) return parseFloat(remMatch[1]) * 16;
  var pxMatch = /^(-?[\d.]+)px$/.exec(value);
  if (pxMatch) return parseFloat(pxMatch[1]);
  if (value === "0") return 0;
  return null;
}

function hexToRgba(hex) {
  var clean = hex.replace("#", "");
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map(function (c) {
        return c + c;
      })
      .join("");
  }
  var r = parseInt(clean.substring(0, 2), 16) / 255;
  var g = parseInt(clean.substring(2, 4), 16) / 255;
  var b = parseInt(clean.substring(4, 6), 16) / 255;
  var a = clean.length >= 8 ? parseInt(clean.substring(6, 8), 16) / 255 : 1;
  return { r: r, g: g, b: b, a: a };
}

async function findCollection(name) {
  var collections = await figma.variables.getLocalVariableCollectionsAsync();
  for (var i = 0; i < collections.length; i++) {
    if (collections[i].name === name) return collections[i];
  }
  return null;
}

async function buildVariableMap(collection) {
  var variables = await Promise.all(
    collection.variableIds.map(function (id) {
      return figma.variables.getVariableByIdAsync(id);
    }),
  );
  var map = {};
  variables.forEach(function (v) {
    if (v) map[v.name] = v;
  });
  return map;
}

async function syncCollection(name, entries) {
  var collection = await findCollection(name);
  if (!collection) {
    collection = figma.variables.createVariableCollection(name);
  }
  var modeId = collection.modes[0].modeId;
  var existing = await buildVariableMap(collection);

  var count = 0;
  entries.forEach(function (entry) {
    var variable = existing[entry.name];
    // A variable's type is fixed at creation — if a token's resolved type
    // changed since the last sync (e.g. STRING -> FLOAT), the old variable
    // has to be recreated rather than reused.
    if (variable && variable.resolvedType !== entry.resolvedType) {
      variable.remove();
      variable = null;
    }
    if (!variable) {
      variable = figma.variables.createVariable(
        entry.name,
        collection,
        entry.resolvedType,
      );
      existing[entry.name] = variable;
    }
    variable.setValueForMode(modeId, entry.value);
    count++;
  });
  return count;
}

async function syncColors(colorTokens) {
  var darkOverrides = {};
  if (colorTokens["dark-mode"]) {
    var darkLeaves = collectLeaves(colorTokens["dark-mode"], [], []);
    darkLeaves.forEach(function (leaf) {
      darkOverrides[leaf.path.join("/")] = leaf.value;
    });
  }

  var lightSource = {};
  for (var key in colorTokens) {
    if (key !== "dark-mode") lightSource[key] = colorTokens[key];
  }
  var leaves = collectLeaves(lightSource, [], []);

  var lightEntries = leaves.map(function (leaf) {
    return {
      name: leaf.path.join("/"),
      resolvedType: "COLOR",
      value: hexToRgba(leaf.value),
    };
  });
  var darkEntries = leaves.map(function (leaf) {
    var name = leaf.path.join("/");
    return {
      name: name,
      resolvedType: "COLOR",
      value: hexToRgba(darkOverrides[name] || leaf.value),
    };
  });

  await syncCollection("Color", lightEntries);
  await syncCollection("Color Dark", darkEntries);
  return leaves.length;
}

async function syncPrimitives(tokens) {
  var topKeys = Object.keys(tokens).filter(function (k) {
    return k !== "color";
  });

  var entries = [];
  topKeys.forEach(function (topKey) {
    var leaves = collectLeaves(tokens[topKey], [], []);
    leaves.forEach(function (leaf) {
      var resolvedType, value;
      if (leaf.type === "number") {
        resolvedType = "FLOAT";
        value = leaf.value;
      } else if (leaf.type === "fontFamily") {
        // DTCG fontFamily values are an ordered array of family names —
        // join like a CSS font-family list (quoting multi-word names) rather
        // than falling through to dimensionToFloat/String(), which would
        // collapse it to a comma-joined array stringification with no spaces.
        resolvedType = "STRING";
        value = leaf.value
          .map(function (name) {
            return name.indexOf(" ") !== -1 ? "'" + name + "'" : name;
          })
          .join(", ");
      } else {
        var asFloat = dimensionToFloat(leaf.value);
        if (asFloat !== null) {
          resolvedType = "FLOAT";
          value = asFloat;
        } else {
          resolvedType = "STRING";
          value = String(leaf.value);
        }
      }
      entries.push({
        name: [topKey].concat(leaf.path).join("/"),
        resolvedType: resolvedType,
        value: value,
      });
    });
  });

  return syncCollection("Primitives", entries);
}

// ---------------------------------------------------------------------------
// Component import — turns the JSON produced by scripts/extract-component.mjs
// (a walked DOM subtree of tag/style/children per node) into real Figma Auto
// Layout frames, binding fills/corner-radius/padding/font-size to the token
// Variables already synced above wherever a computed value matches one, so
// imported components stay tied to the token pipeline instead of becoming
// flat, disconnected shapes.

function colorsClose(a, b, eps) {
  var aAlpha = a.a === undefined ? 1 : a.a;
  var bAlpha = b.a === undefined ? 1 : b.a;
  return (
    Math.abs(a.r - b.r) < eps &&
    Math.abs(a.g - b.g) < eps &&
    Math.abs(a.b - b.b) < eps &&
    Math.abs(aAlpha - bAlpha) < eps
  );
}

// A component walked under the dark theme should bind to the "Color Dark"
// collection rather than "Color" — same shape, different source of truth —
// so light- and dark-themed imports of the same component stay visually
// correct if the underlying token values ever change.
async function loadColorLookup(collectionName) {
  var collection = await findCollection(collectionName);
  var vars = collection ? await buildVariableMap(collection) : {};
  var modeId = collection ? collection.modes[0].modeId : null;
  return { colorVars: vars, colorModeId: modeId };
}

async function loadPrimitivesLookup() {
  var collection = await findCollection("Primitives");
  var vars = collection ? await buildVariableMap(collection) : {};
  var modeId = collection ? collection.modes[0].modeId : null;
  return { primitiveVars: vars, primitivesModeId: modeId };
}

async function buildLookups() {
  // Independent collections — fetch in parallel rather than one after
  // another, since each is its own round trip through Figma's plugin API.
  var results = await Promise.all([
    loadColorLookup("Color"),
    loadColorLookup("Color Dark"),
    loadPrimitivesLookup(),
  ]);

  return {
    light: results[0],
    dark: results[1],
    primitiveVars: results[2].primitiveVars,
    primitivesModeId: results[2].primitivesModeId,
  };
}

// propertyHint: the exact leaf token name(s) this CSS property should prefer
// on a tie (e.g. ["text"] when matching a text fill, ["border"] for a
// stroke) — see call sites below.
function findColorVariable(rgba, lookups, theme, propertyHint) {
  var colorLookup = lookups[theme] || lookups.light;
  if (!rgba || !colorLookup.colorModeId) return null;

  // Multiple variables can resolve to the identical color — either a
  // semantic token that's a plain alias to a primitive (e.g.
  // semantic/button/primary/text -> primary; DESIGN_PROCESS.md requires
  // components bind to the semantic/component tier, never a primitive
  // directly), or two semantic tokens on the *same* component variant that
  // legitimately share a value (e.g. primary's text and border are both
  // var(--primary) in albertcss's source). Depth alone resolves the first
  // case; the second needs to know which CSS property is being bound, since
  // value proximity can't distinguish "text" from "border" when they match.
  var best = null;
  var bestDepth = -1;
  var bestHintMatch = false;
  for (var name in colorLookup.colorVars) {
    if (!Object.prototype.hasOwnProperty.call(colorLookup.colorVars, name))
      continue;
    var variable = colorLookup.colorVars[name];
    var value = variable.valuesByMode[colorLookup.colorModeId];
    if (!value || !colorsClose(value, rgba, 0.015)) continue;

    var segments = name.split("/");
    var depth = segments.length;
    var leaf = segments[segments.length - 1];
    var hintMatch = !!propertyHint && propertyHint.indexOf(leaf) !== -1;

    var better =
      depth > bestDepth || (depth === bestDepth && hintMatch && !bestHintMatch);
    if (better) {
      best = variable;
      bestDepth = depth;
      bestHintMatch = hintMatch;
    }
  }
  return best;
}

// Nearest match within a namespace (e.g. "spacing", "radius") rather than an
// exact one — extracted px values are computed-style roundtrips (rem -> px)
// and can be off by sub-pixel float error from the token's own rem->px math.
function findFloatVariable(value, prefix, lookups) {
  if (value === null || value === undefined || !lookups.primitivesModeId) {
    return null;
  }
  var best = null;
  var bestDiff = 0.5;
  for (var name in lookups.primitiveVars) {
    if (!Object.prototype.hasOwnProperty.call(lookups.primitiveVars, name)) {
      continue;
    }
    if (name.indexOf(prefix + "/") !== 0) continue;
    var variable = lookups.primitiveVars[name];
    if (variable.resolvedType !== "FLOAT") continue;
    var candidate = variable.valuesByMode[lookups.primitivesModeId];
    var diff = Math.abs(candidate - value);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = variable;
    }
  }
  return best;
}

function solidPaint(rgba, boundVariable) {
  var paint = {
    type: "SOLID",
    color: { r: rgba.r, g: rgba.g, b: rgba.b },
    opacity: rgba.a === undefined ? 1 : rgba.a,
  };
  if (boundVariable) {
    paint = figma.variables.setBoundVariableForPaint(
      paint,
      "color",
      boundVariable,
    );
  }
  return paint;
}

function setScalar(node, field, value, variable) {
  node[field] = value;
  if (variable) {
    try {
      node.setBoundVariable(field, variable);
    } catch (err) {
      // Some fields (e.g. cornerRadius on a node with per-corner radii) can
      // reject binding even when the value matched — fall back to the literal.
    }
  }
}

function hasAnyBorder(border) {
  return !!(
    border &&
    (border.top || border.right || border.bottom || border.left)
  );
}

function bordersEqual(a, b) {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return a.width === b.width && a.color === b.color;
}

var BORDER_WEIGHT_FIELDS = {
  top: "strokeTopWeight",
  right: "strokeRightWeight",
  bottom: "strokeBottomWeight",
  left: "strokeLeftWeight",
};

// A card title's rule under the heading (bottom-only) is a real case, not a
// hypothetical — Figma strokes share one paint across all sides, so per-side
// color can't be represented; per-side *weight* can, via strokeTopWeight etc.
// Only fall back to the simpler uniform strokeWeight when all four sides
// genuinely match, same reasoning as setCornerRadii below.
function setBorders(frame, border, lookups, theme) {
  if (!hasAnyBorder(border)) return;

  var colorSource = border.top || border.right || border.bottom || border.left;
  var strokeVar = findColorVariable(colorSource.color, lookups, theme, [
    "border",
  ]);
  frame.strokes = [solidPaint(colorSource.color, strokeVar)];
  frame.strokeAlign = "INSIDE";

  var allEqual =
    bordersEqual(border.top, border.right) &&
    bordersEqual(border.right, border.bottom) &&
    bordersEqual(border.bottom, border.left);

  if (allEqual) {
    var strokeWeightVar = findFloatVariable(
      colorSource.width,
      "border/width",
      lookups,
    );
    setScalar(frame, "strokeWeight", colorSource.width, strokeWeightVar);
    return;
  }

  for (var side in BORDER_WEIGHT_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(BORDER_WEIGHT_FIELDS, side))
      continue;
    var width = border[side] ? border[side].width : 0;
    var variable = findFloatVariable(width, "border/width", lookups);
    setScalar(frame, BORDER_WEIGHT_FIELDS[side], width, variable);
  }
}

// A button-group's outer buttons round only their outer corners (see
// extract-component.mjs's borderRadius comment) — a single cornerRadius
// would flatten that back to uniform. Only fall back to the simpler uniform
// field when all four corners genuinely match, so plain components keep a
// clean single-value binding in Figma's properties panel.
function setCornerRadii(frame, radii, lookups) {
  var allEqual =
    radii.topLeft === radii.topRight &&
    radii.topRight === radii.bottomRight &&
    radii.bottomRight === radii.bottomLeft;

  if (allEqual) {
    var uniformVar = findFloatVariable(radii.topLeft, "radius", lookups);
    setScalar(frame, "cornerRadius", radii.topLeft || 0, uniformVar);
    return;
  }

  setScalar(
    frame,
    "topLeftRadius",
    radii.topLeft || 0,
    findFloatVariable(radii.topLeft, "radius", lookups),
  );
  setScalar(
    frame,
    "topRightRadius",
    radii.topRight || 0,
    findFloatVariable(radii.topRight, "radius", lookups),
  );
  setScalar(
    frame,
    "bottomRightRadius",
    radii.bottomRight || 0,
    findFloatVariable(radii.bottomRight, "radius", lookups),
  );
  setScalar(
    frame,
    "bottomLeftRadius",
    radii.bottomLeft || 0,
    findFloatVariable(radii.bottomLeft, "radius", lookups),
  );
}

var JUSTIFY_MAP = {
  "flex-start": "MIN",
  center: "CENTER",
  "flex-end": "MAX",
  "space-between": "SPACE_BETWEEN",
};

var ALIGN_MAP = {
  "flex-start": "MIN",
  center: "CENTER",
  "flex-end": "MAX",
  baseline: "BASELINE",
};

var PADDING_FIELDS = [
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
];

function fontStyleForWeight(weight) {
  var w = parseInt(weight, 10) || 400;
  if (w >= 700) return "Bold";
  if (w >= 600) return "Semi Bold";
  if (w >= 500) return "Medium";
  return "Regular";
}

async function loadFont(weight) {
  var style = fontStyleForWeight(weight);
  var fontName = { family: "Inter", style: style };
  try {
    await figma.loadFontAsync(fontName);
  } catch (err) {
    fontName = { family: "Inter", style: "Regular" };
    await figma.loadFontAsync(fontName);
  }
  return fontName;
}

async function buildTextNode(compNode, lookups, theme) {
  var fontName = await loadFont(compNode.style.fontWeight);
  var text = figma.createText();
  text.fontName = fontName;

  var fontSizeVar = findFloatVariable(compNode.style.fontSize, "font", lookups);
  setScalar(text, "fontSize", compNode.style.fontSize || 16, fontSizeVar);

  text.characters = compNode.text || "";
  if (compNode.style.color) {
    var colorVar = findColorVariable(compNode.style.color, lookups, theme, [
      "text",
    ]);
    text.fills = [solidPaint(compNode.style.color, colorVar)];
  }
  return text;
}

// Only the root of a captured tree needs an independent width anchor — a
// nested block-level child fills whatever width its containing block ends
// up being in real CSS flow, it doesn't carry its own snapshot width (see
// the STRETCH handling in the child-building loop below). A small buffer is
// added on top of the captured width: Figma substitutes Inter for
// system-ui text (a known limitation — see figma-plugin/README.md), and
// Inter typically renders a little wider per character, so text that fit
// exactly in the original browser capture can overflow at the exact same
// pixel width here.
var ROOT_WIDTH_BUFFER = 24;

async function buildFrameNode(compNode, lookups, theme, isRoot) {
  var frame = figma.createFrame();
  frame.name = compNode.classes.join(" ") || compNode.tag;

  var isFlex = compNode.style.display.indexOf("flex") !== -1;
  frame.layoutMode = isFlex
    ? compNode.style.flexDirection === "column"
      ? "VERTICAL"
      : "HORIZONTAL"
    : "VERTICAL"; // best-effort fallback for block-level containers (no grid support)
  frame.primaryAxisSizingMode = "AUTO";
  if (isFlex) {
    frame.counterAxisSizingMode = "AUTO";
  } else if (isRoot) {
    // A block-level element fills its parent's width in normal CSS flow —
    // AUTO (hug content) would collapse it to its content's width instead.
    // The root has nothing above it in the captured tree to fill, so it
    // needs an actual width anchor: the width captured at render time,
    // plus a buffer (see ROOT_WIDTH_BUFFER above).
    frame.counterAxisSizingMode = "FIXED";
    frame.resize(
      (compNode.width || frame.width) + ROOT_WIDTH_BUFFER,
      compNode.height || frame.height,
    );
  } else {
    // Non-root block children stretch to fill the root's width instead of
    // each carrying their own independent captured width — set by the
    // parent in the child-building loop below (frame.layoutAlign there),
    // same as real nested block elements filling their containing block.
    frame.counterAxisSizingMode = "AUTO";
  }
  frame.primaryAxisAlignItems =
    JUSTIFY_MAP[compNode.style.justifyContent] || "MIN";
  frame.counterAxisAlignItems = ALIGN_MAP[compNode.style.alignItems] || "MIN";

  var gapVar = findFloatVariable(compNode.style.gap, "spacing", lookups);
  setScalar(frame, "itemSpacing", compNode.style.gap || 0, gapVar);

  PADDING_FIELDS.forEach(function (field) {
    var value = compNode.style[field];
    var variable = findFloatVariable(value, "spacing", lookups);
    setScalar(frame, field, value || 0, variable);
  });

  setCornerRadii(frame, compNode.style.borderRadius, lookups);

  if (compNode.style.backgroundColor) {
    var bgVar = findColorVariable(
      compNode.style.backgroundColor,
      lookups,
      theme,
      ["bg"],
    );
    frame.fills = [solidPaint(compNode.style.backgroundColor, bgVar)];
  } else {
    frame.fills = [];
  }

  setBorders(frame, compNode.style.border, lookups, theme);

  for (var i = 0; i < compNode.children.length; i++) {
    var child = await buildNode(compNode.children[i], lookups, theme);
    frame.appendChild(child);
    // Block-level (non-flex) parent: fill its width rather than hugging
    // content — see the isRoot branch above for why nested children don't
    // carry their own captured width. A stretched text node also needs
    // textAutoResize switched from the default single-line grow to HEIGHT
    // (fixed width, wraps to multiple lines) or it would just overflow the
    // fixed width its frame ancestor established, clipped by Figma's
    // default content-clipping on frames.
    if (!isFlex) {
      child.layoutAlign = "STRETCH";
      if (child.type === "TEXT") child.textAutoResize = "HEIGHT";
    }
  }
  // Direct text is appended on top of any element children, not instead of
  // them — an icon-plus-label button (`<button><i/> Save</button>`) needs a
  // text node alongside its icon child, and a plain text button needs one
  // with no children at all.
  if (compNode.text) {
    var textNode = await buildTextNode(compNode, lookups, theme);
    if (!isFlex) {
      textNode.layoutAlign = "STRETCH";
      textNode.textAutoResize = "HEIGHT";
    }
    frame.appendChild(textNode);
  }

  return frame;
}

async function buildNode(compNode, lookups, theme) {
  if (
    compNode.children.length === 0 &&
    compNode.text &&
    !compNode.style.backgroundColor &&
    !compNode.style.border
  ) {
    return buildTextNode(compNode, lookups, theme);
  }
  return buildFrameNode(compNode, lookups, theme);
}

function newAutoLayoutFrame(name, layoutMode) {
  var frame = figma.createFrame();
  frame.name = name;
  frame.layoutMode = layoutMode;
  if (layoutMode === "HORIZONTAL") frame.layoutWrap = "WRAP";
  frame.itemSpacing = 24;
  frame.counterAxisSpacing = 24;
  frame.primaryAxisSizingMode = "AUTO";
  frame.counterAxisSizingMode = "AUTO";
  frame.paddingTop =
    frame.paddingRight =
    frame.paddingBottom =
    frame.paddingLeft =
      24;
  frame.fills = [];
  return frame;
}

// data shape (from scripts/extract-component.mjs):
// { source, extractedAt, groups: [ { name, selector, themes: { light: [...], dark: [...] } } ] }
async function importComponents(data) {
  var lookups = await buildLookups();

  var root = newAutoLayoutFrame(
    "Import: " + (data.source || "components"),
    "VERTICAL",
  );

  var componentCount = 0;
  for (var g = 0; g < data.groups.length; g++) {
    var group = data.groups[g];
    var groupFrame = newAutoLayoutFrame(group.name, "VERTICAL");

    for (var theme in group.themes) {
      if (!Object.prototype.hasOwnProperty.call(group.themes, theme)) continue;
      var entries = group.themes[theme];
      var themeRow = newAutoLayoutFrame(theme, "HORIZONTAL");
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        var node = await buildFrameNode(entry.node, lookups, theme, true);
        node.name = entry.name;
        themeRow.appendChild(node);
        componentCount++;
      }
      groupFrame.appendChild(themeRow);
    }

    root.appendChild(groupFrame);
  }

  figma.currentPage.appendChild(root);
  figma.viewport.scrollAndZoomIntoView([root]);

  return componentCount;
}

figma.ui.onmessage = async function (msg) {
  if (msg.type === "sync") {
    try {
      var tokens = msg.tokens;
      resolveTokens(tokens, tokens);
      var colorCount = tokens.color ? await syncColors(tokens.color) : 0;
      var primitiveCount = await syncPrimitives(tokens);
      figma.ui.postMessage({
        type: "sync-complete",
        colorCount: colorCount,
        primitiveCount: primitiveCount,
      });
    } catch (err) {
      figma.ui.postMessage({ type: "sync-error", message: err.message });
    }
    return;
  }

  if (msg.type === "import-component") {
    try {
      var count = await importComponents(msg.data);
      figma.ui.postMessage({ type: "import-complete", count: count });
    } catch (err) {
      figma.ui.postMessage({ type: "import-error", message: err.message });
    }
    return;
  }
};
