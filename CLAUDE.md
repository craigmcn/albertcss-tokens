# Albert CSS Tokens — Claude Code Guide

## Origin and goal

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
just a CSS file someone hands them. That reframes the Storybook/demonstrable-component layer (see "Not
yet done" below) from a nice-to-have into one of the core deliverables, alongside the Figma variable sync
— and means tooling/process choices in this repo should be made with an eye to "would this generalize to
an org-wide design system," not just "does this work for one repo."

Deliberately a **separate repo from `albertcss`**, not a branch or subfolder of it — this is a distinct
mission (token pipeline + Figma sync + demonstrable design system) and the user did not want to risk
working inside the `albertcss` codebase while figuring this out. See
[[feedback_working_style]]/[[project_figma_plugin_decision]]: this rules out both editing and forking
`albertcss` directly — the parity component framework being built here is new work in this repo, informed
by `albertcss`'s values and patterns, not a copy of its code.

## Chosen approach: code-first, Figma synced via a custom plugin

The user's working preference is to define the system in code first (comfortable with SCSS/CSS custom
properties already), even though their past working experience has been Figma-first, designer-managed.
Considered and rejected: starting from a hand-authored Figma file with no code linkage (perpetuates the
original problem — someone still has to eyeball values).

Pipeline:

1. **`packages/tokens/tokens/*.json`** — canonical token source, DTCG format (`$type`/`$value`), seeded from Albert CSS's
   actual `_variables.scss` values (colour palette incl. dark-mode pairs, spacing base, border-radius
   scale, font sizes/line-height, breakpoints).
2. **Style Dictionary v5** (`packages/tokens/style-dictionary.config.js`) builds two outputs:
   `dist/css/tokens.css` (CSS custom properties) and `dist/figma/` (one DTCG 2025.10 file per Figma
   mode, via the custom formats in `packages/tokens/figma-export.js`). `scripts/validate-tokens.js`
   runs first on every build, so in CI too.
3. **Figma's native variable import** loads `dist/figma/` into the
   [AlbertCSS Library](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library) file:
   `Primitives` (one mode) and `Color` (Light/Dark modes). A person runs it (UI only); scopes the
   import loses are reapplied afterwards. Steps: "Importing variables" in `docs/DESIGN_PROCESS.md`.
   The old `figma-plugin/` sync (split `Color` / `Color Dark` collections) still works on the new
   value shapes but only serves the sandbox file, and retires with #59.
4. **Components** are built in the library with the Figma MCP server's `use_figma`, bound to those
   variables and audited by variable name; **Code Connect** templates (`*.figma.ts`) are published
   with the CLI. Figma components bind to variables, never to raw values.
5. **One-directional only** — code → Figma; no automated Figma → GitHub round-trip. See "Rejected:
   Tokens Studio" below for why, and the manual fallback.

### Rejected: Tokens Studio for Figma

Originally planned (see git history / early README) to use the Tokens Studio plugin, which supports a
full GitHub round-trip (push Figma edits back as a PR against `packages/tokens/tokens/*.json`). Rejected once it became
clear that GitHub sync and multi-file storage are gated behind Tokens Studio's paid Pro tier
(~$250/yr) — not worth it for a personal project. The custom plugin in `figma-plugin/` covers the
code → Figma direction for free using Figma's own Plugin API; if a value is explored in Figma first, it
has to be ported back into `packages/tokens/tokens/*.json` by hand and the plugin re-run — no PR-based round-trip.
Revisit Tokens Studio only if the round-trip direction becomes a real pain point worth paying for.

## Designer/developer handoff process

See `docs/DESIGN_PROCESS.md` for the full process: token tiers (primitive/semantic/component),
the Atomic Design mapping between Figma and Storybook, the component contract template
(`docs/COMPONENT_CONTRACT_TEMPLATE.md`), and the status taxonomy tracked on the GitHub Project board.
Drafted 2026-09-04, before the semantic token tier or Storybook exist — the doc's "Open items" section
tracks what it still assumes.

## Road to 1.0.0

`docs/ROADMAP-1.0.md` (2026-12-04) is the plan from albertcss `0.18` to AlbertCSS `1.0.0`. It covers
what 1.0 promises as public API, the research that reverses earlier free-plan workarounds (Figma
Professional plus the Figma MCP server's `use_figma` writes, DTCG 2025.10, Style Dictionary v5,
Storybook MCP), the PO decisions (all seven made 2026-12-04, including the pinned major/minor/exact CDN scheme), and the phases. Delivery order: Alert is the
pilot through the new process, then Button and Card are reworked, then the remaining atoms and
molecules. Figma Professional (one Full seat) was bought 2026-12-04, which replaced the free-plan
workarounds (split Light/Dark collections, no MCP writes).

Status (2026-12-04, branch `feat/alert-v1`):

