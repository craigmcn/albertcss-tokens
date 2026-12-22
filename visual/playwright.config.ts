import { defineConfig, devices } from "@playwright/test";

// Baselines are Linux renders: macOS draws fonts differently, so a local run
// outside the Playwright image would fail every story. yarn test:visual uses it.
if (process.platform !== "linux")
  throw new Error(
    "Visual tests run in Docker: use `yarn test:visual` or `yarn test:visual:update`.",
  );

const port = 6008;

export default defineConfig({
  testDir: ".",
  // No platform suffix: there is one platform, the Playwright image.
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  workers: "100%",
  // Both relative to this file, so they land in visual/ wherever it runs from.
  outputDir: "test-results",
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${port}`,
    viewport: { width: 800, height: 400 },
  },
  expect: {
    // Any changed pixel fails, as the patch-release guarantee needs.
    toHaveScreenshot: {
      maxDiffPixels: 0,
      animations: "disabled",
      caret: "hide",
    },
  },
  webServer: {
    command: `node visual/serve.mjs packages/components/storybook-static ${port}`,
    cwd: "..",
    url: `http://localhost:${port}/index.json`,
    reuseExistingServer: !process.env.CI,
  },
});
