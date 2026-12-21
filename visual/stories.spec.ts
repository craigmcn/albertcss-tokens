import { readFileSync } from "node:fs";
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
const DONE = ["finished", "completed", "errored", "aborted"];

for (const theme of ["light", "dark"] as const) {
  test.describe(theme, () => {
    for (const { id } of stories) {
      test(id, async ({ page }) => {
        await page.goto(
          `/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`,
        );
        // Wait for the play function too, so states it sets (focus, checked)
        // are in the picture, then for fonts. The a11y addon's axe run comes
        // last (afterEach) and can take seconds with every core busy.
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
          .toMatch(new RegExp(`^(${DONE.join("|")})$`));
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
