# Docs site foundations: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkboxes for tracking.

**Goal:** Give every token a reader might use a place on the docs site, with its value, a sample and what
it's for, all generated from the token files.

**Spec:** [docs-site-design.md](docs-site-design.md), delivery item 2 of 4.

**Architecture:** Descriptions live in the token JSON as `$description`. The token build writes one more
file, `dist/docs/tokens.json`, using the same values as `tokens.css`. One Astro component, `TokenTable`,
turns a group of those tokens into a table, and five hand-written pages place the tables.

**Tested on 2026-12-23, on a scratch copy:** with a description on all 325 tokens, `tokens.css` and every
Figma file were byte-identical, so nothing needs importing into Figma again.

## Which tokens go where

| Tier      | Paths                                                         | Tokens | Description | On the site                          |
| --------- | ------------------------------------------------------------- | ------ | ----------- | ------------------------------------ |
| Shared    | `color.semantic.{surface,text,border,focusRing}.*`            | 10     | Required    | Listed                               |
| Scale     | Every token outside `color`                                   | 77     | Required    | Listed                               |
| Component | `color.semantic.{button,card,alert,input,link,image,badge}.*` | 107    | Optional    | Naming pattern explained, not listed |
| Palette   | The rest of `color`, `color.dark-mode.<name>` included        | 28     | Optional    | Listed as "don't use directly"       |
| Dark twin | `color.dark-mode.semantic.*`                                  | 103    | Not read    | Shown as its twin's dark value       |

## Global constraints

- No new dependencies. ESLint, Prettier and `tsc` don't read `.astro` files here, so those stay thin and
  logic goes in `.mjs` files with tests.
- `tokens.css` and `dist/figma/` don't change by a byte.
- Pages are for someone building with the system: no issue numbers or porting notes. Plain prose, with
  British/Canadian spelling.
- Comments are 2 or 3 lines at most and say why.
- Pages work without JavaScript. Only the copy buttons need it.
- Don't edit the `albertcss` repo.

## Review focus

1. A new token is added and never reaches the site, or a new shared colour is mistaken for a component's.
2. A description sounds right but is wrong: it claims a use the token doesn't have.
3. Someone writes `@media (min-width: var(--breakpoint-md))`, which CSS ignores without an error.
4. On a phone, or in a screen reader, a row's value can't be matched to its token.
5. Swatches disappear: white on white, a black shadow on the dark theme, or Windows high contrast.

## Tasks

### Task 1: Descriptions, and a check that requires them

**Files:** create `packages/tokens/scripts/{token-tier.js,validate-tokens.test.js}`; modify
`packages/tokens/scripts/validate-tokens.js`, `packages/tokens/tokens/*.json`, root `package.json`,
`.github/workflows/test.yml`.

**Produces:**

- `tierOf(path: string[]): "shared" | "scale" | "component" | "palette" | "dark"`. Component groups are an
  explicit list, so an unknown `color.semantic` group counts as shared and must be described.
- `validate-tokens.js` takes an optional tokens folder, for tests.
- `yarn test:tokens`: `node --test packages/tokens/scripts/*.test.js`, run in the `ci` job.

- [ ] Write failing tests that run the validator on small fixture folders:
  - `spacing.1` without a description fails with `spacing.1: no $description`. So does one that's only
    spaces, or not a string.
  - `color.semantic.overlay.default`, an unknown group, fails the same way.
  - `color.semantic.button.default.bg`, `color.grey.100` and `color.dark-mode.semantic.text.default` pass
    without one.
- [ ] Run `yarn test:tokens`. Expected: the "fails" cases fail, because the validator accepts them.
- [ ] Implement `tierOf` and the rule. Run `yarn build`. Expected: 87 problems, all `no $description`.
- [ ] Write the 87 descriptions, by the rules below. Run `yarn test:tokens && yarn build`. Expected: pass,
      and checksums of `dist/css` and `dist/figma` match those taken before this task.
- [ ] Commit: `feat: describe tokens and require it`

**Rules for descriptions**

- One sentence or fragment, 100 characters or fewer, saying when to choose this token over its neighbours.
  Don't repeat the value.
- Check each against the CSS that uses it. Don't name the components that use a token: that goes stale.
- Where two tokens share a value, say how to choose (`spacing.base` and `spacing.4`, `border.width.base`
  and `border.width.1`, `font.size.heading.4` and `font.size.base`).

