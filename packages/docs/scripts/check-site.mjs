// Checks the built docs site, so a broken link fails CI rather than going live.
// Usage: node packages/docs/scripts/check-site.mjs (after yarn build:site)
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE_URL = "https://albertcss-docs.craigmcn.com";
const REQUIRED = [
  "index.html",
  "404.html",
  "storybook/index.html",
  "storybook/index.json",
];

// Links and ids from real tags only. Code samples hold escaped markup, and
// comments and scripts can hold anything, so none of them may count.
const TAG = /<[a-z](?:"[^"]*"|'[^']*'|[^'">])*>/gi;
// Every attribute, so a quoted value is read whole: copy buttons keep their
// code, links included, in one.
const ATTRIBUTE = /([^\s"'<>/=]+)=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
const decodeAmp = (value) => value.replace(/&(?:amp|#38|#x26);/gi, "&");
function linksAndIds(html) {
  const links = new Set();
  const ids = new Set();
  const markup = html.replace(
    /<!--[\s\S]*?-->|(<script\b[^>]*>)[\s\S]*?<\/script>/gi,
    "$1",
  );
  for (const [tag] of markup.matchAll(TAG)) {
    for (const [, name, ...values] of tag.matchAll(ATTRIBUTE)) {
      const value = decodeAmp(values.find((v) => v !== undefined));
      if (name === "id") ids.add(value);
      else if (name === "href" || name === "src") links.add(value);
    }
  }
  return { links, ids };
}

export function checkSite(dist) {
  const isFile = (path) =>
    existsSync(join(dist, path)) && statSync(join(dist, path)).isFile();
  const missing = REQUIRED.filter((path) => !isFile(path));
  if (missing.length)
    return missing.map((path) => `${path}: missing from the build`);

  const stories = JSON.parse(
    readFileSync(join(dist, "storybook/index.json"), "utf8"),
  ).entries;
  // Storybook's own pages are an app that builds its links as it runs.
  const pages = new Map(
    readdirSync(dist, { recursive: true })
      .filter(
        (path) => path.endsWith(".html") && !path.startsWith("storybook/"),
      )
      .sort()
      .map((path) => [
        path,
        linksAndIds(readFileSync(join(dist, path), "utf8")),
      ]),
  );

  function fault(page, link) {
    const base = `${SITE_URL}/${page.replace(/[^/]*$/, "")}`;
    const url = URL.parse(link, base);
    if (!url) return "is badly formed";
    if (url.origin !== SITE_URL) return;
    let path, id;
    try {
      path = decodeURIComponent(url.pathname).slice(1);
      // A link to a phrase (#:~:text=) may follow a heading's id.
      id = decodeURIComponent(url.hash.slice(1).split(":~:")[0]);
    } catch {
      return "is badly formed";
    }
    // Starlight's canonical link for the 404 page. Hosts serve it anywhere.
    if (page === "404.html" && path === "404/") return;
    const target = link.startsWith("#")
      ? page
      : [path, join(path, "index.html")].find(isFile);
    if (!target) return "doesn't exist";
    // Storybook opens some other story for an id it doesn't know.
    const story = url.searchParams.get("path")?.split("/").pop();
    if (target === "storybook/index.html" && story && !(story in stories))
      return "isn't in Storybook";
    // Browsers scroll to the top for #top, with or without a matching id.
    if (!id || id.toLowerCase() === "top") return;
    if (pages.has(target) && !pages.get(target).ids.has(id))
      return "has no matching heading";
  }

  const found = new Map();
  for (const [page, { links }] of pages) {
    for (const link of links) {
      const reason = fault(page, link);
      if (!reason) continue;
      const key = `"${link}" ${reason}`;
      found.set(key, [...(found.get(key) ?? []), page]);
    }
  }
  return [...found].map(
    ([key, on]) =>
      `${on[0]}: ${key}${on.length > 1 ? ` (on ${on.length} pages)` : ""}`,
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const problems = checkSite(
    fileURLToPath(new URL("../dist", import.meta.url)),
  );
  for (const problem of problems) console.error(`check-site: ${problem}`);
  if (problems.length) process.exit(1);
  console.log("check-site: built site OK");
}
