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

    test("each colour swatch matches its variable", async ({ page }) => {
      await page.goto("/foundations/colour/");
      const faults = await page.locator("tr[id]").evaluateAll((rows, dark) => {
        const probe = document.body.appendChild(document.createElement("div"));
        return rows.flatMap((row) => {
          const swatches = row.querySelectorAll(".token-sample__fill");
          const swatch = swatches[dark && swatches.length > 1 ? 1 : 0];
          probe.style.backgroundColor = `var(--${row.id})`;
          const shown = swatch && getComputedStyle(swatch).backgroundColor;
          const actual = getComputedStyle(probe).backgroundColor;
          return shown === actual ? [] : [`${row.id}: ${shown} ≠ ${actual}`];
        });
      }, colorScheme === "dark");
      expect(faults).toEqual([]);
      expect(await page.locator("tr[id]").count()).toBeGreaterThan(30);
    });

    // Focus rings are half transparent, so what's behind them changes them.
    test("a swatch sits on its own theme's background", async ({ page }) => {
      await page.goto("/foundations/colour/");
      const row = page.locator("#color-semantic-focus-ring-primary");
      for (const theme of themes)
        await expect(
          row.locator(`.token-sample--colour [data-theme="${theme}"]`),
        ).toHaveCSS("background-color", background[theme]);
    });

    test.describe("without JavaScript", () => {
      test.use({ javaScriptEnabled: false });

      test("tokens are listed without copy buttons", async ({ page }) => {
        await page.goto("/foundations/spacing-and-layout/");
        const row = page.locator("#spacing-4");
        await expect(row).toContainText("--spacing-4");
        await expect(row).toContainText("1rem (16px)");
        await expect(row.locator("button")).toBeHidden();
      });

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

test("a copy button copies the name and says so", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/foundations/spacing-and-layout/");
  await page.getByRole("button", { name: "Copy --spacing-4" }).click();
  await expect(page.getByRole("status")).toHaveText("Copied --spacing-4");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "--spacing-4",
  );
});

test("a copy that fails shows on the button too", async ({ page }) => {
  await page.goto("/foundations/spacing-and-layout/");
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"));
  });
  const button = page.getByRole("button", { name: "Copy --spacing-4" });
  await button.click();
  await expect(page.getByRole("status")).toHaveText(
    "Couldn't copy --spacing-4",
  );
  expect(
    await button.evaluate((el) => getComputedStyle(el, "::after").content),
  ).toBe('" failed"');
});

for (const path of pages) {
  test(`${path} doesn't scroll sideways on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(375);
  });
}

// Safari drops a table's roles when its rows stack, unless they're explicit.
test("a stacked table is still a table", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/foundations/spacing-and-layout/");
  const row = page
    .getByRole("table", { name: "Spacing scale" })
    .getByRole("row", { name: /--spacing-4/ });
  await expect(row).toHaveCSS("display", "block");
  await expect(row.getByRole("rowheader")).toContainText("--spacing-4");
  await expect(row.getByRole("cell").first()).toContainText("1rem (16px)");
});

// Windows high contrast replaces most colours. Swatches must keep theirs, and
// the other samples must take the system's, or they're dark on black.
test("samples still show in high contrast", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", colorScheme: "dark" });
  await page.goto("/foundations/colour/");
  await expect(page.locator("#color-red .token-sample__fill")).toHaveCSS(
    "background-color",
    "rgb(182, 2, 2)",
  );

  const system = await page.evaluate(() => {
    const probe = document.body.appendChild(document.createElement("div"));
    probe.style.color = "CanvasText";
    return getComputedStyle(probe).color;
  });
  await page.goto("/foundations/spacing-and-layout/");
  await expect(page.locator("#spacing-4 .token-sample--space")).toHaveCSS(
    "background-color",
    system,
  );
  await page.goto("/foundations/shape-and-depth/");
  await expect(page.locator("#border-width-4 .token-sample--border")).toHaveCSS(
    "border-top-color",
    system,
  );
  await page.goto("/foundations/motion/");
  await expect(
    page.locator("#motion-semantic-enter .token-sample--easing path"),
  ).toHaveCSS("stroke", system);
});

test("printed pages keep the swatches and drop the buttons", async ({
  page,
}) => {
  await page.goto("/foundations/colour/");
  await page.emulateMedia({ media: "print" });
  const row = page.locator("#color-red");
  await expect(row.locator("button")).toBeHidden();
  // Browsers leave background colours out of print unless told otherwise.
  await expect(row.locator(".token-sample__fill")).toHaveCSS(
    "print-color-adjust",
    "exact",
  );
});
