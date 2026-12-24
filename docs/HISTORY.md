# History

Dated narrative of what was built and why, moved out of `CLAUDE.md` on 2026-12-04 so it is no longer
loaded into every Claude session. Read on demand, and before reopening a settled decision: the
reasoning is recorded here. New checkpoint write-ups are appended at the end; `CLAUDE.md` holds
current state only.

## 2026-08-26 to 2026-08-27: origin and goal

Spun out of a conversation in the `albertcss` repo (2026-08-26) about a recurring pain point from _other_
projects (not albertcss itself): past design work elsewhere started from Figma files managed by a
designer, requiring manual inspection of every layer (text, rectangle, etc.) to reverse-engineer
colour/border/font values before hand-coding CSS. Albert CSS already centralizes its own values in
`_variables.scss`/`_root.scss`, which made it the natural seed/reference for a project meant to fix that
pattern generally — not because albertcss itself had the reverse-engineering problem.

**The larger goal (stated explicitly 2026-08-27):** build a well-organized design-system project with
best practices across Figma, code, Storybook, and any other tooling that best practice calls for — using
albertcss's values as the starting seed and rough parity target for
[albertcss.craigmcn.com](https://albertcss.craigmcn.com/)'s component surface, but not limited to
copying it. Craig's own framing: this is explicitly a _learning exercise_ in how to build something like
Albert CSS on an organization-wide basis, so that other developers and designers can access a
de-facto-standard system through the tools they'd actually expect (Figma, Storybook, and whatever else
turns out to matter — testing, accessibility tooling, documentation, versioning/release process), not
just a CSS file someone hands them. That reframes the Storybook/demonstrable-component layer from a
nice-to-have into one of the core deliverables, alongside the Figma variable sync — and means
tooling/process choices in this repo should be made with an eye to "would this generalize to an
org-wide design system," not just "does this work for one repo."

Deliberately a **separate repo from `albertcss`**, not a branch or subfolder of it — this is a distinct
mission (token pipeline + Figma sync + demonstrable design system) and the user did not want to risk
working inside the `albertcss` codebase while figuring this out. This rules out both editing and
forking `albertcss` directly — the parity component framework being built here is new work in this
repo, informed by `albertcss`'s values and patterns, not a copy of its code.

**Code-first.** The user's working preference is to define the system in code first (comfortable with
SCSS/CSS custom properties already), even though their past working experience has been Figma-first,
designer-managed. Considered and rejected: starting from a hand-authored Figma file with no code
linkage (perpetuates the original problem — someone still has to eyeball values).

### Rejected: Tokens Studio for Figma

Originally planned (see git history / early README) to use the Tokens Studio plugin, which supports a
full GitHub round-trip (push Figma edits back as a PR against the token JSON). Rejected once it became
clear that GitHub sync and multi-file storage are gated behind Tokens Studio's paid Pro tier
(~$250/yr) — not worth it for a personal project. A custom plugin in `figma-plugin/` covered the
code → Figma direction for free using Figma's own Plugin API, as three single-mode collections
(`Color`, `Color Dark`, `Primitives`), since the free plan had no multi-mode collections. If a value
is explored in Figma first, it has to be ported back into the token JSON by hand — no PR-based
round-trip. Revisit Tokens Studio only if the round-trip direction becomes a real pain point worth
paying for.

### Deferred: bridging into `albertcss`'s real SCSS

Considered (2026-08-27) wiring `_variables.scss`/`_root.scss` in the actual `albertcss` repo to
consume generated tokens instead of duplicating values, and backed off — that would mean editing (or
forking) a live production CSS framework other work depends on, which reopens exactly the risk this
repo was split out to avoid. No fork of `albertcss` either. Revisit only once this repo's own
pipeline is further proven out, as a deliberate, separate, later piece of work. (Since 2026-12-04 the
1.0 roadmap covers this as #80: rename this repo to `albertcss` and archive the old one.)

## 2026-09-04: process doc, project board, end state

- `docs/DESIGN_PROCESS.md` drafted (token tiers, Atomic Design mapping, component contract template,
  status taxonomy), before the semantic token tier or Storybook existed.
- Outstanding work moved to GitHub Issues on the
  [project board](https://github.com/users/craigmcn/projects/19), the same pattern as Craig's other
  repos.
- **Eventual end state (stated explicitly):** the split from `albertcss` is a working scaffold, not
  the permanent shape. At some point this repo and `albertcss` need to sync, merge, or otherwise
  combine so that Albert CSS itself ends up managed through this project's tooling (Figma +
  Storybook + token pipeline), rather than the two staying permanently parallel. Until then, token
  de-duplication is a standing principle (now in `CLAUDE.md`).

## Key decisions, 2026-08 to 2026-09

- DTCG token format (`$type`/`$value`) chosen over a flatter custom JSON shape because it's what Style
  Dictionary v4 (and Tokens Studio, had it been used) consume natively — avoids writing a translation
  layer, and keeps the door open to Tokens Studio later without reshaping the source files.
- Token values are direct ports of `albertcss`'s `_variables.scss` (not `_root.scss`'s
  semantic/light-dark pairs) — the repo started at the primitive-token layer; semantic tokens came
  later once the primitive sync was proven out.
