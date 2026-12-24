import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { checkTokens } from "./check-tokens.mjs";

const token = (name, tier = "scale") => ({
  name,
  tier,
  path: [name.split("-")[0]],
});
const tokens = [
  token("spacing-4"),
  token("color-semantic-button-bg", "component"),
];
const row = '<tr id="spacing-4"><th><code>--spacing-4</code></th></tr>';

function check(pages) {
  const dist = mkdtempSync(join(tmpdir(), "docs-"));
  try {
    for (const [path, html] of Object.entries({
      "foundations/spacing/index.html": row,
      ...pages,
    })) {
      mkdirSync(dirname(join(dist, path)), { recursive: true });
      writeFileSync(join(dist, path), html);
    }
    return checkTokens(dist, tokens);
  } finally {
    rmSync(dist, { recursive: true });
  }
}

test("a complete reference has no problems", () => {
  assert.deepEqual(check({}), []);
});

test("a token with no row is reported, unless it's a component's", () => {
  assert.deepEqual(check({ "foundations/spacing/index.html": "<p>Hi</p>" }), [
    "--spacing-4: not on any foundations page",
  ]);
});

test("a row somewhere other than Foundations doesn't count", () => {
  assert.deepEqual(
    check({ "foundations/spacing/index.html": "", "index.html": row }),
    ["--spacing-4: not on any foundations page"],
  );
});

test("a token listed on two pages is reported", () => {
  assert.deepEqual(check({ "foundations/other/index.html": row }), [
    "--spacing-4: listed twice",
  ]);
});

test("a mention of a token that doesn't exist is reported", () => {
  assert.deepEqual(check({ "index.html": "<code>--spacing-9</code>" }), [
    'index.html: "--spacing-9" isn\'t a token',
  ]);
});

test("a Foundations page can't mention any unknown variable", () => {
  assert.deepEqual(
    check({ "foundations/other/index.html": "<code>--shadow-md</code>" }),
    [
      'foundations/other/index.html: "--shadow-md" isn\'t a token, and Foundations pages can only mention tokens',
    ],
  );
});

test("a name split by highlighting is read whole", () => {
  assert.deepEqual(
    check({
      "index.html":
        "<pre><span>var(</span><span>--spacing</span><span>-9)</span></pre>",
    }),
    ['index.html: "--spacing-9" isn\'t a token'],
  );
});

test("text in neighbouring cells isn't joined", () => {
  assert.deepEqual(
    check({
      "index.html": "<td><code>--spacing-4</code></td><td>1rem</td>",
    }),
    [],
  );
});

test("placeholders, other variables, comments and scripts are ignored", () => {
  assert.deepEqual(
    check({
      "index.html":
        "<code>--color-semantic-&lt;component&gt;</code><code>--color-dark-mode-</code>" +
        "<code>--sl-font</code><code>.spacing--spacing-9</code>" +
        "<!-- --spacing-9 --><script>'--spacing-9'</script><style>--spacing-9</style>",
    }),
    [],
  );
});

test("Storybook's own files are ignored", () => {
  assert.deepEqual(check({ "storybook/index.html": "--spacing-9" }), []);
});
