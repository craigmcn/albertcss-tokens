# Albert CSS Tokens

Design tokens and component framework for [Albert CSS](https://github.com/craigmcn/albertcss),
defined in code first and synced with Figma Variables — so building from a Figma design never again
means eyeballing a rectangle to guess its border-radius.

## Why this repo exists

Working from Figma designs handed down by a designer has meant manually inspecting individual layers to
reverse-engineer colour, spacing, and type values, then hand-coding them into CSS. This repo flips that:
tokens are defined once, here, in code — then imported into a Figma library as real Figma Variables
(Figma's native DTCG import), so any component built in Figma resolves to the exact same values as the
CSS. See [docs/HISTORY.md](docs/HISTORY.md) for the full origin story and larger goal, and
`docs/DESIGN_PROCESS.md` for how tokens, Figma, and Storybook fit together.

## Structure

A Yarn workspaces monorepo — see `docs/DESIGN_PROCESS.md` ("Package/repo structure") for why tokens and
components are separate packages rather than one flat package or separate repos.

```
packages/
  tokens/              # @albertcss/tokens — DTCG source → dist/css/tokens.css and dist/figma/ (Style Dictionary)
    tokens/*.json
    style-dictionary.config.js
    figma-export.js     # Figma import formats (one file per mode)
    scripts/            # validate-tokens.js, run before every build
  components/          # @albertcss/components — React components, reviewable in Storybook
    src/components/
    .storybook/
  docs/                # @albertcss/docs — the public docs site (Starlight), with Storybook inside
figma-plugin/          # Old plugin sync and HTML import (sandbox only, retiring with #59)
scripts/                # The HTML/CSS extractor the old plugin's import step consumes
docs/                   # Process docs, component contracts, spikes, history
```

## Workflow

1. Edit token values in `packages/tokens/tokens/*.json` (or add new ones).
2. `yarn build` validates the tokens, then runs Style Dictionary, generating
   `packages/tokens/dist/css/tokens.css` and the Figma files in `packages/tokens/dist/figma/`.
3. Import `dist/figma/` into the AlbertCSS Library file (see "Importing variables" in
   `docs/DESIGN_PROCESS.md`) — components in Figma bind to these variables instead of hardcoded
   values.
4. This direction only (code → Figma) is automated. If a value changes in Figma first (a designer
   explores a new spacing scale), port it back into `packages/tokens/tokens/*.json` by hand, then
   re-run the build so `packages/tokens/dist/css/tokens.css` (and, eventually, Albert CSS's own
   `_root.scss`) picks it up.
5. Build components in `packages/components/src/components/`, consuming the compiled token CSS
   custom properties. Each gets a Storybook MDX doc page linking back to its Figma component, and a
   Code Connect template (`*.figma.ts`) once built in Figma — see
   `docs/DESIGN_PROCESS.md` ("Documentation site") and `packages/components/src/components/Button.mdx`
   for the pattern.

## Commands

```bash
yarn install
yarn build            # validate tokens, then build packages/tokens/dist/{css,figma}
yarn storybook        # dev server, http://localhost:6007
yarn build-storybook  # static Storybook build
yarn docs             # docs site, http://localhost:3230
yarn build:site       # docs site and Storybook together, as deployed
yarn test:tokens      # unit tests for the token scripts
yarn test:docs        # links, token reference, accessibility and theming on that build
yarn typecheck
yarn lint
yarn format           # / yarn format:check
```

New to the repo? Start with [docs/ONBOARDING.md](docs/ONBOARDING.md).

### Storybook and the docs site at the same time

They use different ports, so run each in its own terminal. Build the tokens once first, then start
the two servers directly: `yarn storybook` and `yarn docs` each rebuild the tokens before they
start, and two builds at once write to the same `dist/` folder.

```bash
yarn build                                   # once, and again after editing token JSON
yarn workspace @albertcss/components storybook   # terminal 1: http://localhost:6007
yarn workspace @albertcss/docs dev               # terminal 2: http://localhost:3230
```

The docs site's "Storybook" links go to `/storybook/`, which the dev server doesn't serve, so they
404 there. Open Storybook at http://localhost:6007 instead. To click through from the docs to
Storybook as the deployed site does, build both and preview the result:

```bash
yarn build:site
yarn workspace @albertcss/docs preview           # http://localhost:3231, Storybook at /storybook/
```

## Licence

[MIT](LICENSE)
