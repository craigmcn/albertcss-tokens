# Albert CSS Tokens — Claude Code Guide

Code-first design system for AlbertCSS: DTCG tokens → CSS custom properties and Figma Variables,
React components with Storybook, and a Figma library bound to the same tokens. It is a learning
exercise in running a design system the way an organization would (Figma, Storybook, testing,
accessibility, docs, releases), seeded from `albertcss`'s values. The plan to 1.0 is
`docs/ROADMAP-1.0.md`; why things are the way they are is in `docs/HISTORY.md`.

## Commands

```sh
yarn build             # validate tokens, Style Dictionary → packages/tokens/dist/{css,docs,figma}, check Figma = CSS
yarn storybook         # build tokens, then Storybook on port 6007
yarn build-storybook   # static Storybook build (CI)
yarn docs              # build tokens, then the docs site on port 3230 (no Storybook: its link 404s)
yarn build:site        # docs site with Storybook at /storybook/, in packages/docs/dist (Netlify, CI)
yarn test:tokens       # unit tests for the token scripts (CI)
yarn test:docs         # links, token reference, axe and theming against that build (CI)
yarn format:check      # Prettier (CI); `yarn format` to write
yarn lint              # ESLint on packages/components, packages/docs, tokens scripts and visual/ (CI)
yarn typecheck         # tsc -b (CI), Code Connect templates included; run from the root
yarn test:visual       # screenshot every story, Light and Dark, in the Playwright Docker image
yarn test:visual:update  # the same, rewriting baselines for an intended change; commit the PNGs
```

CI (`.github/workflows/test.yml`, in the Playwright image): format:check → lint → typecheck →
token script tests → validate and build tokens → build-storybook → visual regression (`visual/`, zero changed pixels).
It runs on PRs, weekly on `main` and on dispatch, not on push to `main`: the "Protect main"
ruleset requires the `ci` and `docs` checks, a code-owner review and an up-to-date branch. The `docs` job runs
`build:site` and `test:docs`.
`.github/workflows/publish-code-connect.yml` publishes Code Connect when a merge changes a
template (`FIGMA_ACCESS_TOKEN` secret). No pre-commit hook. The repo is public (#62).

## Structure

- `packages/tokens/`: `tokens/*.json` (DTCG 2025.10 source), `style-dictionary.config.js`,
  `figma-export.js` (Figma import formats and `styles.json`), `docs-export.js` (`dist/docs/tokens.json`
  for the docs site), `scripts/token-tier.js` (which tokens are shared, a component's or palette, and so
  need a `$description`), `scripts/validate-tokens.js` (before
  the build), `scripts/check-figma-export.js` (after it: every Figma colour and style equals the
  CSS), `scripts/figma-styles.js` (prints the `use_figma` script for text and effect styles),
  `scripts/figma-new-variables.js` (prints the one that creates variables new to the library) and
  `scripts/figma-scopes.js` (prints the one that reapplies the scopes an import drops).
- `packages/components/`: React + TS components, each with `.tsx`, `.css`, `.stories.tsx`, `.mdx`
  and, once built in Figma, a Code Connect `.figma.ts` (published with the CLI, see `figma.config.json`).
- `packages/docs/`: the public docs site (Starlight), for people building with the system. Pages are in
  `src/content/docs/`, and `astro.config.mjs` holds the sidebar. The Foundations pages list tokens with
  `TokenTable`, from the token build's data: edit a value or description in the token JSON, not there. Once a component has a page here, its
  usage advice leaves Storybook, which links to it. Design: `docs/planning/docs-site-design.md`.
- `visual/`: the visual regression suite (`stories.spec.ts` screenshots every story in Light and
  Dark from the built Storybook), its baselines in `__screenshots__/`, a static server and the
  Docker runner. A story that logs an error fails too, so play tests run in CI through it.
- `docs/DESIGN_PROCESS.md`: the process (token tiers, changing a token, importing variables, the
  Figma build-path ADR, Dev Mode handoff, governance). `docs/components/*.md`: component contracts.
  `docs/spikes/`: Phase 0 spike results.
- `.claude/skills/build-component/`: the per-component pipeline (contract → tokens → code →
  stories → Figma → Code Connect → docs → board), with the Figma build scripts and a Storybook
  measuring script. Use it for every new or reworked component.
- `figma-plugin/`, `scripts/extract-component.mjs`, `component-configs/`, `figma-import/`: the old
  plugin sync and HTML extractor. They only serve the sandbox file now and retire with #59.

## Pipeline

1. Edit `packages/tokens/tokens/*.json` in a PR. Values use 2025.10 shapes (colour objects,
   `{ value, unit }` dimensions and durations); values with no 2025.10 shape yet (shadows, easing
   keywords, `50%`) are typed `string`.
2. `yarn build` writes `dist/css/tokens.css` (one `light-dark()` variable per semantic colour, with
   a `[data-theme]` override) and `dist/figma/` (`Primitives/Value`, `Color/Light`, `Color/Dark`,
   and `styles.json` for text and effect styles).
3. A person imports `dist/figma/` into the
   [AlbertCSS Library](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library),
   Primitives first and Light before Dark. An agent then reapplies the lost scopes with the
   script `node packages/tokens/scripts/figma-scopes.js` prints, and updates the text and
   effect styles with the one `node packages/tokens/scripts/figma-styles.js` prints.
4. Components are built in the library with `use_figma` (the build-component skill), bound to
   those variables, audited by variable name and checked against Storybook in a screenshot. Code
   Connect templates are published with `npx @figma/code-connect connect publish` by a person
   from the PR branch, then again by CI on merge (`publish-code-connect.yml`).
5. Code → Figma only. A value explored in Figma first is ported back into the token JSON by hand.

## Decision rules

- **Token de-duplication is a standing principle:** if a value can be a token, make it one (or
  document it as equal to one) rather than a fresh literal. Derived values aren't tokens
  (`docs/DESIGN_PROCESS.md`, "Derived values aren't tokens"); em-based CSS values stay literal in
  Figma too.
- **Don't edit or fork the `albertcss` repo.** Merging the two is planned as #80, not ad hoc.
- **Figma:** bind to semantic variables, never raw values; audit bindings by name, not just "is
  bound". The Figma MCP server can't create Code Connect mappings on Professional: write the
  template and run `yarn typecheck`, then a person parses and publishes. Professional allows one active Code
  Connect library (the AlbertCSS Library) and one framework (React).
- **Changelog:** user-facing changes (tokens, CSS output, components, published files) go under
  `[Unreleased]` in `CHANGELOG.md` in the same PR. Tooling, docs and process don't.
- **Checkpoint:** dated write-ups go to `docs/HISTORY.md`. Update this file only when a
  current-state fact changes.

## Tracking

Open work is on the [GitHub Project board](https://github.com/users/craigmcn/projects/19); check it
rather than this file. Phase 0, the Alert pilot, the build-component skill, text and effect styles
(#53), the Button rework (#60), Storybook 11, the Card rework (#61), Heading and Text (#97, the
first component built new), Label (#99), Input (#103), Textarea (#105), Select (#107), Checkbox
and Radio (#109, #110), Badge (#114), Link (#117), Icon (#122) and Image (#124) are done, which
completes Phase 3, batch 1. Switch (#111), Button group (#135), Form field (#136) and List (#137)
are done, which completes batch 2 (#64); Form field's `disabled` (#145) followed. Also done: dark
token twin validation (#134), visual regression in CI (#72), and the repo going public with its
ruleset (#62, which also completed #18).
