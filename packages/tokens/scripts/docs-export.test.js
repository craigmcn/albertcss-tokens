import assert from "node:assert/strict";
import { test } from "node:test";
import { docsTokens } from "../docs-export.js";

// The shape Style Dictionary gives a format: resolved $value, source in original.
const token = (path, $value, source = $value, extra = {}) => ({
  path: path.split("."),
  name: path
    .replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
    .replaceAll(".", "-"),
  $type: "color",
  $value,
  original: { $value: source },
  ...extra,
});

const all = [
  token("color.grey.700", "#5e5e62"),
  token("color.semantic.text.muted", "#5e5e62", "{color.grey.700}", {
    $description: "Secondary text.",
  }),
  token("color.semantic.focusRing.danger", "rgba(182, 2, 2, 0.5)", {
    alpha: 0.5,
  }),
  token("color.semantic.button.primary.hoverText", "#ffffff", "{color.white}"),
  token("color.dark-mode.primary", "#4cb5fa"),
  token("color.dark-mode.semantic.text.muted", "#c3c3c7", "{color.grey.200}"),
  token("color.dark-mode.semantic.focusRing.danger", "rgba(1, 2, 3, 0.5)", {}),
  token("spacing.4", "1rem", { value: 1, unit: "rem" }, { $type: "dimension" }),
];
const find = (name) => docsTokens(all).find((t) => t.name === name);

test("a themed colour has both values and the palette names behind them", () => {
  assert.deepEqual(find("color-semantic-text-muted"), {
    name: "color-semantic-text-muted",
    path: ["color", "semantic", "text", "muted"],
    tier: "shared",
    type: "color",
    light: "#5e5e62",
    dark: "#c3c3c7",
    lightRef: "color-grey-700",
    darkRef: "color-grey-200",
    description: "Secondary text.",
  });
});

test("a literal colour keeps its transparency and has no ref", () => {
  const ring = find("color-semantic-focus-ring-danger");
  assert.equal(ring.light, "rgba(182, 2, 2, 0.5)");
  assert.equal(ring.dark, "rgba(1, 2, 3, 0.5)");
  assert.ok(!("lightRef" in ring) && !("darkRef" in ring));
});

test("a token with no dark twin has only a light value", () => {
  assert.equal(find("spacing-4").light, "1rem");
  assert.ok(!("dark" in find("spacing-4")));
  assert.ok(!("dark" in find("color-semantic-button-primary-hover-text")));
});

test("dark twins are folded in, but dark palette colours stay", () => {
  const names = docsTokens(all).map((t) => t.name);
  assert.ok(!names.includes("color-dark-mode-semantic-text-muted"));
  assert.equal(find("color-dark-mode-primary").tier, "palette");
});

test("a dark value that follows another themed colour names its variable", () => {
  const [bg] = docsTokens([
    token(
      "color.semantic.card.bg",
      "#ffffff",
      "{color.semantic.surface.default}",
    ),
    token(
      "color.dark-mode.semantic.card.bg",
      "#222222",
      "{color.dark-mode.semantic.surface.default}",
    ),
  ]);
  assert.equal(bg.lightRef, "color-semantic-surface-default");
  assert.equal(bg.darkRef, "color-semantic-surface-default");
});