These set the tone:

| Token                             | Description                                                                      |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `color.semantic.text.muted`       | Secondary text, such as help under a field or a placeholder.                     |
| `color.semantic.border.default`   | The edge of a surface, or a divider. Too faint in light to outline a form field. |
| `color.semantic.focusRing.danger` | Focus ring for a control that has an error or does something destructive.        |
| `font.lineHeight.control`         | Single-line controls, such as buttons. Too tight for text that wraps.            |
| `motion.semantic.enter`           | Something appearing or reacting: fast at first, then settling.                   |
| `radius.pill`                     | Fully rounded ends on something wider than it is tall.                           |
| `breakpoint.md`                   | Tablets and up. Write the number in media queries: they can't read variables.    |

### Task 2: Token data for the site

**Files:** create `packages/tokens/{docs-export.js,scripts/docs-export.test.js}`; modify
`packages/tokens/style-dictionary.config.js`.

**Produces:** `dist/docs/tokens.json`, an array in source order of
`{ name, path, tier, type, light, dark?, lightRef?, darkRef?, description? }`.

- `name` is the CSS variable without `--`. `light` and `dark` are the CSS values. `dark` is only there when
  the token has a dark twin.
- `lightRef` and `darkRef` name the token an alias points to (`color-grey-700`), so a page can show it.
- Dark twins are folded into their light token and have no entry, which leaves 222.

- [ ] Write failing tests for `docsTokens(allTokens): DocsToken[]`:
  - `text.muted` gives `light: "#5e5e62"`, `dark: "#c3c3c7"`, `lightRef: "color-grey-700"`,
    `darkRef: "color-grey-200"`.
  - `spacing.4` gives `light: "1rem"` with no `dark`, and `color.dark-mode.primary` keeps its own entry.
  - A focus ring keeps its transparency and has no ref.
- [ ] Implement. Share the light/dark pairing with the `css/themed-variables` format rather than writing it
      twice.
- [ ] Run `yarn test:tokens && yarn build`. Expected: pass, 222 entries, CSS and Figma files unchanged.
- [ ] Commit: `feat: export token data for the docs site`

### Task 3: The token table, and the first page

**Files:** create `packages/docs/src/lib/{tokens.mjs,tokens.test.mjs}`,
`packages/docs/src/components/{TokenTable,TokenSample}.astro`, `packages/docs/src/styles/token-table.css`,
`packages/docs/src/content/docs/foundations/spacing-and-layout.mdx`; modify `astro.config.mjs` and the root
`test:docs` script.

**Produces:**

- `tokensIn(group: string): DocsToken[]`, for a path prefix such as `"color.semantic.text"`. It throws if
  the group is empty, so a renamed token fails the build instead of leaving an empty table.
- `displayValue(value: string): string`, which adds pixels to rems: `1rem (16px)`, `0.0625rem (1px)`.
- `<TokenTable group="spacing" sample="space" caption="Spacing scale" />`. `sample` is `colour`, `space`,
  `radius`, `border`, `shadow`, `text`, `easing`, or left out for no sample column.

**Decisions:**

- A real table with a caption and row headers. Each row's `id` is the token's name, so it can be linked to.
- Under 40rem wide, rows stack. The markup sets table roles explicitly, because Safari drops them when
  `display` changes, and each value keeps a visible label.
- The copy button copies exactly the name shown, `--spacing-4`. It's hidden until its script runs, is named
  "Copy --spacing-4", and announces "Copied" in a live region.
- Samples are decorative and hidden from assistive technology: the value is always there as text.

- [ ] Write failing tests for `tokensIn` (`"spacing"` gives 10, `"font.size"` includes headings,
      `"space"` throws rather than matching `spacing`) and `displayValue`.
- [ ] Implement both, then the components with the `space` sample.
- [ ] Write the page: spacing, breakpoints, containers and the 12-column grid. Breakpoints get a caution and
      a working media query that uses the number. Say that containers are narrower than their matching
      breakpoint on purpose.
- [ ] Add a "Foundations" sidebar group after "Get started".
- [ ] Run `yarn build:site && yarn test:docs`. Expected: pass, with the new page picked up by the axe tests.
- [ ] Look at it in Chrome at 375px and 1200px, light and dark.
- [ ] Commit: `feat: add the token table and spacing page`

### Task 4: The other four pages

