// Puts the built Storybook inside the docs site, so they deploy as one folder
// and the link check can see both.
import { cpSync, existsSync, rmSync } from "node:fs";

const from = "packages/components/storybook-static";
const to = "packages/docs/dist/storybook";

if (!existsSync(`${from}/index.html`)) {
  console.error(`No Storybook in ${from}: run \`yarn build-storybook\` first.`);
  process.exit(1);
}
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
