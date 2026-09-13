#!/usr/bin/env node
// Renders a source HTML page in headless Chromium and walks the DOM under one
// or more CSS selectors, recording layout + computed style for each element.
// Output feeds the Figma plugin's "Import component" step (figma-plugin/code.js),
// which turns this into real Auto Layout frames bound to token Variables where
// a computed value matches one.
//
// Two modes:
//
//   Single selector:
//     node scripts/extract-component.mjs --source ../albertcss/dist/index.html \
//       --selector ".button" --name button --out figma-import
//
//   Batch (a whole section's worth of variants/groups in one page load) —
//   see component-configs/buttons.json for an example config shape:
//     node scripts/extract-component.mjs --config component-configs/buttons.json
//
// Both modes capture every theme in --themes (default "light,dark") by
// emulating prefers-color-scheme before each pass — covers both ways this
// codebase does theming: CSS custom properties that flip under a
// prefers-color-scheme media query (buttons), and dual light/dark DOM swatches
// toggled by a `[data-color]` + `.d-none` convention driven by the same media
// query at load (cards) — the visually-hidden filter below (display:none,
// clip-path sr-only trick, etc.) means the inactive swatch or hidden native
// input in a styled radio/checkbox group is simply never walked, under either
// mechanism, with no special-casing needed per component.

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

  // `inline-block` is included alongside plain `inline` because albertcss's
  // own `code { display: inline-block; }` (_base.scss) is exactly this case
  // in practice — a small inline badge inside a sentence, not a standalone
  // layout block. `inline-flex` is deliberately excluded: nothing in this
  // codebase uses it for inline text content, and folding a flex container's
  // own children into a flat string would be a much bigger loss.
  function isInlineDisplay(el) {
    const display = getComputedStyle(el).display;
    return display === "inline" || display === "inline-block";
  }

  // Figma text nodes can't hold per-run rich styling, so an inline `<code>`/
  // `<a>` inside a sentence (e.g. Alert's "...using `alert--sm` modifier")
  // flattens into the surrounding plain text instead of becoming its own
  // sibling frame — see "Known limitations" in figma-plugin/README.md.
  function directText(el) {
    let text = "";
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
      } else if (node.nodeType === Node.ELEMENT_NODE && isInlineDisplay(node)) {
        text += node.textContent;
      }
    });
    text = text.replace(/\s+/g, " ").trim();
    return text || null;
  }

  // Covers every visually-hidden convention this codebase uses: plain
  // display:none/visibility:hidden, zero-opacity, a zero-area box, and the
  // clip-path sr-only trick (`.button-group__input`'s `clip-path: inset(50%)`)
  // used to hide native radio/checkbox inputs behind styled labels.
  //
  // Either dimension being zero (not just both) counts as hidden — an icon
  // wrapper with real height (from flex cross-axis stretch) but zero width
  // is just as invisible as a 0x0 box. This matters in practice for Font
  // Awesome icons specifically: the kit script is domain-restricted and
  // 404s when loaded from a local extraction server, so `<i class="fa-...">`
  // never gets swapped for its sized SVG and stays at its intrinsic
  // (zero) width — see "Known limitations" in figma-plugin/README.md.
  function isVisuallyHidden(el) {
    const cs = getComputedStyle(el);
    if (cs.display === "none") return true;
    if (cs.visibility === "hidden") return true;
    if (parseFloat(cs.opacity) === 0) return true;
    if (cs.clipPath && cs.clipPath !== "none") return true;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return true;
    return false;
  }

  // Rendered gap between the first two children, not the CSS `gap` property —
  // button-group buttons collapse borders via a negative margin instead
  // (_button-group.scss), which column-gap/row-gap alone would miss.
  function measuredGap(visibleChildren, isColumn) {
    if (visibleChildren.length < 2) return 0;
    const a = visibleChildren[0].getBoundingClientRect();
    const b = visibleChildren[1].getBoundingClientRect();
    const value = isColumn ? b.top - a.bottom : b.left - a.right;
    return Math.round(value * 100) / 100;
  }

  function walk(el) {
    const cs = getComputedStyle(el);
    const rect = el.getBoundingClientRect();

    const bgColor = normalizeColor(cs.backgroundColor);
    const textColor = normalizeColor(cs.color);
    // Per side, not just top — a bottom-only border (e.g. a card title's
    // rule under the heading) is invisible if only the top side is checked,
    // same blind spot the per-corner radius capture below already avoids.
    function sideBorder(widthProp, styleProp, colorProp) {
      const width = px(cs[widthProp]);
      if (width <= 0 || cs[styleProp] === "none") return null;
      return { width, color: normalizeColor(cs[colorProp]) };
    }
    const border = {
      top: sideBorder("borderTopWidth", "borderTopStyle", "borderTopColor"),
      right: sideBorder(
        "borderRightWidth",
        "borderRightStyle",
        "borderRightColor",
      ),
      bottom: sideBorder(
        "borderBottomWidth",
        "borderBottomStyle",
        "borderBottomColor",
      ),
      left: sideBorder("borderLeftWidth", "borderLeftStyle", "borderLeftColor"),
    };
    const hasBorder = !!(
      border.top ||
      border.right ||
      border.bottom ||
      border.left
    );

    const visibleChildren = Array.from(el.children).filter(
      (child) => !isVisuallyHidden(child) && !isInlineDisplay(child),
    );
    const isFlex = cs.display.indexOf("flex") !== -1;
    const isColumn = cs.flexDirection === "column";
    const gap = isFlex
      ? measuredGap(visibleChildren, isColumn)
      : px(cs.columnGap);
    const children = visibleChildren.map(walk);

    return {
      tag: el.tagName.toLowerCase(),
      classes: Array.from(el.classList),
      // Captured regardless of whether el also has element children — an
      // icon-plus-label button (`<button><i/> Save</button>`) has both, and
      // only checking the no-children case silently drops the label text.
      text: directText(el),
      width: Math.round(rect.width * 100) / 100,
      height: Math.round(rect.height * 100) / 100,
      style: {
        display: cs.display,
        flexDirection: cs.flexDirection,
        justifyContent: cs.justifyContent,
        alignItems: cs.alignItems,
        gap: gap,
        paddingTop: px(cs.paddingTop),
        paddingRight: px(cs.paddingRight),
        paddingBottom: px(cs.paddingBottom),
        paddingLeft: px(cs.paddingLeft),
        // Per corner, not a single value — button-group buttons round only
        // their outer corners (border-start-start-radius etc. in the SCSS,
        // resolved to physical corners here), so a single number would flatten
        // the first/last button's asymmetric radius to a uniform one.
        borderRadius: {
          topLeft: px(cs.borderTopLeftRadius),
          topRight: px(cs.borderTopRightRadius),
          bottomRight: px(cs.borderBottomRightRadius),
          bottomLeft: px(cs.borderBottomLeftRadius),
        },
        border: hasBorder ? border : null,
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

  return Array.from(document.querySelectorAll(rootSelector))
    .filter((el) => !isVisuallyHidden(el))
    .map((el) => ({
      name: Array.from(el.classList).join(" ") || el.tagName.toLowerCase(),
      node: walk(el),
    }));
}

// Dark mode here isn't a live CSS media query — albertcss's darkMode.js reads
// matchMedia('(prefers-color-scheme: dark)') once at load and bakes the
// result into an html[data-mode] attribute that the CSS actually keys off.
// So emulateMedia has to be set *before* navigation, and the page reloaded
// per theme — changing it after load (or just re-evaluating in place) leaves
// the attribute stuck at whatever it was on first load.
async function extractForTheme(page, sourceUrl, theme, targets) {
  await page.emulateMedia({ colorScheme: theme });
  await page.goto(sourceUrl, { waitUntil: "networkidle" });
  const results = {};
  for (const target of targets) {
    results[target.name] = await page.evaluate(extractTree, target.selector);
  }
  return results;
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const themes = (args.themes || "light,dark").split(",").map((t) => t.trim());

  let source, targets, outPath;

  if (args.config) {
    const configPath = path.resolve(process.cwd(), args.config);
    const config = JSON.parse(await fs.readFile(configPath, "utf-8"));
    source = args.source || config.source;
    targets = config.targets;
    const outDir = args.out || config.out || "figma-import";
    outPath = path.resolve(process.cwd(), outDir, `${config.name}.json`);
  } else {
    if (!args.source || !args.selector) {
      console.error(
        "Usage:\n" +
          "  extract-component.mjs --source <html file or URL> --selector <css> [--name <name>] [--out <dir>] [--themes light,dark]\n" +
          "  extract-component.mjs --config <path to config json> [--out <dir>]",
      );
      process.exit(1);
    }
    source = args.source;
    const name =
      args.name ||
      args.selector.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    targets = [{ name, selector: args.selector }];
    const outDir = args.out || "figma-import";
    outPath = path.resolve(process.cwd(), outDir, `${name}.json`);
  }

  const isRemote = /^https?:/.test(source);
  let server = null;
  let sourceUrl = source;

  if (!isRemote) {
    const absSource = path.resolve(process.cwd(), source);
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

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();

    const byTargetName = {};
    for (const target of targets) {
      byTargetName[target.name] = {
        name: target.name,
        selector: target.selector,
        themes: {},
      };
    }
    for (const theme of themes) {
      const perTarget = await extractForTheme(page, sourceUrl, theme, targets);
      for (const target of targets) {
        byTargetName[target.name].themes[theme] = perTarget[target.name];
      }
    }

    const groups = [];
    for (const target of targets) {
      const group = byTargetName[target.name];
      const total = themes.reduce(
        (sum, theme) => sum + group.themes[theme].length,
        0,
      );
      if (total === 0) {
        console.error(
          `No elements matched selector "${target.selector}" (target "${target.name}")`,
        );
        process.exit(1);
      }
      groups.push(group);
    }

    const output = {
      source,
      extractedAt: new Date().toISOString(),
      groups,
    };

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, JSON.stringify(output, null, 2));
    const totalComponents = groups.reduce(
      (sum, g) => sum + themes.reduce((s, t) => s + g.themes[t].length, 0),
      0,
    );
    console.log(
      `Wrote ${groups.length} group(s), ${totalComponents} component(s) total, to ${path.relative(process.cwd(), outPath)}`,
    );
  } finally {
    await browser.close();
    if (server) server.close();
  }
}

await run();
