# Design–Development Process

How tokens, Figma, and Storybook fit together, and who's responsible for what at each
handoff point. This exists to fix a specific recurring problem from past projects: designers
producing fully-designed Figma files with magic numbers, colours, and detached rectangles that
developers then had to reverse-engineer by hand. The fix is enforcing token usage _in Figma_,
not cleaning it up after the fact in code.

## Token tiers

Three layers, each with a single owner and a clear direction of change:

| Tier          | Example                                | Owner                                                                              | Lives in                                                  |
| ------------- | -------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------- |
| **Primitive** | `color.blue.500`, `spacing.4`          | This repo (code)                                                                   | `packages/tokens/tokens/*.json`                           |
| **Semantic**  | `color.bg.surface`, `color.text.error` | This repo (code)                                                                   | `packages/tokens/tokens/*.json` (aliases onto primitives) |
| **Component** | `button.primary.bg`                    | This repo (code), added only when a component's needs diverge from semantic tokens | `packages/tokens/tokens/*.json`                           |

Primitives are raw values ported from albertcss. Semantic tokens name a _role_, not a value, and
are what makes re-theming (e.g. dark mode) possible without touching components. **Figma
components and screens must never bind directly to a primitive** — always semantic (or
component) tokens — and must never leave a raw hex/px value unbound. This is the rule that
actually prevents magic numbers; it's enforced by what's available to bind to in Figma, not by
review after the fact.

The semantic tier is being built incrementally, scoped to what each component actually needs —
not a full port of albertcss's entire `_root.scss` theme-token map up front. `color.semantic.button.*`
(2026-09-04) is the first slice, built for the Button component contract. Extend it the same way for
each new component rather than pre-building semantic tokens speculatively.

### Changing a token

1. Need a new value or role? PR against `packages/tokens/tokens/*.json` in this repo, reviewed like code.
   - **Shared colours and every non-colour token need a `$description`**: one line saying when to choose it
     over its neighbours. The build fails without one, and the docs site's Foundations pages show it. Check
     it against the CSS, and don't name the components that use the token, which goes stale.
   - **A new component's colours** don't need one. Add its group to `COMPONENT_GROUPS` in
     `packages/tokens/scripts/token-tier.js`, or the build treats them as shared.
   - **A new group of tokens** needs a `TokenTable` on a Foundations page, or `yarn test:docs` fails.
2. Merge, run `yarn build`, and import `packages/tokens/dist/figma/` into the
   [AlbertCSS Library](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library) file
   (Variables view, see "Importing variables" below). The old `figma-plugin/` sync still writes the
   split `Color` / `Color Dark` collections, for the sandbox only.
3. Only after the Variable exists in Figma can a designer bind to it.

#### Importing variables

`yarn build` writes three files, each one mode of one collection:

| File                           | Collection   | Mode    | Holds                                                                                        |
| ------------------------------ | ------------ | ------- | -------------------------------------------------------------------------------------------- |
| `Primitives/Value.tokens.json` | `Primitives` | `Value` | Palette colours, and spacing, radius, border width, font size, breakpoints, containers in px |
| `Color/Light.tokens.json`      | `Color`      | `Light` | Semantic colours                                                                             |
| `Color/Dark.tokens.json`       | `Color`      | `Dark`  | Semantic colours                                                                             |

