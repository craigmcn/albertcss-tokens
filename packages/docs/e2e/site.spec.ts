import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// From the built sitemap, so a new page is covered without editing this file.
const sitemap = readFileSync(
  new URL("../dist/sitemap-0.xml", import.meta.url),
  "utf8",
);
const pages = [
  ...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url).pathname,
  ),
  "/404.html",
];
const themes = ["light", "dark"] as const;
const background = { light: "rgb(255, 255, 255)", dark: "rgb(34, 34, 34)" };
const text = { light: "rgb(34, 34, 34)", dark: "rgb(255, 255, 255)" };

// Starlight's search button shows "Search ⌘K" but is named "Search". Saying
// "Search" still works, and aria-keyshortcuts announces the shortcut.
const allowed = (fault: string) =>
  /^label-content-name-mismatch: <button data-open-modal/.test(fault);

test("the sitemap lists the pages", () => {
  expect(pages).toContain("/get-started/theming/");
});

for (const colorScheme of themes) {
  test.describe(colorScheme, () => {
    test.use({ colorScheme });

    for (const path of pages) {
      for (const width of [375, 1200]) {
        test(`${path} has no axe violations at ${width}px`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height: 800 });
          await page.goto(path);
          // Starlight makes wide code blocks focusable shortly after loading.
          await expect
            .poll(() =>
              page.$$eval(
                "pre",
                (all) =>
                  all.filter(
                    (pre) =>
                      pre.scrollWidth > pre.clientWidth && pre.tabIndex < 0,
                  ).length,
              ),
            )
            .toBe(0);
          const { violations } = await new AxeBuilder({ page }).analyze();
          const found = violations.flatMap(({ id, nodes }) =>
            nodes.map(({ html }) => `${id}: ${html}`),
          );
          expect(found.filter((fault) => !allowed(fault))).toEqual([]);
        });
      }
    }

    test("part of a page can keep its own theme", async ({ page }) => {
      await page.goto("/get-started/theming/");
      for (const theme of themes) {
        const panel = page.locator(`[data-theme-demo="${theme}"]`);
        await expect(panel).toHaveCSS("background-color", background[theme]);
        await expect(panel).toHaveCSS("color", text[theme]);
      }
    });

    test("the site's theme wins over the system setting", async ({ page }) => {
      const chosen = colorScheme === "light" ? "dark" : "light";
      await page.goto("/get-started/theming/");
      await page
        .locator("starlight-theme-select select")
        .first()
        .selectOption(chosen);
      await page.reload();
      const body = page.locator("body");
      await expect(body).toHaveCSS("background-color", background[chosen]);
      await expect(body).toHaveCSS("color", text[chosen]);
    });

    test("a theme on <html> wins over another stylesheet's color-scheme", async ({
      page,
    }) => {
      await page.goto("/");
      // Vite's starter CSS sets this, and may load after tokens.css.
      await page.addStyleTag({ content: ":root { color-scheme: light dark }" });
      for (const theme of themes) {
        await page
          .locator("html")
          .evaluate((html, value) => (html.dataset.theme = value), theme);
        await expect(page.locator("body")).toHaveCSS(
          "background-color",
          background[theme],
        );
      }
    });

    test.describe("without JavaScript", () => {
      test.use({ javaScriptEnabled: false });

      // Starlight falls back to dark here, whatever the system setting.
      test("text and background use the same theme", async ({ page }) => {
        await page.goto("/");
        const body = page.locator("body");
        await expect(body).toHaveCSS("background-color", background.dark);
        await expect(body).toHaveCSS("color", text.dark);
      });
    });
  });
}
