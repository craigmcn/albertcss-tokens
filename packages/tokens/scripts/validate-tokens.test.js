import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("validate-tokens.js", import.meta.url));

function validate(tree) {
  const dir = mkdtempSync(join(tmpdir(), "tokens-"));
  try {
    writeFileSync(join(dir, "fixture.json"), JSON.stringify(tree));
    const { status, stderr } = spawnSync(process.execPath, [script, dir], {
      encoding: "utf8",
    });
    return { status, stderr };
  } finally {
    rmSync(dir, { recursive: true });
  }
}

const space = (extra) => ({
  spacing: {
    1: { $type: "dimension", $value: { value: 1, unit: "rem" }, ...extra },
  },
});
const grey = {
  $type: "color",
  $value: { colorSpace: "srgb", components: [0, 0, 0] },
};

test("a described scale token passes", () => {
  const { status, stderr } = validate(space({ $description: "Tight gaps." }));
  assert.equal(stderr, "");
  assert.equal(status, 0);
});

for (const [name, extra] of [
  ["missing", {}],
  ["blank", { $description: "  " }],
  ["not text", { $description: 4 }],
]) {
  test(`a scale token's description can't be ${name}`, () => {
    const { status, stderr } = validate(space(extra));
    assert.match(stderr, /spacing\.1: no \$description/);
    assert.equal(status, 1);
  });
}

test("a new semantic colour group needs descriptions", () => {
  const { status, stderr } = validate({
    color: { semantic: { overlay: { default: grey } } },
  });
  assert.match(stderr, /color\.semantic\.overlay\.default: no \$description/);
  assert.match(stderr, /COMPONENT_GROUPS in scripts\/token-tier\.js/);
  assert.equal(status, 1);
});

test("component, palette and dark colours don't need descriptions", () => {
  const { status, stderr } = validate({
    color: {
      grey: { 100: grey },
      semantic: {
        text: { default: { ...grey, $description: "Body text." } },
        button: { default: { bg: grey } },
      },
      "dark-mode": { red: grey, semantic: { text: { default: grey } } },
    },
  });
  assert.equal(stderr, "");
  assert.equal(status, 0);
});
