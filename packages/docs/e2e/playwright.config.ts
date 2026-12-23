import { defineConfig, devices } from "@playwright/test";

const port = 3231;

// Tests the built site, not the dev server: the CSS minifier only runs in a
// build, and that's where theming has broken before.
export default defineConfig({
  testDir: ".",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  outputDir: "test-results",
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    // CI has the Playwright image's Chromium; locally, use installed Chrome.
    channel: process.env.CI ? undefined : "chrome",
    baseURL: `http://localhost:${port}`,
  },
  webServer: {
    command: `node visual/serve.mjs packages/docs/dist ${port}`,
    cwd: "../../..",
    url: `http://localhost:${port}/`,
    reuseExistingServer: !process.env.CI,
  },
});