- Node 24.14.1 (matches `albertcss`'s `.node-version`), Yarn 4.14.1 via Corepack — consistent with
  the rest of Craig's repos even though this repo's toolchain (Style Dictionary, no Gulp/Vite) is
  otherwise new.
- Yarn workspaces monorepo (`packages/tokens`, `packages/components`), decided 2026-09-05 (issue
  #10) — not a flat single package, not separate repos. Lets tokens and components version
  independently later without cross-repo coordination overhead. See `docs/DESIGN_PROCESS.md`
  ("Package/repo structure").
- React/TS/Storybook is the built component layer, not a React-only mandate, decided 2026-09-06
  (issue #11) — the CSS underneath each component has no React coupling and is already usable from
  any framework, same as albertcss itself; no web-components compile target until an actual
  non-React consumer exists. See `docs/DESIGN_PROCESS.md` ("Component framework scope").
- CI added 2026-09-11 (issue #18): `.github/workflows/test.yml` + `.github/CODEOWNERS`. The usual
  branch-ruleset half of the pattern is **not** applied — the repo is private, and branch protection
  is gated behind GitHub Pro for private repos. See `docs/DESIGN_PROCESS.md` ("CI: workflow added,
  branch ruleset blocked on the private-repo Pro gate").

## 2026-12-04: road to 1.0, Phase 0 and the Alert pilot

- `docs/ROADMAP-1.0.md` written: the plan from albertcss `0.18` to AlbertCSS `1.0.0`, with all seven
  PO decisions made (including the pinned major/minor/exact CDN scheme). Delivery order: Alert as the
  pilot, then the Button and Card reworks, then the remaining atoms and molecules.
- Figma Professional (one Full seat) bought, which retired the free-plan workarounds (split
  Light/Dark collections, no MCP writes).
- **Phase 0 spikes** (`docs/spikes/`): A, `use_figma` builds Alert as a bound component set; B,
  `generate_figma_design` captures are good references but bind colours by value (27% correct); C,
  Code Connect works on Professional through the CLI (only MCP-created mappings are blocked); D,
  Figma's native DTCG import works once values use 2025.10 shapes. The ADR ("ADR: Figma build path
  for 1.0" in `docs/DESIGN_PROCESS.md`, #49) records the result.
- **#50:** Style Dictionary 4 → 5; colours, dimensions and durations as 2025.10 objects;
  `validate-tokens.js` before every build. CSS output unchanged apart from `0` → `0px` and `150ms` →
  `0.15s`; the plugin's Figma focus-ring variables went from alpha 0.502 to 0.5.
- **#52:** `dist/figma/` export, imported into the AlbertCSS Library as `Primitives` plus `Color`
  with Light/Dark modes. Each semantic colour aliases the palette colour it resolves to in that mode,
  never another semantic colour, because an alias inside a moded collection follows the mode while
  the CSS keeps a token's light value when it has no dark entry. Cross-collection aliases import by
  name (`com.figma.aliasData`); the import drops empty scope lists and `STROKE_COLOR`, so those are
  reapplied afterwards.
- **Alert pilot (#41):** close button centred on the first text line; component set built in the
  library (node `7:21`, 80/80 bindings checked by name); Code Connect published after switching the
  plan's one active library to the AlbertCSS Library; story renamed `Components/Alert`. Lessons for
  the build-component skill are on #56. PR #85.
- **Open questions then:** whether re-importing variables keeps component bindings and the
  reapplied scopes; Code Connect publishing from CI needs a repository secret.

## 2026-12-04: build-component skill (#56)

- `.claude/skills/build-component/` encodes the 1.0 pipeline for one component as ten steps, each
  with a done-when check and a board stage, and marks the hand-offs that need a person: agreeing
  the contract, importing variables, signing off the design, publishing Code Connect, merging.
- `figma-build.md` keeps the Alert build scripts that worked (read, build one variant and clone,
  rewire, audit by name, Light/Dark review frame), with the #56 lessons next to the code they
  apply to. `measure-story.mjs` measures a story in Light or Dark with Playwright, so the Figma
  build is compared with numbers rather than by eye.
- Not pressure-tested with subagents. The Button and Card reworks (#60, #61) start from working
  prototypes, so they test the Figma, Code Connect and docs steps, and the skill has a rework
  section for steps 1–4. The first full run is the first new component (Phase 3, batch 1).
  Whatever a run gets wrong goes back into the skill in that run's PR.

## 2026-12-04: text and effect styles (#53)

- `yarn build` also writes `dist/figma/styles.json`, and `scripts/figma-styles.js` wraps it in a
  `use_figma` script that creates or updates styles by name. Run on the AlbertCSS Library: three
  text styles (`Body/sm`, `Body/base`, `Body/lg`, font size bound to `font/size/*`, 150% line
  height) and six elevation effect styles.
- Shadows stay CSS strings in the tokens and are parsed at build time, rather than moving to the
  DTCG `shadow` type now: that would change the CSS output, for no gain in Figma, since a shadow's
  parts aren't tokens to bind to.
- No heading text styles: albertcss uses the browser's heading sizes, so there are no tokens for
  them yet. They come with the Heading/Text atom. Alert's message keeps its own values, since its
  160% line height matches no style.

## 2026-12-05: Button rework (#60)

The first component through the build-component skill as a rework.

- **Code:** the story title is now `Components/Button`. Focus styles use `:focus-visible`, the
  person's call and the first deliberate behaviour change from albertcss. A disabled button no
  longer takes the hover fill, which was a prototype bug. Tokens needed no change.
- **Tests:** `play` tests for click, disabled and keyboard focus. An axe sweep of every story in
  both schemes found dark-mode contrast failures on six variants, but the cause was Storybook's
  white canvas behind transparent outline buttons, not the tokens. `index.css` now gives the canvas
  the surface and text colours.
- **Figma:** [Button component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=19-243),
  7 variants × 3 sizes × 4 states (84 in all, the person's choice over a smaller set), each built
  by one function instead of cloned. 1204/1204 bindings checked by name. The focus ring didn't
  render until the variants clipped content (noted in `figma-build.md`). Inter's Auto line height
  makes base and lg 1px taller than Storybook.
- **Code Connect:** `Button.figma.ts` maps `State=disabled` to `disabled`; hover and focus have no
  prop. Publishing failed with a 403 at first, because the token from the Alert publish had been
  revoked as advised. The token now lives in the macOS Keychain, and #89 tracks publishing from CI.
- **For next time:** in a rework, steps 1–4 found real problems (a bug, missing tests, a canvas
  issue), so "check, don't assume" held.
- **Board order settled: code first.** `DESIGN_PROCESS.md`'s governance and taxonomy now match the
  skill (`Proposed → Tokens ready → Building → Figma ready → Documented`). Both builds so far
  measured Figma against Storybook, and the repo syncs code → Figma only. The design review sits
  after the Figma build and before merge; `In Storybook` is retired.

## 2026-12-05: Storybook 11 and Card rework (#61)

- **Storybook 11.0.2** (#93, separate PR): `typescript` became a required peer of
  `@storybook/react-vite` for server-side docgen, so the components workspace declares it. Nothing
  else in the migration guide applied.
- **Code:** the story title is now `Components/Card`, with a `HeadingTitle` story for the
  `.card__title > *` rule. The axe sweep's one failure was a porting bug: the dark-mode default
  title background aliased `silver` in both modes, but albertcss's `_root.scss` swaps `--silver` to
  `$grey-900`. White on silver was 1.18:1; on `grey.900` it's 11.9:1. Other components that use
  `--silver` in albertcss (tables, tabs, modal) will need the same pair; make it a shared semantic
  token when the second one arrives.
- **First variable re-import:** the person re-imported `Color/Dark` into the existing collection.
  It updated values in place: collection and variable IDs were unchanged, so every component
  binding held. The 16 `focusRing` variables lost `STROKE_COLOR` again and were reapplied; the
  other scopes survived. A before/after scope count caught it.
- **Figma:** [Card component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=33-166),
  7 variants × `Title` (`text`, `heading`, `none`), 21 in all, built by one function. 462/462
  bindings checked by name. `strokesIncludedInLayout` makes the borders take space as in CSS.
  Heights are within 2px of Storybook (Inter and Outfit stand in for the system and heading fonts).
- **Code Connect:** `Card.figma.ts` writes `title="…"`, `title={<h2>…</h2>}` or no title from the
  `Title` axis.
- **Design change at review:** the person asked for a semibold plain-text title, which albertcss
  doesn't have, so it stands apart from the body. It's scoped with `:not(:has(> *))`, so an
  element in the title (a heading) keeps its own weight.
- **For next time:** a text property and a variant axis can share a name in Figma (`Title`), which
  makes the template ambiguous; name text properties `<Thing> text`.

## 2026-12-07: Heading and Text (#97)

The first component built new through the build-component skill, from Phase 3, batch 1 (split from
#63). Contract: `docs/components/text.md`.

- **Scope, the person's calls:** two components (`Heading`, `Text`), heading sizes as rem tokens
  (the browser's em defaults that albertcss relies on, now bindable), default and muted tones only,
  and font-weight tokens, with Card's literal 600 moved onto one. `.subheading` waits for a later
  pass. Added at review: `text-wrap: pretty` on Text and a 1.25 heading line height, neither in
  albertcss.
- **`:where()` for base rules:** margins and level sizes weigh like element styles, so Card's title
  (`lg`, no margin) and body spacing win over a Heading or Text inside them without ordering tricks.
  Prop modifiers keep normal specificity.
- **Line heights:** Storybook's `index.css` never set albertcss's body line height (1.5), so stories
  showed `normal` and Card's and Button's Figma text had been built at Auto to match. The canvas
  now sets 1.5. Card grew to match a real albertcss page; Button would have grown from 36px to 42px,
  so at the person's request it sets its own 1.2 (`font.lineHeight.control`, for the form controls
  too). Card's Figma text is now 150% and Button's labels 120%; both match Storybook.
- **Fonts:** Storybook never loaded Outfit either, so macOS drew Futura Medium for every heading
  font, and the lede's weight 200 couldn't show (the person spotted it; DevTools couldn't change
  it). Storybook now self-hosts `@fontsource-variable/outfit`, declared as `Outfit`. Earlier
  Storybook measurements of the heading font (Card's heading title) were Futura; heights held
  because line heights are fixed. `packages/css` (#68) must decide how the published CSS supplies
  Outfit; albertcss uses Google Fonts.
- **Variable import can't create:** importing into the existing collections updated every variable
  but failed on each new one (11 in Primitives, 1 in Color), with no reason given.
  `scripts/figma-new-variables.js` now prints a `use_figma` script that creates what's missing from
  `dist/figma`; a re-import then gave 0 errors. `DESIGN_PROCESS.md` has it as step 0. The new
  intra-Primitives alias (`heading/4` → `size/base`) works.
- **Figma:** [Heading](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=50-83)
  (6 levels, `Heading/N` text styles) and
  [Text](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=50-177)
  (20 variants), each on its own page. 133/133 bindings checked by name, including font weights,
  bound on text nodes and styles with `setBoundVariable("fontWeight", …)`.
- **Code Connect:** `base`, `normal` and `default` stand for inherited values and write no prop; a
  lede writes only `variant="lede"`.
- **Code review:** the one important finding was that no story put Heading or Text inside a
  container, the case `:where()` exists for. The new `InCard` and `InAlert` stories showed a Text in
  a small Alert sitting 2px off its close button (Text's 1.4 line height against the button's
  maths for `normal`), so Alert's content now inherits the alert's line height. `:where()` also
  loses to bare element rules, so `packages/css` (#68) must not ship `h1`–`h6` or `p` rules that
  fight Heading and Text, or must wrap them in `:where()` too.
- **For next time:** a new component's steps 1–4 found a canvas gap (line height) and a missing font
  that a rework hadn't, because a typography component makes them visible. Check what the canvas
  loads, not just what the CSS declares (`CSS.getPlatformFontsForNode` shows the real font).

## 2026-12-08: Label (#99)

The second new component from Phase 3, batch 1 (#63). Contract: `docs/components/label.md`.

- **Scope, the person's calls:** `.label` rather than albertcss's `.form__label` (each component
  here has its own block name; the classes map one to one for the merge, #80), `as="legend"` for
  checkbox and radio groups, and no required or optional marker (the control's `required` attribute
  covers assistive tech; a visible marker can come with Form field, which knows the control).
- **No new tokens:** every value was already one (`spacing.1`/`.2`, `font.size.*`), so step 5 was
  skipped and the `Body/*` text styles fitted the Figma build exactly.
- **Size inherits when left out,** as albertcss's label does and as Text's `size` works; `base`
  sets 1rem. The base rule is in `:where()`, like Heading's and Text's.
- **Stories use a plain `<input>`** until the Input atom exists, so every label names a real
  control; a `play` test checks that clicking the label focuses it.
- **Docs pages in dark mode:** Storybook's light docs theme painted each Canvas block white while
  stories inherited the body's dark-mode text colour, so white text vanished on every docs page
  (the person spotted it). `index.css` now gives `.sbdocs .docs-story` the canvas surface.
- **Figma:** [Label](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=67-81),
  3 variants built with one `make(size)` function, so nothing to rewire. 21/21 bindings checked by
  name; heights match Storybook. `resize()` on a text layer turns auto height off (now in
  `figma-build.md`).
- **Code Connect:** `base` writes no prop; `htmlFor="field-id"` is a placeholder, since a copied
  snippet without it leaves the control unnamed.
- **Found on the Alert page while reviewing:** nine of the Alert set's main components show their
  black placeholder paint instead of the bound white (#100; instances are fine), and the close × sits
  low in Figma's sm alert, the Inter side of #86.

## 2026-12-08: Alert fixes (#86, #100)

- **#86, the sm close offset:** `.alert--sm .alert__text` now sets `line-height: 1.125` instead of
  `normal`. 1.125 is system-ui's normal on macOS, so nothing moves there, and the close button's
  calc (already written with 1.125) now holds in other fonts too. It departs from albertcss's
  `normal`; a literal rather than `font.lineHeight.control` (1.2), which would have moved the
  macOS rendering and means something else.
- **The Figma side of #86:** the sm Message layer uses 112.5% instead of `AUTO` (Inter's ~1.21).
  The × was then measured, not calculated: its glyph's ink (a flattened copy's bounds) against the
  first line's centre. In Inter the × sits about 2px low in its line box, the same as the CSS's
  −0.09em correction. The × now has a 20px line height and a literal top padding (4.6 base,
  0.8 sm), centred to 0.02px in both sizes.
- **#100, the black backgrounds:** the build bound every paint to a black placeholder, and nine of
  Alert's main components (plus `default/sm`'s border and text) kept drawing it under a correct
  binding; instances were fine. Rebound on paints of the resolved colour. A scan of every component
  set (Button, Card, Heading, Text, Label) found no others. `figma-build.md` now has the check, after
  the binding audit.

## 2026-12-09: Input (#103)

- **Three new tokens, the person's call at the contract:** `semantic.border.default` (grey 400) is
  2.77:1 on white, under the 3:1 WCAG 1.4.11 asks for an input's outline, so Input has its own
  `input.border` with albertcss's values (grey 600, 4.79:1; grey 300 on #222, 7.28:1). Also
  `input.errorBorder` and a shared `focusRing.primary` (albertcss's `--focusShadow`). Button's
  primary focus ring holds the same value; re-pointing it is a follow-up.
- **`figma-export.js` maps scopes by leaf name,** so `focusRing.primary` failed the build until
  `primary` joined the leaf list.
- **Line height 1.5, explicit,** so the base input is 2.5em + 2px (42px) in any font: the height
  albertcss's `select.form__control` hack aims for, which Select can reuse.
- **Departures from albertcss:** `:focus` stays (not `:focus-visible`, since a text field shows
  focus however it got it), disabled is 50% opacity like Button, the placeholder is `text.muted`,
  and there's no outer margin (Form field's job).
- **Figma:** [Input](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=90-135),
  30 variants from one `make(size, state, placeholder)` function. `Placeholder` became a variant
  axis, not the boolean the contract planned: a boolean only hides a layer and can't change the
  text colour. Paints were bound on their resolved light colour from the start, so the #100 check
  came back empty. 504/504 checks by name; heights 37, 42 and 52px match Storybook. The import
  dropped `STROKE_COLOR` from all 17 focus-ring variables again; reapplied.

## 2026-12-10: Select (#107)

- **Reuses Input again:** `input select` classes and `Input.css`, no new tokens. `Select.css`
  turns the native look off (Safari ignores a select's border and background otherwise), draws a
  ▾ caret with two `linear-gradient`s in `currentColor` (an SVG data URI can't read a token) and sets the height, since some browsers ignore
  `line-height` on a select. 37, 42 and 52px, equal to Input.
- **Review fixes:** forced-colours mode drops gradient backgrounds, which left no caret, so the
  native look comes back there (`appearance: auto`). The caret and padding use the inline end,
  so right-to-left text gets them on the left. `multiple` ignores `placeholder`.
- **`placeholder` prop:** a disabled, empty first option. A browser skips a disabled option when it
  picks the default, so an uncontrolled Select starts on `""` explicitly. The text and caret are
  `text.muted` while it's chosen (`:has(> option[value=""][disabled]:checked)`).
- **`appearance: base-select` left out:** Chrome 135 and Safari 27 have it, Firefox only behind a
  flag (caniuse, November 2026). Revisit it once it's Baseline, as `field-sizing` was.
- **Figma:** [Select](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=105-91)
  is Input's set cloned, plus 2em right padding and an absolutely positioned `Caret` vector.
  An absolute child is placed from the frame's outer edge, but CSS `background-position` measures
  from inside the border, so the caret needed the border width taken off. 492/492 checks by name
  against Input's variants.

## 2026-12-10: Textarea (#105)

- **No new tokens or CSS duplication:** albertcss styles a textarea with `.form__control` alone, so
  Textarea renders `input textarea` and imports `Input.css`. `Textarea.css` adds only
  `resize: vertical` (a horizontal drag broke the full width) and a one-line `min-height`.
- **`rows` defaults to 3** (the browser's 2 is too short): 79, 90 and 112px for sm, base and lg.
  The contract first said 77 and 110; the measuring script caught it, as it should.
- **Auto-grow is CSS `field-sizing: content`,** an opt-in `autoGrow` prop, not a JavaScript
  `scrollHeight` hack (a deliberate choice). The contract deferred it as Chromium only; the review
  found it's Baseline 2026 (Safari 26.2, Firefox 152), so it went into this PR. `field-sizing`
  ignores `rows`, so Textarea passes `rows` to the CSS as `--textarea-rows` for the min-height.
- **Figma:** [Textarea](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=99-75)
  was cloned from Input's set rather than built: cloning a whole component set keeps its property
  references (cloning a variant drops them). Changes: fixed heights, top alignment, and text
  `maxLines` 3 (Input truncates to 1). 564/564 checks by name. No variable import was needed.

## 2026-12-11: Checkbox and Radio (#109, #110)

- **One PR for both:** they share a label, sizes, states and CSS (`.check`, `Checkbox.css`), and
  Radio adds only its circle and dot (`Radio.css`). `checkLabelClass` is exported so the two can't
  drift apart. Switch (#111) was added to the roadmap at the same time, to build on Checkbox later.
- **Drawn, not native:** `appearance: none` with a 1em box; `::before` draws the tick (a clip-path
  polygon), the indeterminate bar and the dot, so they take the token colours in both modes. In
  forced-colours mode the native control comes back (`appearance: auto`), with `!important` on
  `content: none` because Radio.css's dot rule loads later at the same specificity.
- **Two new tokens:** `input.checked` (primary) and `input.checkedMark` (white, #222 in dark mode),
  7.1 and 7.0:1. The scope rule in `figma-export.js` needed them too, or the build failed.
- **Label width:** the label first spanned its container, so a click in empty space to the right
  of the text toggled the box. It's `width: fit-content` now; long labels still wrap.
- **Error focus added as a state,** as Input and Select have, so 45 and 30 variants, not the 36 and
  24 the contract planned.
- **Figma:** [Checkbox](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=113-301)
  and [Radio](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=113-438),
  1230/1230 checks by name, no stale paints; heights 21, 24 and 30px match Storybook. The import
  dropped `STROKE_COLOR` from 19 variables (every focus ring, and the two new ones), the third time
  in a row. This time every variable's scopes were compared with the token build's in one
  `use_figma` script instead of reapplied from the list in `DESIGN_PROCESS.md`: a script printed by
  the build, like `figma-styles.js`, would make step 3 of the import one paste.
- **Review fix:** `:indeterminate` also matches every radio in a group with nothing chosen, so
  the shared checked fill drew them all as chosen until it was limited to checkboxes. Visual review
  missed it (`NoneChosen` was never screenshotted); its play test now checks no radio has a
  checked radio's border, without clicking one, so the story stays unchosen. `indeterminate` is re-applied on every render, since a click clears it.
- **Code Connect:** Checked maps to `defaultChecked` or `indeterminate`. Radio's snippet carries a
  placeholder `name` and the label as `value`, since Figma draws one radio, not its group.

## 2026-12-11: Badge (#114)

- **18 new tokens,** `semantic.badge.<variant>.bg` and `.text`, Card's and Alert's per-component
  pattern. All nine pairs are over 6.4:1 in both modes. albertcss's dark mode swaps white and black,
  so text on a fill is #222 there and `light` and `dark` trade places.
- **`0.875em`, not albertcss's `0.875rem`,** the person's call at the contract: albertcss's own
  docs say badges scale with their parent, and only em does. Same 14px in body text.
- **Forced colours:** the fill disappears, leaving plain text, so an outline (a border would change
  the size) keeps the shape.
- **Review fixes:** an empty badge isn't drawn (`:empty`, the person's call; albertcss draws a bare
  chip). Docs say to avoid a badge of a button's own hover colour, which loses its shape, and to
  keep labels short, since badges don't wrap.
- **Button drops the space before a badge,** being `inline-flex`; albertcss patches it with `ms-1`.
  The `InButton` story does the same for now; a gap on Button is #115.
- **Figma:** [Badge](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=122-179),
  Variant × Shape, 18 variants built from one function. 198/198 checks by name. The audit first
  failed every font weight: a text node's bindings are lists, so the check read the wrong shape.
  The import dropped the same 19 stroke scopes again; one script comparing every variable with
  the build fixed them, as #113 proposes to keep.

## 2026-12-13: Link (#117)

- **Six new tokens,** `semantic.link.text`, `.hoverText` and `.visitedText`, with dark pairs.
  Hover and visited are albertcss's Sass `color.adjust` results, so hex literals. They were
  first named `hover` and `visited`, but `figma-export.js` gives scopes by name and threw on
  them; the `Text` suffix, as in Button's `hoverText`, gets text-fill.
- **The underline stays:** link colour against body text is about 2.2:1, under the 3:1 needed to
  mark a link by colour alone. `inherit` (albertcss's heading-link style) drops it only where the
  whole line is the link.
- **Three departures, agreed at the contract:** hover wins over visited (albertcss's rule order
  let `:visited` win), a `permanent` link still darkens on hover, and focus is `:focus-visible`
  with a transparent outline for forced colours and `box-decoration-break: clone`.
- **Visited can't be tested by script:** browsers hide it from `getComputedStyle`, and headless
  Chromium keeps no history. It was checked by forcing `:visited` through the DevTools protocol
  (`CSS.forcePseudoState`) and screenshotting both modes.
- **Out of scope, now tracked:** a link that looks like a button (#118) and an external-link icon
  with a new-tab warning (#119); before, they were only listed in the contracts.
- **Figma:** [Link](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=129-91),
  Variant × State, 8 variants, 108/108 checks by name. Two surprises, now in `figma-build.md`: a
  text style owns the underline (set on a styled layer, it was gone by the next call), and a drop
  shadow needs a visible fill, so a transparent link's ring is an outside stroke. A 0% fill didn't
  work either: binding the paint reset its opacity. The import dropped the same 19 scopes again.
- **Review fixes:** the underline was the browser's default, so a reset's bare `a` rule (Tailwind
  preflight's, say) removed it and broke the 1.4.1 argument; it's now set, and a `WithReset`
  story checks it (axe flags `link-in-text-block` without it). `href` is required. A `<Link>`
  inside an Alert loses Alert's colour on visit or hover, since `.alert a` is weaker than
  `.link:hover`; documented, with a plain `<a>` recommended until Alert adopts Link.

## 2026-12-14: Icon wrapper (#122)

- **No tokens:** every value is em-based and follows the text, as in albertcss's `.icon`.
- **Fixed width is 1.25em,** Font Awesome 7's, not albertcss's 0.875em, which many glyphs
  overflowed (agreed at the contract). Font Awesome 7 also fixes every icon at 1.25em wide;
  `.icon > svg` undoes it, or a hand-written SVG with no width collapsed to 0.
- **Relative sizes added after the first build:** `size` (2xs–2xl) copies Font Awesome's ratios
  and baseline nudges, so an Icon lines up with an `fa-*` one; a parity script compared heights
  and tops for every size. Literal sizes (`1x`–`10x`) stay out: `font-size` does that.
- **Stories use free Font Awesome** (dev dependencies, `autoAddCss = false` as the apps do); the
  Pro style would need the Pro token in CI for no difference Icon cares about.
- **Storybook and Figma both sort components A–Z.** Storybook 11 ignores
  `parameters.options.storySort` in `preview.ts` silently (reversing it changed nothing); it is
  `storySorts` in `main.ts` now. Figma pages were reordered and `figma-build.md` says to insert
  new pages in order.
- **Figma:** [Icon](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=134-355),
  Width × Size, 14 variants, 14/14 checks by name. A new slot is a fixed 100 × 100 box (it needs
  auto layout to hug), and a cloned slot comes back as a frame that still takes `slotContentId`.
  The default variant is the top-left one, not the first child, so `base` sits in the first
  column. Reading `description` returns it HTML-escaped, so editing it in place escapes
  apostrophes again on every write: write it whole.

## 2026-12-15: Image (#124), the end of Phase 3, batch 1

- **Agreed props:** `shape` (`rounded`, `round`) with `padded` and `bordered` booleans, so
  albertcss's combinations (round and padded) still work; `thumbnail` is its `img--default`,
  renamed. `ratio` sets `aspect-ratio` and `object-fit: cover` on the `<img>`, with no wrapper.
- **Dimming scoped to `.img`:** albertcss dims every `<img>` on a dark page; a component shouldn't
  style what it doesn't render. A filter has no `light-dark()`, so it follows
  `prefers-color-scheme`. It dims a padded frame and the border too, as albertcss's does.
- **`border-box` is the component's own:** albertcss gets it from its reset. Without it a
  thumbnail was 330px wide in a 320px column; measuring the story for Figma caught it, and a test
  now does. Components can't rely on albertcss's reset.
- **One new token,** `semantic.image.border` (grey 100 / 800). The import dropped the same 19
  scopes again (#113).
- **Figma:** [Image](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=151-99),
  Shape × Frame, 12 variants, 92/92 checks by name. `figma.createImage(figma.base64Decode(…))`
  makes a real image fill from a small PNG, so designers swap it the usual way;
  `strokesIncludedInLayout` gives `border-box` sizing, and `lockAspectRatio()` keeps the image's
  shape on resize. A `use_figma` call that throws is rolled back whole: a script that fixed scopes
  then failed on a typo had changed nothing.

## 2026-12-17: Type-checking Code Connect templates (#89)

- **`connect parse` checks nothing on parserless templates:** it only transpiles them, so a
  syntax error, a misspelled API (`getEnm`) or a bad `// url=` line still exits 0, with or
  without `--exit-on-unreadable-files`. Lint and Prettier already catch syntax errors.
- **`yarn typecheck` now covers them** through `packages/components/tsconfig.figma.json`, with
  Code Connect's `figma-types` and `strict`. `@figma/code-connect` is a pinned devDependency, so
  `npx` uses the same CLI version locally. It found one implicit `any` (Card's `child` helper). It checks API shape only: a wrong Figma
  property name or enum key (`getEnum("Typo", …)`) still passes.
- **Still open in #89:** publishing from CI, which needs a `FIGMA_ACCESS_TOKEN` secret.

## 2026-12-17: Publishing Code Connect from CI (#89)

- **Published twice, on purpose:** a person still publishes from the PR branch, to check the
  snippet in Dev Mode before merging; `publish-code-connect.yml` publishes again on merge to
  `main` when a template changes, so every template on `main` is live. Republishing is a no-op; publish never unpublishes.
- **Token:** the `FIGMA_ACCESS_TOKEN` Actions secret, scoped to File content: Read-only and Code
  Connect: Write. Figma tokens expire, so rotation steps are in `DESIGN_PROCESS.md` ("Publishing
  Code Connect") and a repeating reminder is set for every 80 days.
- **Runs queue, never cancel,** so the last merge's templates always end up live. A manual run
  only publishes from `main`, and `npx --no-install` refuses to fetch a CLI other than the pinned one.

## 2026-12-17: Theming CSS and the Storybook Theme toolbar (#54, #83)

- **One variable per semantic colour:** a custom Style Dictionary format writes
  `--color-semantic-*: light-dark(light, dark)` and drops the 102 `--color-dark-mode-semantic-*`
  variables, so the 127 hand-written `light-dark()` pairs in component CSS became plain `var()`s.
  Before collapsing, a script checked every pair named a token and its own dark twin, and that no
  component used a twinned token bare (light in both modes, which would have started switching).
  Every value matches the old file. Palette dark-mode colours stay plain primitives, as in Figma.
- **`data-theme`:** `tokens.css` sets `color-scheme: light dark` on `:root` (it was in
  `index.css`, so a consumer had to add it) and narrows it under `[data-theme]`. `light-dark()`
  resolves per element, so nested themes need nothing else.
- **Image's dim** is a filter, which `light-dark()` can't drive. Each `data-theme` (and `:root`
  under the OS dark query) sets an inherited `--img-dim`, and `.img` uses it, so the nearest theme
  wins at any depth. A first version used `:not()` selector chains: review found `dark > light >
dark` lost the dim, and the chains raised the rule's specificity from (0,2,0) to (0,5,0).
- **Toolbar:** System (default, no attribute), Light, Dark. The decorator sets `data-theme` on a
  `display: contents` wrapper and on `<body>`. Setting the body in a `useEffect` raced the play
  functions (Image compares its background with the body's), so it's set before the story renders.
- **Checks:** all 183 stories, play tests and axe, with the OS light and dark and the toolbar
  forcing the opposite theme: 732 runs, all clean. `check-figma-export.js` reads each side of
  `light-dark()`, splitting at the top-level comma (an `rgba()` has its own).
- Visual regression of both themes (#83's last criterion) waits for #72.

## 2026-12-17: Batch 2 contracts and Switch (#64, #111)

- **Batch 2 started with all four contracts at once** (Switch, Button group #135, Form field #136,
  List #137) and one token pass, so the batch needed a single variable import. The only new token
  is `semantic.text.danger`; Switch also needed `semantic.input.border` scoped for fills, which
  `figma-export.js` now gives it. Each component then gets its own PR.
- **Switch is its own input class, not `check__input`:** Checkbox's tick rule and its forced-colours
  rule (`appearance: auto`, and a `content: none !important` on `::before`) would have drawn a tick
  on the switch and turned it back into a native checkbox. It still uses Checkbox's `check` label.
- **Forced colours:** a native checkbox can't stand in for a switch, so the switch opts out with
  `forced-color-adjust: none` and draws itself in system colours. That also keeps the token
  colours that rules with higher specificity set (the error border, the focus ring's box-shadow),
  so each of those needed its own system-colour override; the first screenshot showed both leaking.
  It also stops the transparent outline turning visible, so focus gets a real outline there.
- **Play tests and transitions:** the track colour and thumb translate are read mid-transition
  right after a click, so the test waits (`waitFor`) for where they end.
- **Figma:** built every variant with one `make()` (no clones to rewire), 732/732 checks by name and
  size. The marks are vectors built from the CSS `clip-path` polygons.
- **Review:** the switch draws with both `::before` and `::after` on a checkbox, `:dir()` and
  `translate`, so it was checked in Playwright's Firefox and WebKit too: identical to Chromium,
  right-to-left included. In forced colours, disabled now wins over the checked and error rules.
- **Error state, after review:** a 1px red border on the grey off track was about 1.5:1 against
  it. An error now thickens the border to `border.width.2` and fills the off track and ✕ in
  `input.errorBorder` (7.0:1 on the page and the thumb). The thumb's inset and travel come from
  the border width, so at sm (0.125em is 1.75px) the thumb stays inside the 2px border. The width
  isn't a colour, so it also shows in forced colours.

## 2026-12-18: Button group (#135)

- **Ported both of albertcss's modes:** joined buttons, and segmented radios or checkboxes drawn
  as buttons. Checked segments use each variant's hover tokens, so no new tokens.
  `:nth-child(1 of .button)` finds the first and last button past the hidden inputs.
- **A focused segment gets the ring only:** Button's focus also fills, which on a segment looks
  checked. A disabled segment takes no pointer events, since Button's hover rule (`:hover:not(:disabled)`)
  can't see the input's disabled state.
- **Unchecked segments hover with a doubled border** (from review): Button's hover fill is the
  checked look, so a checkbox segment unchecked under the pointer looked unchanged. Button's
  `hover-border` alone was too faint, and dimmer in Dark, so a 1px outline inside the border
  (`outline-offset: -2 × border.width.base`) doubles it; an outline can't clash with the focus
  ring's box-shadow. Not in albertcss.
- **Forced colours:** a checked label in `Highlight` lost its text to Chromium's Canvas
  backplate, so checked labels opt out (`forced-color-adjust: none`) and get a real outline.
- **Figma** nests exposed Button instances (State=hover for checked) with a −1px gap, and adds a
  `Variant` axis the contract didn't plan, so the group switches as one. Code Connect reads each
  part with `findInstance`: Buttons render through Button's template, segments become
  `ButtonGroupOption`s from their `Label` and `State`.
- **Play test lesson:** clicking a label focuses its input, so a later Tab starts from there.

## 2026-12-20: Form field (#136)

- **One molecule, two kinds:** a single field (Input, Textarea, Select) and a group (a fieldset
  with a legend). FormField sets the control's `id`, `size`, `aria-describedby` (error first),
  `invalid` and `required` with `cloneElement`, so the atoms needed no changes.
- **Unnamed radios share a name:** they were each a group of one (Button group's review).
  Checkboxes stay unnamed, since a `useId` name isn't stable enough to submit under. `required`
  goes on radios only, since a required checkbox must itself be checked.
- **Review fixes:** a size left off FormField now comes from the control, as `id` and
  `aria-describedby` already did, instead of `base` overriding it; options inside a fragment are
  flattened, so they're named and marked invalid like the rest.
- **Disabled dims the label, not the help:** axe failed the dimmed help on contrast, and help may
  say why a field is disabled. The rule first matched a Select's placeholder option, which is
  `:disabled` too, so it now names `input`, `select` and `textarea`.
- **Figma** nests exposed Label, Input and Checkbox instances and puts State on them too, so no
  bindings are duplicated. Heights matched Storybook on the first build: wrapping each message in
  a frame with `spacing/1` top padding stood in for CSS margins, and hides cleanly.
- **Code Connect** writes the control itself instead of running Input's template, which adds the
  `id`, `size` and `invalid` FormField already sets. `codeConnectId()` names a swapped-in option.

## 2026-12-21: List (#137), completing batch 2

- **Classes, not element styles:** albertcss styles bare `ul`, `ol` and `dl`; `List` and
  `DescriptionList` put the same values on `.list` and `.dlist`, with the bare elements left for
  `packages/css` (#68). The base rules are in `:where()`, as Text's are.
- **Logical indent:** albertcss indents with `margin-left` (its reset zeroes padding); this uses
  `padding-inline-start`, so markers move to the right in RTL text (`RightToLeft`).
- **`role="list"`** on `none`, `inline` and `divided`, since Safari drops list semantics with
  `list-style: none`. Inline and divided ignore `marker`.
- **Figma:** a sparse 9-variant `Kind` × `Marker` set, since a marker only fits its kind, and a
  separate Description list. Markers are text; the wide roman "iii." was clipped until every
  frame around it stopped clipping (added to figma-build.md). Figma draws the 1.3em (20.8px) line
  as a 21px box, so lists run up to 0.6px tall.
- **Code Connect:** two templates, `List.figma.ts` and `DescriptionList.figma.ts`, since a file
  holds one. The element's own marker is left out, as the stories do.

## 2026-12-21: Visual regression, local until the repo is public (#72)

Playwright Test screenshots all 241 stories in Light and Dark (482 baselines, 3.8 MB) after each
story's play function and axe run, failing on any changed pixel. Baselines render in the
Playwright Docker image through `yarn test:visual`. It ran in CI once (PR #144, the whole job in
that image: 482/482 matched), but took the job from 1.5 to 6.5 minutes, and a private repo pays
for every minute. So it's local-only until #62 makes the repo public; DESIGN_PROCESS.md says how
to put it back, and #72 stays open for that.

- **It found a real bug on its first run.** The built Storybook ignored the Theme toolbar: Vite's
  Lightning CSS minifier lowered `light-dark()` to its `--lightningcss-light`/`-dark` fallback,
  which resolves on `:root`, so `data-theme` on `body` changed nothing. The dev server doesn't
  minify, which is why every earlier check passed. Fixed by setting `build.target` to the first
  browsers with native `light-dark()`; `cssTarget` didn't work, because Storybook passes only
  `target` through from `vite.config.ts`. Theming.mdx now warns consumers about the same trap.
- **Screenshot the body, not `#storybook-root`:** the root ends at the component's edge, which
  cut off focus rings.
- **Wait for `finished`, not `played`:** the a11y addon runs axe in `afterEach`, which took over
  5 seconds on some stories with every core busy, so the poll waits up to 20.
- **A broken story must fail, not become a baseline** (review). A failing play function only
  logs: the interactions panel turns off `throwPlayFunctionExceptions`, so the story still
  finishes with no error screen. The test now fails on any console or page error. That found
  Checkbox's Indeterminate play test failing in the built Storybook, and its first baseline had
  frozen the broken state: `indeterminate` was set in `useEffect`, after paint, and is now a
  layout effect. A test also fails on baselines left behind by a renamed or deleted story.

## 2026-12-22: Form field disabled (#145)

`disabled` on `FormField`, follow-up from #136. A group renders `<fieldset disabled>`, which the
browser applies to every control inside, so the options' own `:disabled` styles needed nothing
new. A single field passes it to the control, as it does `required`. The legend now dims when the
whole group is disabled (the person's call): it stays at full strength when only some options
are, since it still names the ones that aren't. Figma's three group disabled variants dim the
legend row to 0.5, and Code Connect emits `disabled` on `FormField` for both kinds, instead of on
the Input or each option.

## 2026-12-23: Public repo, ruleset and visual regression in CI (#62, #72)

The repo went public, so Actions minutes are free. A check first found no secrets in the 240
commits (token patterns and every file name ever committed), and no email addresses that weren't
already public in other repos. The Code Connect workflow only runs on `main`, so a PR from a fork
can't reach `FIGMA_ACCESS_TOKEN`. The "Protect main" ruleset is copied from wordle-helper with the
`ci` check. CI moved to the public-repo shape (PRs, a weekly `main` run and dispatch, with no
push-to-`main` run), and the visual regression step from #144 is back, in the Playwright image.
`checkout` and `setup-node` moved to v7 in both workflows, to match the other repos.

- **Review:** Dependabot security updates were off, so the security-only `dependabot.yml` never
  opened a PR; they're on now, with secret scanning and push protection (free on public repos).
  `test.yml` pins `permissions: contents: read`, and a step fails if the container tag and
  `@playwright/test` drift apart.

## 2026-12-23: Docs site shell (#75)

First of four pull requests for the docs site ([design](planning/docs-site-design.md),
[plan](planning/docs-site-shell-plan.md)): a Starlight workspace, three get started pages, Storybook in
the same deploy, and the MIT licence the repo didn't have.

- **Styles can share a page.** A throwaway page compared five components with Storybook, style by style.
  Component CSS changed nothing in Starlight, so examples don't need iframes.
- **The guides were followed in new projects** three times, because each pass was too narrow. The first
  replaced Vite's starter CSS and merged its config by hand, which hid a snippet that broke when pasted,
  and the next point. The second kept the starter CSS but only used Button, which hid its near-black
  headings in a dark theme. The third used Button and Heading, and checked fonts and layout too.
- **`data-theme` on `<html>` now beats a page's own `:root { color-scheme }`.** Vite's starter CSS sets
  that, and with equal specificity the last stylesheet won, so forcing a theme could do nothing.
- **The link check found real faults on its first run:** no favicon, and its own misreading of the code
  that copy buttons keep in an attribute. It also checks Storybook ids, because Storybook opens some other
  story for one it doesn't know.
- **axe:** long code lines wrap, since each scrolling block became an unnamed region. One exception is
  allowed: Starlight's search button shows its shortcut but isn't named after it.
- **`light-dark()`:** Astro doesn't lower it by default, unlike plain Vite. The build target is set
  anyway, and the theming test was proved by aiming the build at older browsers and watching it fail.
- **Astro's content cache kept old code blocks** after a config change. The build uses `--force`, because
  Netlify keeps `node_modules` between builds.

## 2026-12-23: Docs site foundations (#75)

Second of four pull requests for the docs site ([plan](planning/docs-site-foundations-plan.md)): 87 token
descriptions, and five Foundations pages whose tables come from the token build.

- **Descriptions are required** for the 10 shared colours and 77 non-colour tokens, not for a component's
  colours or the palette. Component groups are an explicit list, so a new group that nobody classified
  fails the build instead of going missing from the site.
- **`tokens.css` and the docs pair light with dark in the same code** (`docs-export.js`), so the site can't
  show a value the CSS doesn't have. The CSS and Figma output didn't change by a byte.
- **48 of the 87 aren't used by any component yet**, among them every shadow, z-index, breakpoint and
  container. The pages say those scales are ahead of the components.
- **`check-tokens` works both ways:** a token with no row fails, and so does a page that mentions a token
  that doesn't exist.
- **Tables stack by their own width** (a container query), because Starlight's sidebars leave a narrow
  column on a wide screen. Their roles are explicit, since Safari drops them when `display` changes.
- **High contrast mode:** only the colour swatches keep their own colours. Keeping them on every sample
  drew dark lines on black.
- **Descriptions aren't sent to Figma**, which would need a manual re-import. They fit with #55.
- **Review:** a description gave the wrong example (`spacing.1` for a label's gap, which is `spacing.2`), so
  descriptions need checking against the CSS, not just writing well. Half-transparent swatches now sit on
  their own theme's surface, and a test that compared a function with itself reads `tokens.css` instead.
