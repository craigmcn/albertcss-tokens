// Runs the visual tests in the Playwright image (CI will too, once #62 lands), so baselines
// match CI's pixel for pixel. Extra arguments go to `playwright test`.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { version } = require("@playwright/test/package.json");
const image = `mcr.microsoft.com/playwright:v${version}-noble`;
// The repo root, not the working directory, so it runs from anywhere.
const repo = fileURLToPath(new URL("..", import.meta.url));

const { status } = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "--ipc=host",
    "-v",
    `${repo}:/work`,
    "-w",
    "/work",
    image,
    "npx",
    "playwright",
    "test",
    "--config",
    "visual/playwright.config.ts",
    ...process.argv.slice(2),
  ],
  { stdio: "inherit" },
);
process.exit(status ?? 1);
