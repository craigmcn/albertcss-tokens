import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import tokens from "@albertcss/tokens/dist/docs/tokens.json" with { type: "json" };
import { displayValue, easingCurve, tokensIn } from "./tokens.mjs";

test("finds a group's tokens, nested groups included", () => {
  assert.equal(tokensIn("spacing").length, 10);
  assert.equal(tokensIn("color.semantic.text").length, 3);
  assert.ok(
    tokensIn("font.size").some((t) => t.name === "font-size-heading-1"),
  );
});

test("can keep one tier of a group", () => {
  const palette = tokensIn("color", "palette");
  assert.equal(palette.length, 28);
  assert.ok(palette.every((t) => t.tier === "palette"));
});

test("an unknown group is an error, not an empty table", () => {
  assert.throws(() => tokensIn("space"), /No tokens in "space"/);
  assert.throws(() => tokensIn("spacing", "palette"), /No tokens in "spacing"/);
});

test("rems also show their size in pixels", () => {
  assert.equal(displayValue("1rem"), "1rem (16px)");
  assert.equal(displayValue("0.0625rem"), "0.0625rem (1px)");
  assert.equal(displayValue("1.17rem"), "1.17rem (18.72px)");
  assert.equal(displayValue("540px"), "540px");
  assert.equal(
    displayValue("0 1px 2px 0 rgba(0, 0, 0, 0.05)"),
    "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
  );
  assert.equal(displayValue(12), "12");
});

test("draws the easing keywords, and refuses one it doesn't know", () => {
  assert.equal(easingCurve("ease-out"), "M0 40C0 40 23.2 0 40 0");
  assert.throws(() => easingCurve("bounce"), /No curve for easing "bounce"/);
});

test("the docs data and tokens.css hold the same names and values", () => {
  const css = readFileSync(
    new URL("../../../tokens/dist/css/tokens.css", import.meta.url),
    "utf8",
  );
  const root = css.slice(0, css.indexOf("}"));
  assert.deepEqual(
    tokens.map(({ name, light, dark }) => [
      name,
      dark ? `light-dark(${light}, ${dark})` : `${light}`,
    ]),
    [...root.matchAll(/^ {2}--([\w-]+): (.*);$/gm)].map((m) => m.slice(1)),
  );
});

test("every value that follows another token names a real one", () => {
  const names = new Set(tokens.map(({ name }) => name));
  const gone = tokens
    .flatMap(({ lightRef, darkRef }) => [lightRef, darkRef])
    .filter((ref) => ref && !names.has(ref));
  assert.deepEqual(gone, []);
});
