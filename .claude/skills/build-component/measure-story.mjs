// Measures a component in a running Storybook, so Figma sizes can be compared
// with numbers rather than by eye. Also reports the computed font, because
// Figma substitutes Inter for system-ui and that explains most small gaps.
//
// node .claude/skills/build-component/measure-story.mjs <story-id> <selector> [port] [--dark]
// e.g. node .claude/skills/build-component/measure-story.mjs components-alert--small .alert
import { chromium } from "playwright";

const args = process.argv.slice(2).filter((a) => a !== "--dark");
const [id, selector, port = "6007"] = args;
if (!id || !selector) {
  console.error(
    "usage: measure-story.mjs <story-id> <selector> [port] [--dark]",
  );
  process.exit(1);
}

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 520, height: 600 },
  colorScheme: process.argv.includes("--dark") ? "dark" : "light",
});
await page.goto(`http://localhost:${port}/iframe.html?id=${id}&viewMode=story`);
await page.waitForSelector(selector);
const rows = await page.$$eval(selector, (els) =>
  els.map((el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return {
      class: el.className,
      width: Math.round(r.width * 10) / 10,
      height: Math.round(r.height * 10) / 10,
      padding: s.padding,
      color: s.color,
      background: s.backgroundColor,
      border: `${s.borderTopWidth} ${s.borderTopColor}`,
      radius: s.borderTopLeftRadius,
      font: `${s.fontSize}/${s.lineHeight} ${s.fontFamily}`,
    };
  }),
);
console.table(rows);
await browser.close();
