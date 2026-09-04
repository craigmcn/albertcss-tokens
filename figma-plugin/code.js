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

figma.showUI(__html__, { width: 340, height: 320 });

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

figma.ui.onmessage = async function (msg) {
  if (msg.type !== "sync") return;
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
};
