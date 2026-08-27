# Albert CSS Tokens

Design tokens for [Albert CSS](https://github.com/craigmcn/albertcss), defined in code first and synced
with Figma Variables — so building from a Figma design never again means eyeballing a rectangle to guess
its border-radius.

## Why this repo exists

Working from Figma designs handed down by a designer has meant manually inspecting individual layers to
reverse-engineer colour, spacing, and type values, then hand-coding them into CSS. This repo flips that:
tokens are defined once, here, in code — then pushed into a Figma file as real Figma Variables via the
[Tokens Studio](https://tokens.studio/) plugin, so any component built in Figma resolves to the exact same
values as the CSS.

## Structure

```
tokens/              # DTCG-format token source (color, spacing, radius, typography, breakpoint)
style-dictionary.config.js   # Style Dictionary build config → CSS custom properties
dist/                # Generated output (gitignored)
```

## Workflow

1. Edit token values in `tokens/*.json` (or add new ones).
2. `yarn build` runs Style Dictionary, generating `dist/css/tokens.css`.
3. Import the same `tokens/*.json` into Figma via the Tokens Studio plugin to create/update Figma
   Variables — components in Figma bind to these variables instead of hardcoded values.
4. If a value changes in Figma first (a designer explores a new spacing scale), Tokens Studio's GitHub
   sync opens a PR against this repo with the JSON diff — review it like any code change, merge, then
   re-run the build so `dist/css/tokens.css` (and, eventually, Albert CSS's own `_root.scss`) picks it up.

Full context and decisions are in [CLAUDE.md](CLAUDE.md).

## Commands

```bash
yarn install
yarn build   # tokens/*.json → dist/css/tokens.css
```