- **Done:** Phase 0 spikes A–D (`docs/spikes/`) and their ADR ("ADR: Figma build path for 1.0" in
  `docs/DESIGN_PROCESS.md`); #50 (Style Dictionary v5, 2025.10 shapes, token validation); #52
  (Light/Dark modes via native import); the Alert pilot (#41): component set in the library
  (node `7:21`), Code Connect published, story renamed `Components/Alert`.
- **Next:** Button and Card reworks (#60, #61) through the same path; the build-component skill
  (#56, lessons from the pilot are on the issue); text and effect styles (#53); retire the extractor
  and plugin import panel (#59).
- **Open questions:** whether re-importing variables keeps component bindings and the reapplied
  scopes (first real token change will show); Code Connect publishing from CI needs a repository
  secret, until then a person runs `connect publish` with a short-lived token.

## Open work — tracked in the GitHub Project

As of 2026-09-04, outstanding work is tracked as GitHub Issues on this repo's
[GitHub Project board](https://github.com/users/craigmcn/projects/19) (`albertcss-tokens Roadmap`) —
same pattern as the rest of Craig's repos (see `active_projects.md`). Check that board for current
status rather than this file. It includes the semantic token tier, Storybook scaffold, Figma component
library, a11y tooling, and several open decisions (docs-site approach, governance, package structure,
framework scope) — plus a deliberately deferred backlog (CI/branch protection, test suite, versioning
strategy research).

**Bridging into `albertcss`'s real SCSS is intentionally deferred, not tracked as an open issue.**
Considered (2026-08-27) wiring `_variables.scss`/`_root.scss` in the actual `albertcss` repo to consume
generated tokens instead of duplicating values, and backed off — that would mean editing (or forking) a
live production CSS framework other work depends on, which reopens exactly the risk this repo was split
out to avoid (see "Origin and goal" above). No fork of `albertcss` either. Revisit only once this repo's
own pipeline is further proven out, as a deliberate, separate, later piece of work — add it as an issue
if and when it's actually picked up.

**Eventual end state (stated explicitly 2026-09-04, not yet scheduled or issued):** the split from
`albertcss` is a working scaffold, not the permanent shape. At some point this repo and `albertcss`
need to sync, merge, or otherwise combine so that Albert CSS itself ends up managed through this
project's tooling (Figma + Storybook + token pipeline), rather than the two staying permanently
parallel — i.e. this repo's outputs become _the_ way Albert CSS is authored and governed, not a
side project describing it. No shape (merge direction, timeline, whether `albertcss` folds into this
repo or vice versa) has been decided; don't assume one when doing forward-looking work. Revisit once
this repo's own pipeline and component layer are further proven out, same as the SCSS-bridging item
above — these are likely the same eventual piece of work, not two.

Until then, treat **token/variable de-duplication as a standing principle for all work in this
repo**, not just a one-off goal: whenever a value could reasonably be expressed as a design token
(`packages/tokens/tokens/*.json`) with SCSS variables and CSS custom properties all deriving from — or at least
documented as equal to — that one source, prefer that over a fresh hardcoded literal, even for
small or seemingly one-off values. See `docs/DESIGN_PROCESS.md` ("Derived values aren't tokens")
for how to judge when something _shouldn't_ get its own token (e.g. a value that's provably derived
from another one, like the button-group border-collapse offset) versus when it should.

## Key decisions

- DTCG token format (`$type`/`$value`) chosen over a flatter custom JSON shape because it's what Style
  Dictionary v4 (and Tokens Studio, had it been used) consume natively — avoids writing a translation
  layer, and keeps the door open to Tokens Studio later without reshaping the source files.
- Style Dictionary v5 and DTCG 2025.10 value shapes (colour and dimension objects), 2026-12-04 (#50):
  Figma's native variable import accepts only these. `validate-tokens.js` checks them on every build.
  Values with no 2025.10 shape yet (shadows, easing keywords, `50%`) are typed `string` for now.
- Figma build path (ADR, 2026-12-04, #49): variables by native import, components by `use_figma`,
  Code Connect by CLI, `generate_figma_design` captures for page references only. Code Connect is
  kept on Professional: the MCP server can't create mappings, but the CLI can. Professional allows
  one active Code Connect library (now the AlbertCSS Library) and one framework (React).
- In the `Color` collection each semantic colour aliases the palette colour it resolves to in that
  mode, never another semantic colour: matches the CSS, where a token with no dark-mode entry keeps
  its light value (an alias inside a moded collection follows the mode instead). Cross-collection
  aliases import by name (`com.figma.aliasData`), no IDs needed.
- Token values are direct ports of `albertcss`'s `_variables.scss` (not `_root.scss`'s semantic/light-dark
  pairs) — this repo starts at the primitive-token layer; semantic tokens (e.g. `bodyBg`, `focusShadow`
  light/dark pairs) are a later layer once the primitive sync is proven out.
- Node 24.14.1 (matches `albertcss`'s `.node-version`), Yarn 4.14.1 via Corepack — consistent with the
  rest of Craig's repos even though this repo's toolchain (Style Dictionary, no Gulp/Vite) is otherwise
  new.
- Yarn workspaces monorepo (`packages/tokens`, `packages/components`), decided 2026-09-05 (issue
  #10) — not a flat single package, not separate repos. Lets tokens and components version
  independently later without cross-repo coordination overhead. See `docs/DESIGN_PROCESS.md`
  ("Package/repo structure") for the full reasoning.
- React/TS/Storybook is the built component layer, not a React-only mandate, decided 2026-09-06
  (issue #11) — the CSS underneath each component has no React coupling and is already usable from
  any framework, same as albertcss itself; no web-components compile target investment until an
  actual non-React consumer exists. See `docs/DESIGN_PROCESS.md` ("Component framework scope").
- CI added 2026-09-11 (issue #18): `.github/workflows/test.yml` (format:check → lint → typecheck →
  build → build-storybook) + `.github/CODEOWNERS`. The usual branch-ruleset half of this pattern is
  **not** applied — this repo is private, and branch protection is gated behind GitHub Pro for
  private repos (free only on public repos, unlike `colours`/`sudoku`). See `docs/DESIGN_PROCESS.md`
  ("CI: workflow added, branch ruleset blocked on the private-repo Pro gate").