**Files:** create `colour.mdx`, `typography.mdx`, `shape-and-depth.mdx` and `motion.mdx` in
`packages/docs/src/content/docs/foundations/`; modify `TokenSample.astro`, `token-table.css`,
`astro.config.mjs`, `index.mdx`, `get-started/theming.mdx`.

- [ ] **Colour:** choose by job, not by colour. Shared colours come first, each with its light and dark
      value and the palette name behind it. Then the component pattern,
      `--color-semantic-<component>-<variant>-<part>`, with three real examples, one of which has no variant
      (`--color-semantic-link-text`). Last, the palette, under a "don't use directly" caution that says why.
- [ ] **Typography:** families, sizes, headings, weights and line heights. Say that Outfit has to be loaded
      by the reader, and what shows if it isn't.
- [ ] **Shape and depth:** border widths, radius, shadows and stacking order. Shadows are black, so say
      plainly that they barely show in dark and that a border should do the work there.
- [ ] **Motion:** enter and exit first, then durations and the raw easings. Easing samples are still curves,
      not animations. Show a `prefers-reduced-motion` example.
- [ ] On the shadow, stacking and layout sections, say these scales are ahead of the components, most of
      which don't need them yet.
- [ ] Swatches have a visible border and keep their colours in Windows high contrast
      (`forced-color-adjust: none`).
- [ ] Shorten "Which colours to use" on the Theming page to a pointer to Colour, and link Foundations from
      the home page.
- [ ] Run `yarn build:site && yarn test:docs`. Expected: pass.
- [ ] Commit: `feat: add the other foundations pages`

### Task 5: Checks that keep the reference complete

**Files:** create `packages/docs/scripts/{check-tokens.mjs,check-tokens.test.mjs}`; modify
`packages/docs/e2e/site.spec.ts`, root `package.json`, `netlify.toml`.

**Produces:** `checkTokens(dist: string, tokens: DocsToken[]): string[]`, run by `yarn test:docs` and by the
Netlify build after `check-site`.

- [ ] Write failing tests on fixture pages:
  - A shared, scale or palette token with no row gives `--spacing-4: not on any foundations page`; two rows
    give `--spacing-4: listed twice`. A component token with no row is fine.
  - A page that mentions `--spacing-9` gives `index.html: "--spacing-9" isn't a token`. Placeholders such
    as `--color-semantic-<component>` and names outside the token groups (`--sl-font`) are ignored.
  - A name split across `<span>`s in a code sample is read whole. A name and value in neighbouring cells
    aren't joined.
- [ ] Implement, then run it on the real build. Expected: no problems. Remove one table and rebuild.
      Expected: it fails, naming that group's tokens. Put it back.
- [ ] Add browser tests, in light and dark:
  - On Colour, the swatch for the current theme has the same computed colour as `var(--<name>)`, for every
    token listed.
  - A copy button puts `--spacing-4` on the clipboard and announces it. With JavaScript off, no copy button
    shows and the name is still there.
  - At 375px, no foundations page scrolls sideways.
- [ ] Commit: `test: check the token reference is complete`

### Task 6: Repo docs, full run and pull request

**Files:** modify `CLAUDE.md`, `CHANGELOG.md`, `docs/DESIGN_PROCESS.md`, `docs/HISTORY.md`,
`.claude/skills/build-component/SKILL.md`.

- [ ] Add the description rule to "Changing a token", and to the skill's token step, along with adding a new
      component's group to the list in `token-tier.js`.
- [ ] Add `yarn test:tokens`, `dist/docs/` and the new checks to `CLAUDE.md`; a changelog line for the
      descriptions; and a dated entry in `HISTORY.md`.
- [ ] Run every check, `yarn test:visual` included. Expected: all pass, no screenshot changes.
- [ ] Commit: `docs: record the foundations reference`
- [ ] Fresh review of the whole branch. List the findings, and fix them after Craig agrees.
- [ ] After Craig agrees, push `feat/docs-foundations` and open the pull request. Check its Netlify preview.
- [ ] After merge: check the five pages on the live address, and tick Foundations on #75.

## Left out

- **Descriptions in Figma.** Its import accepts them, but that means a manual re-import. Better done with the
  Figma Foundations pages (#55).
- **Listing the 107 component colours.** Each component's page shows its own, from the next pull request.
- **Which components use a token.** Useful, but it can be generated later without changing these pages.
