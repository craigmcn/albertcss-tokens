# Onboarding

A first day in the repo: what to install, how to run it, how a change gets from a branch to `main`,
and where to look when you're stuck. The README says what the repo is; this says how to work in it.

## What you're working on

Albert CSS's design system, built code first. Tokens are defined in DTCG JSON and built into CSS
custom properties and Figma Variables. React components use those tokens and are reviewed in
Storybook. A Figma library is built from the same tokens, and a public docs site (Starlight) explains
how to use it all. Values flow one way only, from code to Figma.

The project is run as an organization would run a design system: contracts before components, a
review gate for design and one for code, visual regression in CI, a changelog. The plan to 1.0 is
[ROADMAP-1.0.md](ROADMAP-1.0.md).

## Set up

You need:

- **Node** at the version in `.node-version` (CI uses the same file).
- **Corepack**, which ships with Node, to provide the Yarn version pinned in `package.json`. Run
  `corepack enable` once.
- **Docker Desktop**, only for the visual regression tests.
- **Figma** access to the
  [AlbertCSS Library](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library), only if
  you'll import variables or build components in Figma.

Then:

```bash
git clone https://github.com/craigmcn/albertcss-tokens.git
cd albertcss-tokens
corepack enable
yarn install
yarn build        # validates the tokens and writes packages/tokens/dist/
```

`yarn build` has to run before anything else works: Storybook and the docs site both import
`packages/tokens/dist/css/tokens.css`, which isn't committed.

## Run it

| What           | Command                                                          | URL                   |
| -------------- | ---------------------------------------------------------------- | --------------------- |
| Storybook      | `yarn storybook`                                                 | http://localhost:6007 |
| Docs site      | `yarn docs`                                                      | http://localhost:3230 |
| Deployed build | `yarn build:site`, then `yarn workspace @albertcss/docs preview` | http://localhost:3231 |

To run Storybook and the docs site together, see "Storybook and the docs site at the same time" in the
[README](../README.md#storybook-and-the-docs-site-at-the-same-time). After editing token JSON, run
`yarn build` again to update `tokens.css`.

## Find your way around

| Path                     | What's there                                                                  |
| ------------------------ | ----------------------------------------------------------------------------- |
| `packages/tokens/`       | Token JSON (`tokens/*.json`), the Style Dictionary build and its checks       |
| `packages/components/`   | React components: `.tsx`, `.css`, `.stories.tsx`, `.mdx` and `.figma.ts` each |
| `packages/docs/`         | The docs site. Pages in `src/content/docs/`, sidebar in `astro.config.mjs`    |
| `visual/`                | Screenshot tests for every story, and their baselines                         |
| `docs/DESIGN_PROCESS.md` | How the process works and why: token tiers, Figma import, governance, CI      |
| `docs/components/*.md`   | Component contracts, agreed before a component is built                       |
| `docs/HISTORY.md`        | Dated write-ups of what was done and why                                      |
| `CHANGELOG.md`           | User-facing changes, under `[Unreleased]` until the first release             |

`figma-plugin/`, `scripts/extract-component.mjs`, `component-configs/` and `figma-import/` are the old
Figma sync. They only serve a sandbox file and will be removed (#59), so don't build on them.

## Make a change

Branch from `main`; nobody pushes to it directly. Name the branch and commits by type:
`feat/…`, `fix/…`, `docs/…`, `chore/…`, with commits like `fix: correct focus ring colour`.

**A token.** Edit `packages/tokens/tokens/*.json` and run `yarn build`. A shared colour, and any
non-colour token, needs a one-line `$description` saying when to choose it, or the build fails. A
new group of tokens needs a `TokenTable` on a Foundations page in the docs site, or `yarn test:docs`
fails. Components bind to semantic tokens, never primitives. "Changing a token" in
[DESIGN_PROCESS.md](DESIGN_PROCESS.md#changing-a-token) has the details, including the Figma import a
person does after the merge.

**A component.** Follow the build-component pipeline in `.claude/skills/build-component/SKILL.md`:
contract → tokens → CSS and React → stories → Figma → Code Connect → docs. Start the contract from
[COMPONENT_CONTRACT_TEMPLATE.md](COMPONENT_CONTRACT_TEMPLATE.md) and get it agreed before writing
code. An existing component, such as `Alert`, shows the pattern for every file.

**A docs page.** Add it under `packages/docs/src/content/docs/` and to the sidebar in
`astro.config.mjs`. Token tables come from the token build, so fix a token's value or description in
the JSON, not on the page.

**The changelog.** A change people using the packages would notice (tokens, CSS output, components,
published files) goes under `[Unreleased]` in `CHANGELOG.md` in the same PR. Tooling, docs and process
changes don't.

## Check it before the PR

CI runs these, and the `ci` and `docs` checks must pass before a merge:

```bash
yarn format:check   # `yarn format` fixes it
yarn lint
yarn typecheck      # from the repo root
yarn test:tokens
yarn build-storybook
yarn test:visual    # needs Docker running
yarn build:site && yarn test:docs
```

**Visual regression** screenshots every story in Light and Dark and fails on any changed pixel. It
runs in the same Playwright Docker image as CI, so the screenshots match; it won't run outside
Linux, which is why it goes through Docker. If a change is meant to look different, run
`yarn test:visual:update`, look at the changed PNGs in `visual/__screenshots__/`, and commit them.
A new story gets its baseline the same way. On a failure, open the report with
`npx playwright show-report visual/playwright-report`.

A story that logs an error fails the visual run too, which is how `play` tests run in CI.

## Get it merged

- A PR needs one review from the code owner and a branch that's up to date with `main`. Click
  "Update branch" if `main` has moved.
- CI runs on PRs, not on pushes to `main`, plus a weekly run on `main`.
- Code Connect republishes from CI when a merge changes a `.figma.ts` template.
- Open work and its status are on the
  [project board](https://github.com/users/craigmcn/projects/19). Components move through
  `Proposed → Tokens ready → Building → Figma ready → Documented`.

## Rules that catch people out

- **Don't edit the `albertcss` repo** from here. Merging the two is planned (#80).
- **Code to Figma only.** A value someone tries in Figma first is copied into the token JSON by hand.
- **Make it a token.** If a value can be a token, use one, or document which token it equals. Values
  derived from others, and em-based values, stay literal.
- **Figma imports are done by a person** in the Figma UI, Primitives first, Light before Dark. Scripts
  in `packages/tokens/scripts/` print the follow-up steps (`figma-scopes.js`, `figma-styles.js`).
- **Code Connect publishing needs a personal Figma token.** Keep it in your shell, never in a file.

## Working with Claude Code

`CLAUDE.md` at the root gives Claude Code the commands and rules above, and the build-component
skill runs the component pipeline. It stops at the steps a person has to do: agreeing the contract,
importing variables, signing off the design and publishing Code Connect.
