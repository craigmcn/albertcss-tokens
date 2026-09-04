#!/usr/bin/env node
// Renders a source HTML page in headless Chromium and walks the DOM under a
// CSS selector, recording layout + computed style for each element it finds.
// Output feeds the Figma plugin's "Import component" step (figma-plugin/code.js),
// which turns this into real Auto Layout frames bound to token Variables where
// a computed value matches one.
//
// Usage:
//   node scripts/extract-component.mjs --source ../albertcss/src/index.html \
//     --selector ".button" --name button --out figma-import

import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs/promises";
import http from "node:http";

const MIME_TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

// Serve the source page over real HTTP (not file://) — albertcss's index.html
// redirects to a trailing-slash URL on load (`pathname.endsWith('/')`), which
// resolves fine against an HTTP root but breaks under file:// navigation, and
// relative CSS/JS/font links need a real server to resolve too.
function serveDirectory(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const reqPath = decodeURIComponent(req.url.split("?")[0]);
      const relPath = reqPath.endsWith("/") ? reqPath + "index.html" : reqPath;
      const filePath = path.join(rootDir, relPath);
      try {
        const body = await fs.readFile(filePath);
        const ext = path.extname(filePath);
        res.writeHead(200, {
          "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
        });
        res.end(body);
      } catch {
        res.writeHead(404);
        res.end();
      }
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const key = argv[i].slice(2);
      const value =
        argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
      args[key] = value;
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));

if (!args.source || !args.selector) {
  console.error(
    "Usage: extract-component.mjs --source <html file or URL> --selector <css> [--name <name>] [--out <dir>]",
  );
  process.exit(1);
}

const outDir = args.out || "figma-import";
const name =
  args.name ||
  args.selector.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const isRemote = /^https?:/.test(args.source);
let server = null;
let sourceUrl = args.source;

if (!isRemote) {
  const absSource = path.resolve(process.cwd(), args.source);
  server = await serveDirectory(path.dirname(absSource));
  const port = server.address().port;
  const basename = path.basename(absSource);
  // Navigate straight to a trailing-slash root when the file is the
  // directory's index — dodges albertcss's own pathname.endsWith('/')
  // redirect script, which otherwise 404s once a query string enters play.
  sourceUrl =
    basename === "index.html"
      ? `http://127.0.0.1:${port}/`
      : `http://127.0.0.1:${port}/${basename}`;
}

// Runs inside the page — no access to Node APIs, so the walk logic and
// colour/dimension normalization all live in this one function.
function extractTree(rootSelector) {
  function normalizeColor(cssColor) {
    const match = /rgba?\(([^)]+)\)/.exec(cssColor);
    if (!match) return null;
    const parts = match[1].split(",").map((s) => parseFloat(s.trim()));
    const [r, g, b, a] = parts;
    if (a === 0) return null;
    return {
      r: Math.round((r / 255) * 1000) / 1000,
      g: Math.round((g / 255) * 1000) / 1000,
      b: Math.round((b / 255) * 1000) / 1000,
      a: a === undefined ? 1 : Math.round(a * 1000) / 1000,
    };
  }

  function px(value) {
    const n = parseFloat(value);
    return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
  }

  function directText(el) {
    let text = "";
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) text += node.textContent;
    });
    text = text.trim();
    return text || null;
  }

  function walk(el) {
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();

    const bgColor = normalizeColor(cs.backgroundColor);
    const textColor = normalizeColor(cs.color);
    const borderColor = normalizeColor(cs.borderTopColor);
    const hasBorder = px(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none";

    const children = Array.from(el.children).map(walk);

    return {
      tag: el.tagName.toLowerCase(),
      classes: Array.from(el.classList),
      text: children.length === 0 ? directText(el) : null,
      width: Math.round(rect.width * 100) / 100,
      height: Math.round(rect.height * 100) / 100,
      style: {
        display: cs.display,
        flexDirection: cs.flexDirection,
        justifyContent: cs.justifyContent,
        alignItems: cs.alignItems,
        gap: px(cs.columnGap),
        paddingTop: px(cs.paddingTop),
        paddingRight: px(cs.paddingRight),
        paddingBottom: px(cs.paddingBottom),
        paddingLeft: px(cs.paddingLeft),
        borderRadius: px(cs.borderTopLeftRadius),
        border: hasBorder
          ? { width: px(cs.borderTopWidth), color: borderColor }
          : null,
        backgroundColor: bgColor,
        color: textColor,
        fontFamily: cs.fontFamily.split(",")[0].replace(/["']/g, "").trim(),
        fontSize: px(cs.fontSize),
        fontWeight: cs.fontWeight,
        lineHeight: cs.lineHeight === "normal" ? null : px(cs.lineHeight),
      },
      children,
    };
  }

  return Array.from(document.querySelectorAll(rootSelector)).map((el) => ({
    name: Array.from(el.classList).join(" ") || el.tagName.toLowerCase(),
    node: walk(el),
  }));
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(sourceUrl);
  const components = await page.evaluate(extractTree, args.selector);

  if (components.length === 0) {
    console.error(`No elements matched selector "${args.selector}"`);
    process.exit(1);
  }

  const output = {
    source: args.source,
    selector: args.selector,
    extractedAt: new Date().toISOString(),
    components,
  };

  const outPath = path.resolve(process.cwd(), outDir, `${name}.json`);
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, JSON.stringify(output, null, 2));
  console.log(
    `Wrote ${components.length} component(s) to ${path.relative(process.cwd(), outPath)}`,
  );
} finally {
  await browser.close();
  if (server) server.close();
}