0. If the build adds variables, an agent first runs the `use_figma` script that
   `node packages/tokens/scripts/figma-new-variables.js` prints. The import updates existing
   variables but fails on new ones in an existing collection (one error each, no reason given;
   found with #97), so the script creates what the library lacks, with the files' values, scopes,
   code syntax and aliases. The import below then confirms it with 0 errors.
1. Import `Primitives` first: the semantic colours alias it by name (`com.figma.aliasData` with
   `targetVariableName` and `targetVariableSetName`, no IDs), so it must exist and keep that name.
2. Import `Light` before `Dark` (or drag `Light` first afterwards). The first mode becomes the
   collection's default, and a component with no explicit mode shows it. The Plugin API can't
   reorder modes.
3. Then an agent reapplies the scopes the import loses (after a re-import too) with the
   `use_figma` script `node packages/tokens/scripts/figma-scopes.js` prints. The import drops
   `STROKE_COLOR` from every `focusRing` and from `input.checked` and `checkedMark` each time,
   and an empty list (palette colours, hidden) can import as all scopes. The script sets each
   variable to its scopes in `dist/figma` and returns `changed`, `missing` (run step 0) and
   `extra` (a library variable with no token); a second run returns `changed: []`.
4. Then update the text and effect styles: `node packages/tokens/scripts/figma-styles.js` prints a
   `use_figma` script built from `dist/figma/styles.json`, which an agent runs on the library. It
   creates or updates each style by name, so nodes using a style keep it, and returns `orphans`:
   `Body/*` or `Elevation/*` styles with no token behind them, to delete by hand.

Each semantic colour aliases the palette colour it resolves to in that mode, never another semantic
colour; the few that hold a literal (focus rings, some hover borders) keep it as a fixed value. That matches the CSS, where a token with no dark-mode entry uses its light value in both
modes; an alias inside `Color` would follow the mode instead (Spike D).

In CSS, a semantic colour with a dark value is one variable, `light-dark(light, dark)`, the
equivalent of a `Color` mode. `tokens.css` sets `color-scheme: light dark` on `:root`, so pages
follow the OS, and `[data-theme="light"]` or `"dark"` forces one theme for a subtree. Components
use the variable and never pair light and dark values themselves. The palette's dark-mode colours
stay plain primitives, as in Figma. The docs site's Theming page covers using this (#54, #83).

Values use DTCG 2025.10 shapes (#50): colours as
`{ "colorSpace": "srgb", "components": [r, g, b], "alpha": 0.5, "hex": "#rrggbb" }` with channels
from 0 to 1 (`alpha` only when it isn't 1), dimensions as `{ "value": 0.5, "unit": "rem" }` (`px` or
`rem`), durations as `{ "value": 150, "unit": "ms" }`. Aliases stay `"{color.primary}"`. Values with
no 2025.10 shape yet (shadows, easing keywords, `50%`) are typed `string` for now. `yarn build` runs
`packages/tokens/scripts/validate-tokens.js` first, which fails on a wrong shape, a hex that doesn't
match its components, an alias to a missing token or one of another type, or a
`color.dark-mode.semantic.*` token with no light twin at `color.semantic.*`.

No token round-trips from Figma back to code (see `docs/HISTORY.md`: Tokens Studio's paid tier was
rejected). If a value is explored in Figma first, it gets ported back into `packages/tokens/tokens/*.json` by
hand and re-imported.

#### Text and effect styles

Figma's variable import has no composite types, so typography and shadows are styles, made with
the Plugin API from the same build (#53):

- **Text styles** `Body/sm`, `Body/base`, `Body/lg`: Inter Regular (roadmap decision 6), font size
  bound to the `font/size/*` variable, line height 150% from `font.lineHeight.base`. A unitless
  line height can't be a variable (Figma reads a number on line height as px), so it's a literal.
  `Heading/1`–`Heading/6` (#97): Outfit, size bound to `font/size/heading/*` and weight to
  `font/weight/medium` or `semibold`, line height 125% from `font.lineHeight.heading`. The
  heading sizes are the browser defaults albertcss relies on, as rem tokens.
- **Effect styles** `Elevation/sm` to `Elevation/xl` and `Elevation/inner`, parsed from the
  `elevation.shadow.*` CSS strings (the build fails on one it can't read). Their values are
  literal: a shadow's parts aren't tokens, so there are no variables to bind. `none` has no style.
- Each style's description names its CSS custom property. `scripts/check-figma-export.js` checks
  each text style's size against Primitives, and writes each style's parsed shadow back as CSS
  to compare with `tokens.css`.

### Derived values aren't tokens

Not every consistent number is its own token. A grouped/connected control (e.g. Button Group)
collapses each shared border by offsetting the next item by `-border.width.base` instead of using
`gap` — that -1px is a _function of_ the border-width primitive, not an independent value, so it
doesn't get its own token. Giving it one would let it silently drift out of sync with
`border.width.base` if that value ever changed.

The rule: if a value can be stated as "= -X" or "= X × N" of an existing primitive, document the
relationship (here, and/or as a code comment where it's used) rather than adding a second token
for it. The one wrinkle is Figma itself — Variables can't bind to "the negative of another
variable," so a Button Group's Auto Layout item-spacing in Figma has to be set as the literal
value (currently -1, i.e. `-border.width.base` at 1px) rather than bound to a Variable. If
`border.width.base` ever changes, that literal needs updating by hand alongside it — call this out
in review rather than expecting the binding to catch it.

`packages/tokens/tokens/border.json` has two related but distinct entries under `border.width`:

- **`base`** (1px) — the default border width, for `.border` and for components that just draw a
  plain 1px border (buttons, cards, etc.). Components use `var(--border-width-base)` in CSS and
  bind `border/width/base` in Figma (#96). It's in rem, so unlike albertcss's `1px` it grows with
  the root font size; that's accepted, the same as every other rem token.
- **`{0,1,2,3,4}`** (0px–4px) — the explicit width scale backing the `.border-0`–`.border-4`
  utilities (`_borders.scss`).

`base` and `1` happen to share a value today, same as `radius.md` doubling as both a utility-scale
entry and the implicit component default — but they're kept as separate token entries here rather
than folded into one, since `.border` and `.border-1` are conceptually distinct utilities (default
vs. explicit width) that could diverge later even though they don't today.

None of this is wired back into albertcss's SCSS yet — same deferred status as the rest of the
token pipeline (see `docs/HISTORY.md`, "Deferred: bridging into `albertcss`'s real SCSS"). albertcss currently hardcodes
`1px`/`2px`/`3px`/`4px` directly in both `.border`/components and the `.border-1`–`.border-4`
utilities, with no `$border-width` variable tying them together (unlike `$border-radius`, which
already matches `radius.md` by explicit reference) — introducing that variable, and pointing it and
the utility scale at these tokens, is planned for when this repo and albertcss are synced.

### Motion, elevation, spacing, and layout tokens (2026-09-05 audit, issue #9)

**The first pass at this audit was wrong about grid/layout, and incomplete on elevation.** It only
searched `src/css/scss/*.scss` — albertcss actually keeps most of its utility and layout CSS in two
subdirectories that grep didn't reach, `src/css/scss/utilities/` (12 files, including `_grid.scss`,
`_spacing.scss`, `_shadows.scss`) and `src/css/scss/layouts/` (6 files, including `_container.scss`).
Corrected after Craig caught the false "no grid system" claim by pointing at
[albertcss.craigmcn.com/#grid](https://albertcss.craigmcn.com/#grid). Re-audited against the full
file set below; still not fully audited (see "Still not audited" at the end).

- **Motion** (`packages/tokens/tokens/motion.json`) — two durations in use (150ms: buttons, tooltips, tabs; 200ms:
  dropdown, accordion). Two easing keywords too: `ease` (most transitions) and `ease-in-out`
  (buttons only) — initially guessed to be drift, but there's no actual evidence either way, so
  **both are tokenized as primitives named after their value** (`motion.easing.ease`,
  `motion.easing.easeInOut`), not by an assumed role — consistent with how color primitives are
  named by identity, not intended use. A semantic layer can name _why_ each is used later, same as
  colors did.
- **Elevation** (`packages/tokens/tokens/elevation.json`) — two sub-scales:
  - `zIndex.*` — albertcss's 8-value named `$z-index-*` scale from `_variables.scss` (unchanged
    from the first pass). `utilities/_zindex.scss` also has a separate raw numeric scale
    (`.z-0`/`.z-10`/`.z-20`.../`.z-50`) — not tokenized, since the utility class name already _is_
    the value (`z-10` → `z-index: 10`), nothing to name.
  - `shadow.*` — the first pass tokenized two one-off values pulled from component usage
    (dropdown/popover/modal). That was the wrong source: `utilities/_shadows.scss` has the actual
    canonical scale (`none`/`sm`/`base`/`md`/`lg`/`xl`/`inner`, Tailwind-shaped), which is now what's
    tokenized instead. Component shadows (dropdown, popover, modal, alerts) don't match any step of
    this scale exactly — an inconsistency in albertcss itself between its utility scale and its
    component usage, out of scope to fix there, but worth knowing before assuming a component's
    shadow traces back to a token.
- **Spacing** (`packages/tokens/tokens/spacing.json`) — was previously just a single `base: 1rem` value. The real
  scale (`utilities/_spacing.scss`, the current "Bootstrap-compatible" system — a separate
  `@deprecated` xs/sm/md/lg/xl scale also exists but isn't ported, since it's marked legacy in the
  source itself) is `spacing.{0-8}`, each step `n × 0.25rem`. `spacing.base` is kept as a literal
  1rem entry alongside `spacing.4` (same value), matching the existing `radius.md`/`border.width.base`
  precedent — a named "the foundational unit" entry distinct from its position in the numeric scale.
- **Grid** (`packages/tokens/tokens/grid.json`) — real system, `utilities/_grid.scss`: CSS Grid, 12-column template,
  generated `.col-{1-12}`/`.grid-cols-{1-12}`/`.row-span-{1-6}` utility classes. Only `grid.columns`
  (12) is tokenized — the generated utility classes are CSS mechanism, not a value scale, same
  reasoning as the raw z-index utilities.
- **Container** (`packages/tokens/tokens/container.json`) — `layouts/_container.scss`'s Bootstrap-5-compatible
  responsive container max-widths (540px/720px/960px/1140px at sm/md/lg/xl). Conceptually paired
  with `breakpoint.*` but not equal to it (Bootstrap's containers are narrower than their matching
  breakpoint by design) — kept as its own token set rather than folded into `breakpoint.json`.

Values are kept as ready-to-use CSS strings (`$type: "string"` for shadow/easing) rather than DTCG's
stricter composite `shadow`/`cubicBezier` types — consistent with this repo's existing pragmatic
convention (`radius.circle`, `font.family.*`).

### Motion easing rule: `ease-out` on enter, `ease-in` on exit

Decided 2026-09-05. Rather than assign the two primitive easings (`ease`, `ease-in-out`) to roles
retroactively, added `motion.easing.easeIn`/`easeOut` as two more primitives, and a semantic pair —
`motion.semantic.enter` (→ `easeOut`) and `motion.semantic.exit` (→ `easeIn`) — for the actual rule:
**an element appearing decelerates into place (fast → slow, feels responsive); one disappearing
accelerates away (slow → fast, feels like it's actually leaving).** This is established motion-design
convention (e.g. Material Design's rationale for its own enter/exit curves), and it maps directly
onto every current transition in albertcss (button hover/focus, dropdown/accordion open-close,
tooltip show/hide) — all of them are enter/exit pairs, not a genuinely one-way transition, so a
one-way/two-way split wouldn't have had a real example to anchor `ease` to.

Wired into `Button.css`: the base `.button` rule uses `motion.semantic.exit` (reverting to default),
and the shared `.button:hover, .button:focus` rule uses `motion.semantic.enter` — one pair of rules
covers every variant, since no variant-specific block redeclares `transition`. Apply the same split
to any future component with a hover/focus/open-close transition, rather than a single symmetric
`transition` value.

**Still not audited**: the remaining utility files (`_display`, `_flex`, `_position`, `_overflow`,
`_aspect-ratio`) were spot-checked and appear to be CSS mechanism only, no new values — but not
verified as thoroughly as the ones above. `_text.scss`/`_background.scss` were checked and only
reuse existing color primitives. The `layouts/` files beyond `_container.scss`
(`_header`/`_main`/`_sections`/`_sidebar-layout`/`_toolbar`), and every component file beyond
buttons (accordion, alerts, badges, cards, dropdown, forms, modal, navigation, popovers, tables,
tabs, tooltips) haven't been audited for token needs at all. Treat as real remaining scope, not
"done" — open a new issue per component/category as it's actually tackled, rather than assuming
this pass covered everything.

## Atomic Design mapping

A shared vocabulary across Figma and code so "Button" and "primary" mean the same thing on both
sides. Templates and pages are Figma-only compositions — not componentized in code.

| Layer             | Figma                                                   | Code / Storybook                                                        |
| ----------------- | ------------------------------------------------------- | ----------------------------------------------------------------------- |
| Tokens            | Variables (`Color` with Light/Dark modes, `Primitives`) | `packages/tokens/tokens/*.json` → `packages/tokens/dist/css/tokens.css` |
| Atoms             | Base components (Button, Input, Badge)                  | Leaf components                                                         |
| Molecules         | Composed components (Form Field, Card header)           | Composed components                                                     |
| Organisms         | Sections (Nav, Data table)                              | Composed components                                                     |
| Templates / Pages | Figma pages                                             | — (app-level, not built here)                                           |

**Navigation names (decided 2026-12-04, see `docs/ROADMAP-1.0.md`):** the levels above stay the
classification model, but the Storybook sidebar and Figma pages group by plain names instead:
Foundations (tokens), Components (atoms and molecules), Patterns (organisms), Layouts (templates),
Examples (pages). Story titles move to these groups as each component is reworked.

Component and variant/prop names must match exactly between the Figma library and Storybook
(e.g. "Button / variant=primary / state=disabled" in both places).

## The component contract

Before a component is built, its spec is agreed in a short doc — either a Storybook doc page or
a markdown file alongside the component. This is what stops "designer ships 6 button states,
dev builds 3." Cheap to write, and it's the artifact that actually de-risks the handoff. Cover:

- **Variants** (primary/secondary/etc.)
- **States**: default, hover, focus, active, disabled, error, loading
- **Responsive behavior**: what changes across breakpoints, if anything
- **Accessibility**: focus order, ARIA role, contrast requirements

## Governance

Decided 2026-09-04 (issue #8). Sized for where this project actually is (one contributor) while
staying the shape that'd generalize to a real team, per the stated goal in `docs/HISTORY.md` — the checklist gets
followed explicitly rather than skipped just because both hats currently belong to the same person.

**Who can propose a token or component**: anyone. A change starts as a GitHub Issue or directly as a
PR with the component contract (`docs/COMPONENT_CONTRACT_TEMPLATE.md`) filled out. No gatekept
"design system team" role required to propose.

**Two review gates for a component, staged across the pipeline rather than both piled onto one
final PR.** Code comes before Figma (settled after the Button rework, #60): Storybook is the
reference the Figma build is measured against, and the repo syncs code → Figma only. That suits
porting an already-designed albertcss with a developer as the only contributor. **Revisit if work
starts in Figma** (a designer joins, or new components are designed rather than ported): reorder
the steps, the taxonomy and the build-component skill so design is reviewed before code. Each step maps
onto the [status taxonomy](#status-taxonomy) below and the build-component skill
(`.claude/skills/build-component/`):

1. Contract written and agreed (`Proposed`).
2. Tokens added/updated if the component needs new ones (`Tokens ready`).
3. Code and stories built: CSS, React, a story per variant and state, a11y clean, `play` tests if
   interactive (`Building`).
4. Figma component set built from the stories, bound to the same tokens and audited by variable
   name.
5. **Design review**: does the Figma component, shown in Light and Dark next to Storybook, match
   the contract? Sign-off from whoever owns "the design hat" (`Figma ready`). A design change here
   goes back into the code, not just the Figma file.
6. Code Connect mapped and docs written: the MDX page and contract link the Figma node.
7. **Code review**: correct implementation, semantic tokens only (never a primitive directly),
   lint/typecheck/a11y passing. Normal GitHub PR review; merging is `Documented`.

**Token-only changes** (no new component): code review only — matches "Changing a token" above,
since no new design surface is being introduced.

## Documentation site: Starlight, with Storybook beside it

**Current (2026-12-23, #75):** usage docs are a Starlight site in `packages/docs`, deployed with
Storybook at `/storybook/`. The full design is in
[planning/docs-site-design.md](planning/docs-site-design.md). Each kind of content has one home:

- **Docs site:** when and how to use a component, and what each token is for.
- **Storybook:** every state and variant, with controls. Its MDX page keeps the usage sections only
  until the component gets a docs page, then links there.
- **Contract** (`docs/components/*.md`): the plan agreed before building, plus scope and porting notes.

A component's docs page (its Storybook MDX page, until it has one) must link to its Figma component, so
a designer, writer or developer can reach the same page from either side.

**What changed:** on 2026-09-04 (#7) the decision was MDX pages in Storybook and no separate tool, because
there was no outside reader to serve. The repo is public now, and the site is for people building with the
system. Storybook's pages mix usage with project notes, and give little control over reading order,
search or Markdown output. Zeroheight is still ruled out, for the same reason as then: no separate design
or writing team to serve.

## Package/repo structure: Yarn workspaces, not a flat package or separate repos

Decided 2026-09-05 (issue #10). Versioning _policy_ is still deferred (see issue #20 — Craig is
researching that separately: does a screen get a design update automatically, or pin an old
version?), but the structural question underneath it — do tokens and components live as separate
publishable packages vs. one monolith vs. separate repos — needed deciding now, since restructuring
later is far more disruptive than deciding up front.

**Not separate repos** (`albertcss-tokens` + a hypothetical `albertcss-components`): this project's
whole point is one place demonstrating the pipeline end-to-end. Splitting would mean cross-repo
coordination every time a component needs a new token, plus doubling CI/project-board/branch-
protection overhead for zero current benefit.

**Not one flat package** (the structure through 2026-09-05): tokens and components have different
natural release cadences — a components bugfix shouldn't force a token version bump and vice versa.
A single package can't give them independent version numbers at all, which is exactly what issue
#20's question needs an answer to.

**Yarn workspaces** (`packages/tokens`, `packages/components`) gets independent versioning without
repo-splitting overhead — one repo, one CI, one PR flow, but `@albertcss/tokens` and
`@albertcss/components` can version independently once publishing actually starts. `packages/components`
depends on `packages/tokens` via `"@albertcss/tokens": "workspace:*"`, and
`packages/components/.storybook/preview.ts` imports the compiled tokens CSS as
`@albertcss/tokens/dist/css/tokens.css` (resolved through the workspace symlink), not a relative
path — the real intended dependency, not an implementation-detail path reference.

`figma-plugin/` and `scripts/` stay at the repo root — they're tooling that operates _on_ both
packages (or, for `figma-plugin`, on neither directly — it just reads whichever token/component-
config files are handed to it), not something either package owns or would publish.

## Component framework scope: React is the built layer, not the only usable one

Decided 2026-09-06 (issue #11). React/TS/Storybook is the officially built, tested, and documented
component layer (`packages/components`) — matches Craig's proven stack everywhere else, and Button
is already built against it. But that's not the same as "React-only," because of something already
true in this repo's architecture: the CSS itself (e.g. `Button.css`) has **zero React coupling** —
plain CSS classes bound to token custom properties, consumable from any framework or vanilla HTML
today, with no extra work. `Button.tsx` is a thin wrapper that applies those class names; the
styling logic doesn't live inside it.

That portability matters here specifically because it's the same property that made albertcss
itself org-wide-usable in the first place — pure CSS, no JS framework dependency at all. A
React-_only_ component library (i.e. no usable artifact without React) would be a narrowing from
that, not full parity with what albertcss already provides — but since the CSS layer is already
framework-agnostic by construction, there's no real gap to close right now, and nothing to build to
close it.

**Not investing in an actual web-components compile target** (e.g. Lit wrappers,
`react-to-webcomponent`) — real tooling work for zero current non-React consumers, same reasoning
already applied to Zeroheight (#7) and CI (#18). Revisit only if a genuine non-React consumer
actually shows up, at which point the CSS is already there waiting to be wrapped — the React layer
doesn't need to change to make that possible.

**The portability claim needed backing by an actual doc, not just true-in-theory source code** —
caught immediately after this was decided: nothing explained the raw class-name usage pattern
anywhere a non-React consumer would find it, so the claim was correct but unusable in practice. Every
component contract now has a required "Using outside React" section
(`docs/COMPONENT_CONTRACT_TEMPLATE.md`) — see `Button.mdx` for the pattern. Don't let this decision
stay theoretical for the next component either.

## Testing strategy beyond a11y: deferred, but the order is decided

Decided 2026-09-06 (issue #16). Evaluated three options for "does this component actually look and
behave right across changes" (a11y checking is separate and already in place — `@storybook/addon-a11y`
runs against every story):

- **Chromatic** — purpose-built for Storybook, real value (automated visual-diff review on every
  PR), but that value depends entirely on CI actually running it, and CI itself is deferred (#18).
  Also another external account/cost to evaluate, same shape as the Zeroheight call (#7).
- **Playwright screenshot testing** — free, and `playwright` is already a devDependency here (used
  by `scripts/extract-component.mjs`). Same problem as Chromatic though: its value is catching
  regressions automatically on every PR, which needs CI to matter. Run manually/ad hoc, it's "take a
  screenshot, eyeball it" with extra steps on top of what already happens today (checking
  `yarn storybook` by hand before each merge).
- **`@storybook/test` interaction tests** — a different axis entirely (behavior, not pixels — does a
  disabled button actually block clicks, does hover apply the right classes). Cheap, runs locally, no
  CI dependency to _write_. But this is exactly what issue #19 ("Add a test suite," already deferred)
  covers — deciding it here would just be re-deciding #19 early.

**Decision: defer all three**, same reasoning as CI, Zeroheight, and the web-components question —
each one's value is either gated on CI existing or already scoped under the general test suite. But
the eventual **order** is decided now, so it's not an open question again later:

1. `@storybook/test` interaction tests first, whenever #19 (test suite) is picked up — cheapest, no
   CI needed, direct functional value.
2. Playwright screenshot testing second, whenever #18 (CI) exists to run it automatically — free,
   the dependency is already here.
3. Chromatic only if this ever becomes a real multi-contributor project, where automated PR visual
   review actually earns its cost against a team, not a solo contributor already checking Storybook
   by hand.

## Visual regression: every story, Light and Dark, in CI

Decided 2026-12-21 (issue #72), step 2 of the order above. `visual/stories.spec.ts` (Playwright
Test) reads the built Storybook's `index.json` and screenshots every story in Light and Dark,
after its play function and the a11y addon's axe run have finished. Any changed pixel fails
(`maxDiffPixels: 0`), which is what the patch-release guarantee needs. So does a story that logs
an error or shows Storybook's error screen, which also runs the play tests in the built Storybook.

- **In CI since the repo went public** (#62, 2026-12-23). It was local-only before that: on the
  private repo's 2-core runner it took the job from about 1.5 to 6.5 minutes, each one billed.
  On the public runner the whole job takes about 3, for free. CI runs
  its whole `ci` job in the Playwright image, and uploads `visual/playwright-report/` as the
  `visual-report` artifact on failure.
- **One renderer.** Baselines are Linux renders from the Playwright Docker image whose tag
  matches `@playwright/test`, which both `yarn test:visual` and CI run, so renders match pixel
  for pixel. Bump the image tag in `test.yml` with `@playwright/test`; CI's first step fails if
  they differ. The config refuses to run
  outside Linux.
- **Updating.** A change that's meant to look different: `yarn test:visual:update`, check the
  changed PNGs in `visual/__screenshots__/` in the PR diff, and commit them. New stories get a
  baseline on the next update run; a renamed or deleted story's PNGs fail "every baseline has a
  story" until they're deleted. Docker Desktop has to be running.
- **What's in the picture:** the `body`, so the padded layout keeps focus rings and outlines that
  sit outside a component. Content outside the body's box, such as a fixed overlay, would need its
  own handling once overlays exist (#65).
- **Failures** write Playwright's HTML report, with expected, actual and diff images, to
  `visual/playwright-report/` (`npx playwright show-report visual/playwright-report`).

## CI and the branch ruleset

**Current (2026-12-23, #62):** the repo is public, so the "Protect main" ruleset is applied, as on
the other public repos: one code-owner review, stale-review dismissal, the `ci` and `docs` checks
required with the branch up to date, no force-push or delete. CI runs on PRs, weekly on `main` (Mondays, 06:17
UTC) and on dispatch, with no push-to-`main` run. The history below is why it waited.

Decided 2026-09-11 (issue #18). `.github/workflows/test.yml` runs on push to `main` and on all PRs:
`format:check` → `lint` → `typecheck` → `build` (tokens) → `build-storybook`, matching the pattern in
`active_projects.md`. No `test` step yet — issue #19 (test suite) is still deferred, nothing to run.
`.github/CODEOWNERS` (`* @craigmcn`) added alongside it.

The branch **ruleset** half of the usual pattern (1 required code-owner review, stale-review dismissal,
status check required, no force-push/delete) is not applied here, unlike the public repos in
`active_projects.md` — both the rulesets API and the classic branch-protection API return "Upgrade to
GitHub Pro or make this repository public" for this repo specifically, because it's **private** and
those features are gated behind GitHub Pro for private repos (free on public ones, which is why
`colours`/`sudoku`/etc. have it). Confirmed via `gh api repos/craigmcn/albertcss-tokens/rulesets` and
`.../branches/main/protection`, both 403.

Decision: ship the CI workflow now, leave the ruleset out rather than make the repo public or pay for
Pro just to unlock it. Revisit if/when the repo goes public or a Pro upgrade happens for other reasons —
not worth a standalone future issue on its own.

## ADR: Figma build path for 1.0 (2026-12-04, #49)

**Status:** accepted. Replaces the 2026-08/09 free-plan pipeline (custom plugin for variables,
`scripts/extract-component.mjs` plus the plugin's import panel for components). Evidence for each
decision is in the spike write-ups under `docs/spikes/`.

### Context

That pipeline was built around two free-plan limits: no multi-mode collections and no MCP write
access. Figma Professional (one Full seat, bought 2026-12-04) removes both. Four spikes on the Alert
pilot (#41) tested the replacements in a sandbox copy of the library file.

| Spike | Question                                                | Finding                                                                                                                 |
| ----- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| A     | Can `use_figma` build a component set?                  | Yes: 10 variants, 6 properties, 100% of colours bound to the right semantic tokens, 11 MCP calls, no cleanup            |
| B     | Can `generate_figma_design` captures be built on?       | Not for components: frames only, colours bound by value (27% right on Alert), no spacing/radius/type bindings           |
| C     | Does Code Connect work on Professional?                 | Yes through the CLI; MCP can read mappings but not create them. One active library and one framework per plan           |
| D     | Can Figma's native DTCG import replace the plugin sync? | Yes with 2025.10 value shapes: Light/Dark modes, aliases, descriptions, scopes, code syntax. Hex strings and `rem` fail |

### Decision

| What                       | How it gets into Figma                                                                                                | Who runs it                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Variables (all tiers)      | Style Dictionary writes one DTCG 2025.10 file per Figma mode; Figma's native import loads them                        | A person (import is UI-only)                                                           |
| Components                 | `use_figma`, binding every property to variables by name, then a `get_screenshot` check against Storybook             | An agent, through the build-component skill (#56)                                      |
| Code Connect templates     | Parserless `Component.figma.ts` next to the `.tsx`, type-checked by `yarn typecheck`, uploaded with `connect publish` | Agent writes and type-checks; a person publishes from the PR branch, CI again on merge |
| Page and layout references | `generate_figma_design` captures, deleted once they've served their purpose                                           | An agent, on request                                                                   |
| Text and effect styles     | `use_figma` from token JSON (native import has no composite types)                                                    | An agent                                                                               |

Rules that come with it:

- **Bind by name, audit by name.** A binding counts only if it points at the intended token. Value
  matching (the extractor, captures) looks complete and is mostly wrong, because many tokens share
  values.
- **Modes follow aliases.** In a collection with modes, an alias resolves per mode. A token that
  must not change between Light and Dark aliases into the single-mode Primitives collection or has
  a fixed value.
- **Dimensions go to Figma in px.** Code keeps `rem`; the Figma export converts at 16px.
- **Em-based CSS literals stay literals** in Figma too (for example Alert's 0.5em vertical padding),
  noted in the component description rather than bound to a spacing token that matches only at
  16px.
- **Every MCP-built component gets a visual check** against Storybook before it counts as "Figma
  ready", as the roadmap already requires.

### Consequences

- **Retired once Phase 1 and 2 land:** the plugin's variable sync (`figma-plugin/`) and the
  extractor with its import panel (`scripts/extract-component.mjs`). Until the new token export
  exists, the plugin stays the way to sync variables.
- **Phase 1 work this creates:** move token values to 2025.10 shapes (done, #50); add a Style
  Dictionary format per Figma mode with `com.figma.scopes` and `com.figma.codeSyntax`, and collapse
  `Color` and `Color Dark` into one collection with modes (done, #52; see "Importing variables").
  Aliases across collections import by name. Re-importing a mode into the existing collection
  updates values in place and keeps component bindings (#61); it drops `focusRing`'s
  `STROKE_COLOR` again, so step 3 of "Importing variables" (`figma-scopes.js`) runs after every
  import.
- **Kept, contrary to the roadmap's fallback:** Code Connect. When the 1.0 library file is created,
  a plan admin makes it the active Code Connect library.
- **A manual step remains:** a person imports variable files and publishes Code Connect. Both are
  one action per release, not per component.
- **Fonts:** Figma substitutes Inter for `system-ui`, so Figma text runs slightly smaller than in
  the browser. Accepted; revisit only if a brand font is chosen.

### Alternatives rejected

- **Keep the plugin for variables.** It can't make modes, flattens aliases to values, and sets no
  scopes or code syntax. Native import does all four for free.
- **Keep the extractor for components.** It makes frames, not component sets, and bound Alert's
  colours to Button tokens (0% right).
- **Build components from captures.** Rebinding and componentising a capture is more work than
  building with `use_figma`.
- **Drop Code Connect.** The MCP rejection looked like a plan limit; the CLI route proved it isn't.

## Figma Dev Mode handoff

Written for the extractor-imported Button (2026-09-04). Code Connect now puts the React snippet in
Dev Mode for mapped components, and the extractor is being retired (see the ADR above), so this
section applies to components that aren't mapped yet. Confirmed by testing against the imported
Button component (2026-09-04, after the matching-logic fixes below):

- **Inspect panel**: selecting a bound fill/text/border color shows the actual Variable name (e.g.
  `semantic/button/primary/border`), not just a hex swatch — this is what a developer should read
  off to know which token a property is using. Not yet verified for numeric properties (corner
  radius, spacing, font size); confirm before relying on it there.
- **Code-snippet/CSS export is not reliable for this** — it emits literal computed values (hex/px),
  not `var()` references, even for a property that's genuinely bound to a Variable. Don't copy-paste
  Dev Mode's generated CSS expecting token references to come along with it.

**The actual handoff workflow**, given that: read the bound Variable's name off the Inspect panel,
then either (a) find the already-implemented binding in the component's own CSS in this repo (e.g.
`packages/components/src/components/Button.css` already encodes `semantic/button/primary/border` as
`var(--color-semantic-button-primary-border)`) if the component exists in code, or (b) look up the
matching `--custom-property` name directly in `packages/tokens/dist/css/tokens.css` (Variable path `a/b/c` →
custom property `--a-b-c`) if it doesn't yet.

**Getting the binding itself right depends on the import pipeline, not just Dev Mode.** Two real bugs
surfaced testing this (both fixed 2026-09-04, see `figma-plugin/code.js`'s `findColorVariable`):
components imported via `scripts/extract-component.mjs` were binding to root primitives instead of
semantic tokens when a semantic token's value happened to be a plain alias to a primitive (e.g.
`semantic/button/primary/text` vs. `primary`, both `#005b99`), and separately, two semantic tokens on
the same component that legitimately share a value (e.g. a variant's `text` and `border` are both
the same color at rest) could bind to the wrong one of the two. Both are resolved by preferring the
most specific match, and by matching against which CSS property is actually being bound rather than
value alone — but it's worth re-checking Inspect after any future import, not just trusting it
silently picked the intended token.

## Publishing Code Connect

Templates are published twice. A person publishes from the PR branch, so the snippet can be checked
in Dev Mode before merging. Then `.github/workflows/publish-code-connect.yml` publishes again when
the merge to `main` changes a `*.figma.ts` file or `figma.config.json`, so every template on
`main` is live. Republishing the same templates changes nothing. The workflow can also be run by
hand from the Actions tab, on `main` only (decided 2026-12-17, #89).

Publishing never unpublishes. When a template is deleted, or its `// url=` moves to another node,
the old node keeps its snippet until a person removes it, from `packages/components`:
`npx @figma/code-connect connect unpublish --node <old node URL> --label React`.

The workflow uses the `FIGMA_ACCESS_TOKEN` Actions secret: a Figma personal access token with only
the **File content: Read-only** and **Code Connect: Write** scopes. Figma tokens expire, and a 403
from the publish step usually means this one has. To rotate it:

1. In Figma, Settings → Security → Personal access tokens → Generate new token, with those two
   scopes and the longest expiry offered.
2. From the repo, `gh secret set FIGMA_ACCESS_TOKEN` and paste the token at the prompt (it isn't
   echoed). Never paste it into a chat or a file.
3. Run the workflow by hand from the Actions tab, on `main`, and check it passes.
4. Revoke the old token in Figma.

The token is only ever handled by a person: an agent never asks for it, reads it or prints it.

## Status taxonomy

Tracked on this repo's GitHub Project board (see `active_projects.md` for the project link
pattern used across Craig's repos) so "is this safe to use yet" is answerable without asking a
person:

```
Proposed → Tokens ready → Building → Figma ready → Documented
```

A component only reaches "Documented" once its Storybook doc page (contract above) is written
and its Figma library entry has all values bound to Variables. Code, Figma and docs merge in one
PR, so there's no separate "In Storybook" stage any more; the board keeps that option only for
older items.

## Source of truth by question

| Question                                         | Answer lives in                                                         |
| ------------------------------------------------ | ----------------------------------------------------------------------- |
| What's the current value of a token?             | `packages/tokens/tokens/*.json` / `packages/tokens/dist/css/tokens.css` |
| What does a component look like, in every state? | Storybook                                                               |
| Is this component ready to use?                  | GitHub Project board status                                             |
| How should I use this component?                 | Storybook doc page (component contract)                                 |

## Open items

All the pieces this process originally assumed didn't exist are done as of 2026-09-04: the semantic
token tier (scoped per-component, not a full upfront port), Storybook, a component contract template
(`docs/COMPONENT_CONTRACT_TEMPLATE.md`), and Figma components (imported via `scripts/extract-component.mjs`

- the plugin, bound to Variables) — all proven end-to-end on Button (issue #17, closed).

Remaining open questions (docs-site tool, governance model, token-gap audit, package structure,
framework scope, visual-regression approach) are tracked as GitHub issues on the
[project board](https://github.com/users/craigmcn/projects/19) — check that board for current status
rather than this list.
