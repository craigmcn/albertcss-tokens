import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { checkSite } from "./check-site.mjs";

let dist;
const write = (path, text) => {
  mkdirSync(dirname(join(dist, path)), { recursive: true });
  writeFileSync(join(dist, path), text);
};
// Problems when the home page has this HTML as well as a working page.
const home = (html) => {
  write("index.html", html);
  return checkSite(dist);
};

beforeEach(() => {
  dist = mkdtempSync(join(tmpdir(), "check-site-"));
  write("index.html", "<h1>Home</h1>");
  write("404.html", "<h1>Page not found</h1>");
  write("theming/index.html", '<h2 id="force">Force</h2>');
  write("storybook/index.html", '<script src="./gone.js"></script>');
  write(
    "storybook/index.json",
    JSON.stringify({ entries: { "components-button--docs": {} } }),
  );
});
afterEach(() => rmSync(dist, { recursive: true, force: true }));

test("passes a complete site", () => {
  assert.deepEqual(
    home(
      '<a href="/theming/#force">a</a><a href="#top">b</a><a href="https://example.com/x">c</a><a href="/storybook/">d</a><a href="/storybook/?path=/docs/components-button--docs">e</a>',
    ),
    [],
  );
});

test("reports a link to a missing page", () => {
  assert.deepEqual(home('<a href="/nope/">a</a>'), [
    'index.html: "/nope/" doesn\'t exist',
  ]);
});

test("reports a missing page linked by the site's full address", () => {
  const url = "https://albertcss-docs.craigmcn.com/nope/";
  assert.deepEqual(home(`<a href="${url}">a</a>`), [
    `index.html: "${url}" doesn't exist`,
  ]);
});

test("reports a missing heading, on the same page and another", () => {
  assert.deepEqual(
    home('<a href="#gone">a</a><a href="/theming/#gone">b</a>'),
    [
      'index.html: "#gone" has no matching heading',
      'index.html: "/theming/#gone" has no matching heading',
    ],
  );
});

test("matches headings and links that write & differently", () => {
  write("theming/index.html", '<h2 id="light&amp;dark">Light & dark</h2>');
  assert.deepEqual(
    home(
      '<a href="/theming/#light&#38;dark">a</a><a href="/theming/#light&amp;dark">b</a><a href="/theming/#light&#x26;dark">c</a>',
    ),
    [],
  );
});

test("allows a link to a phrase, which needs no matching id", () => {
  assert.deepEqual(
    home(
      '<a href="/theming/#:~:text=Force">a</a><a href="/theming/#gone:~:text=Force">b</a>',
    ),
    ['index.html: "/theming/#gone:~:text=Force" has no matching heading'],
  );
});

test("reports a Storybook page that doesn't exist", () => {
  const url = "/storybook/?path=/docs/gone--docs";
  assert.deepEqual(home(`<a href="${url}">a</a>`), [
    `index.html: "${url}" isn't in Storybook`,
  ]);
});

test("reports a badly formed link instead of crashing", () => {
  assert.deepEqual(home('<a href="/50%-off">a</a>'), [
    'index.html: "/50%-off" is badly formed',
  ]);
});

test("reports a link every page shares once", () => {
  write("theming/index.html", '<a href="/nope/">a</a>');
  assert.deepEqual(home('<a href="/nope/">a</a>'), [
    'index.html: "/nope/" doesn\'t exist (on 2 pages)',
  ]);
});

test("ignores links in comments, scripts and code samples", () => {
  assert.deepEqual(
    home(
      '<!-- <a href="/a">a</a> --><script>\'<a href="/b">\'</script><code>&lt;a href="/c"></code>',
    ),
    [],
  );
});

test("ignores link text inside another attribute, as copy buttons have", () => {
  assert.deepEqual(
    home('<button data-code="<a href=&quot;/a&quot; src=/b>">Copy</button>'),
    [],
  );
});

test("ignores the 404 page's own address, which hosts serve at any path", () => {
  write(
    "404.html",
    '<link rel="canonical" href="https://albertcss-docs.craigmcn.com/404/">',
  );
  assert.deepEqual(checkSite(dist), []);
});

test("reports a missing 404 page and Storybook", () => {
  rmSync(join(dist, "404.html"));
  rmSync(join(dist, "storybook"), { recursive: true });
  assert.deepEqual(checkSite(dist), [
    "404.html: missing from the build",
    "storybook/index.html: missing from the build",
    "storybook/index.json: missing from the build",
  ]);
});
