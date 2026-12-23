import { defineConfig, devices } from "@playwright/test";

// Not next to the dev server's 3230: Astro moves up a port when that is busy.
const port = 6009;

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
    // Never test whatever else happens to be running, such as a dev server.
    reuseExistingServer: false,
  },
});
