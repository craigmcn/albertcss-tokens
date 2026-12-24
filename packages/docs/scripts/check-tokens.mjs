// Checks the built docs site against the tokens: each one a reader might use is
// listed once on a Foundations page, and no page mentions one that's gone.
// Usage: node packages/docs/scripts/check-tokens.mjs (after yarn build:site)
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// A code sample splits a name across <span>s, so those close up. Any other tag
// becomes a space, or the text of neighbouring cells would run together.
const textOf = (html) =>
  html
    .replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/?span\b[^>]*>/gi, "")
    .replace(/<[^>]*>/g, " ");

export function checkTokens(dist, tokens) {
  const known = new Set(tokens.map(({ name }) => name));
  const groups = new Set(tokens.map(({ path }) => path[0]));
  const rows = new Map();
  const problems = new Set();

  const pages = readdirSync(dist, { recursive: true })
    .filter((path) => path.endsWith(".html") && !path.startsWith("storybook/"))
    .sort();
  for (const page of pages) {
    const html = readFileSync(join(dist, page), "utf8");
    const inFoundations = page.startsWith("foundations/");
    if (inFoundations)
      for (const [, id] of html.matchAll(/<tr\b[^>]*\bid="([^"]+)"/g))
        rows.set(id, (rows.get(id) ?? 0) + 1);
    // A name that stops at a hyphen is a prefix or a <placeholder>. Foundations
    // pages only discuss tokens; others can mention variables of any kind.
    for (const [, name] of textOf(html).matchAll(/(?<![\w-])--([a-z][\w-]*)/g))
      if (
        (inFoundations || groups.has(name.split("-")[0])) &&
        !name.endsWith("-") &&
        !known.has(name)
      )
        problems.add(
          `${page}: "--${name}" isn't a token` +
            (inFoundations
              ? ", and Foundations pages can only mention tokens"
              : ""),
        );
  }

  for (const { name, tier } of tokens) {
    const count = rows.get(name) ?? 0;
    if (count > 1) problems.add(`--${name}: listed twice`);
    if (!count && tier !== "component")
      problems.add(`--${name}: not on any foundations page`);
  }
  return [...problems];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = new URL("../../tokens/dist/docs/tokens.json", import.meta.url);
  const problems = checkTokens(
    fileURLToPath(new URL("../dist", import.meta.url)),
    JSON.parse(readFileSync(file, "utf8")),
  );
  for (const problem of problems) console.error(`check-tokens: ${problem}`);
  if (problems.length) process.exit(1);
  console.log("check-tokens: token reference OK");
}
