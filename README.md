# Albert CSS Tokens

Design tokens and component framework for [Albert CSS](https://github.com/craigmcn/albertcss),
defined in code first and synced with Figma Variables — so building from a Figma design never again
means eyeballing a rectangle to guess its border-radius.

## Why this repo exists

Working from Figma designs handed down by a designer has meant manually inspecting individual layers to
reverse-engineer colour, spacing, and type values, then hand-coding them into CSS. This repo flips that:
tokens are defined once, here, in code — then pushed into a Figma file as real Figma Variables via a
small custom Figma plugin (`figma-plugin/`), so any component built in Figma resolves to the exact same
values as the CSS. See [CLAUDE.md](CLAUDE.md) for the full origin story and larger goal, and
`docs/DESIGN_PROCESS.md` for how tokens, Figma, and Storybook fit together.

## Structure

A Yarn workspaces monorepo — see `docs/DESIGN_PROCESS.md` ("Package/repo structure") for why tokens and
components are separate packages rather than one flat package or separate repos.

```
packages/
  tokens/              # @albertcss/tokens — DTCG token source → dist/css/tokens.css (Style Dictionary)
    tokens/*.json
    style-dictionary.config.js
  components/          # @albertcss/components — React components, reviewable in Storybook
    src/components/
    .storybook/
figma-plugin/          # Local Figma plugin: tokens → Variables, HTML/CSS → Figma frames
scripts/                # Tooling (e.g. the HTML/CSS extractor figma-plugin's import step consumes)
docs/                   # Process docs, component contracts
```

## Workflow

1. Edit token values in `packages/tokens/tokens/*.json` (or add new ones).
2. `yarn build` runs Style Dictionary, generating `packages/tokens/dist/css/tokens.css`.
3. Run the plugin in `figma-plugin/` (see its README) to create/update Figma Variables from the same
   token files — components in Figma bind to these variables instead of hardcoded values.
4. This direction only (code → Figma) is automated. If a value changes in Figma first (a designer
   explores a new spacing scale), port it back into `packages/tokens/tokens/*.json` by hand, then
   re-run the build so `packages/tokens/dist/css/tokens.css` (and, eventually, Albert CSS's own
   `_root.scss`) picks it up.
5. Build components in `packages/components/src/components/`, consuming the compiled token CSS
   custom properties. Each gets a Storybook MDX doc page linking back to its Figma frame — see
   `docs/DESIGN_PROCESS.md` ("Documentation site") and `packages/components/src/components/Button.mdx`
   for the pattern.

## Commands

```bash
yarn install
yarn build            # packages/tokens/tokens/*.json → packages/tokens/dist/css/tokens.css
yarn storybook        # dev server, http://localhost:6007
yarn build-storybook  # static Storybook build
yarn typecheck
yarn lint
yarn format           # / yarn format:check
```
