import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// The story list comes from the built Storybook, so a new story is covered
// without touching this file. Build it first (the yarn scripts do).
const index = JSON.parse(
  readFileSync(
    new URL(
      "../packages/components/storybook-static/index.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as { entries: Record<string, { id: string; type: string }> };

const stories = Object.values(index.entries).filter((e) => e.type === "story");

const themes = ["light", "dark"] as const;

// Playwright never flags a baseline no test uses, so a renamed or deleted
// story would leave its PNGs behind for good.
test("every baseline has a story", () => {
  const expected = new Set(
    stories.flatMap(({ id }) => themes.map((t) => `${id}--${t}.png`)),
  );
  const dir = new URL("__screenshots__/", import.meta.url);
  const orphans = readdirSync(dir).filter((f) => !expected.has(f));
  expect(orphans, "delete these from visual/__screenshots__").toEqual([]);
});

for (const theme of themes) {
  test.describe(theme, () => {
    for (const { id } of stories) {
      test(id, async ({ page }) => {
        // A failed play function only logs (the interactions panel turns off
        // throwPlayFunctionExceptions), and still finishes with no error screen.
        const errors: string[] = [];
        page.on(
          "console",
          (m) => m.type() === "error" && errors.push(m.text()),
        );
        page.on("pageerror", (e) => errors.push(e.message));
        await page.goto(
          `/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`,
        );
        // "finished" comes after the play function, so states it sets (focus,
        // checked) are in the picture, and after the a11y addon's axe run,
        // which can take seconds with every core busy. Errored stories finish too.
        await expect
          .poll(
            () =>
              page.evaluate(() => {
                const renders = (
                  window as unknown as {
                    __STORYBOOK_PREVIEW__?: {
                      storyRenders?: { phase?: string }[];
                    };
                  }
                ).__STORYBOOK_PREVIEW__?.storyRenders;
                return renders?.at(-1)?.phase;
              }),
            { timeout: 20_000 },
          )
          .toBe("finished");
        // A broken story fails here, before it can be saved as a baseline. A
        // failed render also shows Storybook's error screen.
        expect(errors, "errors while rendering the story").toEqual([]);
        await expect(page.locator("body")).not.toHaveClass(
          /sb-show-errordisplay/,
        );
        await page.evaluate(() => document.fonts.ready);
        // The body, not #storybook-root: the layout's padding keeps focus
        // rings and outlines that sit outside a component in the picture.
        await expect(page.locator("body")).toHaveScreenshot(
          `${id}--${theme}.png`,
        );
      });
    }
  });
}
