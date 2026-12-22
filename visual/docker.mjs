// Runs the visual tests in the Playwright image (CI will too, #62), so baselines
// match CI's pixel for pixel. Extra arguments go to `playwright test`.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { version } = require("@playwright/test/package.json");
const image = `mcr.microsoft.com/playwright:v${version}-noble`;

const { status } = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "--ipc=host",
    "-v",
    `${process.cwd()}:/work`,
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
