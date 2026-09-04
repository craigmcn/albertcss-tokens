# Albert CSS Tokens — Claude Code Guide

## Origin and goal

Spun out of a conversation in the `albertcss` repo (2026-08-26) about a recurring pain point from *other*
projects (not albertcss itself): past design work elsewhere started from Figma files managed by a
designer, requiring manual inspection of every layer (text, rectangle, etc.) to reverse-engineer
colour/border/font values before hand-coding CSS. Albert CSS already centralizes its own values in
`_variables.scss`/`_root.scss`, which made it the natural seed/reference for a project meant to fix that
pattern generally — not because albertcss itself had the reverse-engineering problem.

**The larger goal (stated explicitly 2026-08-27):** build a well-organized design-system project with
best practices across Figma, code, Storybook, and any other tooling that best practice calls for — using
albertcss's values as the starting seed and rough parity target for
[albertcss.craigmcn.com](https://albertcss.craigmcn.com/)'s component surface, but not limited to
copying it. Craig's own framing: this is explicitly a *learning exercise* in how to build something like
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

1. **`tokens/*.json`** — canonical token source, DTCG format (`$type`/`$value`), seeded from Albert CSS's
   actual `_variables.scss` values (colour palette incl. dark-mode pairs, spacing base, border-radius
   scale, font sizes/line-height, breakpoints).
2. **Style Dictionary** (`style-dictionary.config.js`) transforms `tokens/*.json` → `dist/css/tokens.css`
   (CSS custom properties). This is the mechanism that will eventually feed Albert CSS's own
   `_root.scss` pattern, rather than hand-writing `--primary: #005b99;` again.
3. **`figma-plugin/`** — a small local Figma plugin (see `figma-plugin/README.md`) that reads the same
   `tokens/*.json` and creates/updates Figma Variables across three single-mode collections — "Color",
   "Color Dark", "Primitives" (Light/Dark as separate collections rather than modes within one, since
   Figma gates multi-mode collections behind paid plans). Figma components should bind to variables,
   never to raw hex/px values, so Figma and code cannot silently drift apart.
4. **One-directional only, for now** — the plugin only pushes code → Figma; there's no automated
   Figma → GitHub round-trip. See "Rejected: Tokens Studio" below for why, and the manual fallback.

### Rejected: Tokens Studio for Figma

Originally planned (see git history / early README) to use the Tokens Studio plugin, which supports a
full GitHub round-trip (push Figma edits back as a PR against `tokens/*.json`). Rejected once it became
clear that GitHub sync and multi-file storage are gated behind Tokens Studio's paid Pro tier
(~$250/yr) — not worth it for a personal project. The custom plugin in `figma-plugin/` covers the
code → Figma direction for free using Figma's own Plugin API; if a value is explored in Figma first, it
has to be ported back into `tokens/*.json` by hand and the plugin re-run — no PR-based round-trip.
Revisit Tokens Studio only if the round-trip direction becomes a real pain point worth paying for.

## Designer/developer handoff process

See `docs/DESIGN_PROCESS.md` for the full process: token tiers (primitive/semantic/component),
the Atomic Design mapping between Figma and Storybook, the component contract template, and the
status taxonomy tracked on the GitHub Project board. Drafted 2026-09-04, before the semantic
token tier or Storybook exist — the doc's "Open items" section tracks what it still assumes.

## Not yet done (next steps as of repo creation)

- No Figma file exists yet — user is willing to build one and define variables in it.
- `figma-plugin/` is built but not yet installed/run against a real Figma file (needs "Import plugin
  from manifest" in Figma desktop, then a first sync — see `figma-plugin/README.md`).
- **Bridging into `albertcss`'s real SCSS is intentionally deferred, not "next."** Considered (2026-08-27)
  wiring `_variables.scss`/`_root.scss` in the actual `albertcss` repo to consume generated tokens
  instead of duplicating values, and backed off — that would mean editing (or forking) a live production
  CSS framework other work depends on, which reopens exactly the risk this repo was split out to avoid
  (see "Origin and goal" above: don't risk working inside `albertcss` while this is still being figured
  out). No fork of `albertcss` either. Revisit only once this repo's own pipeline (tokens, Figma sync,
  Storybook/demo layer) is further proven out, as a deliberate, separate, later piece of work.
- **No Storybook/component layer yet — this is a core deliverable, not a someday item** (see "The larger
  goal" above). Building components here that reach parity with what `albertcss.craigmcn.com` provides,
  from `tokens/*.json` / `dist/css/tokens.css` directly, is one of the two main pieces of work left in
  this repo (alongside the Figma sync, which is now working). Not started as of 2026-08-27.
- No test suite yet.
- No CI/branch protection yet (no `.github/` at all) — the rest of Craig's repos have a GitHub Actions
  workflow + CODEOWNERS + branch ruleset; not yet ported here.

## Key decisions

- DTCG token format (`$type`/`$value`) chosen over a flatter custom JSON shape because it's what Style
  Dictionary v4 (and Tokens Studio, had it been used) consume natively — avoids writing a translation
  layer, and keeps the door open to Tokens Studio later without reshaping the source files.
- Token values are direct ports of `albertcss`'s `_variables.scss` (not `_root.scss`'s semantic/light-dark
  pairs) — this repo starts at the primitive-token layer; semantic tokens (e.g. `bodyBg`, `focusShadow`
  light/dark pairs) are a later layer once the primitive sync is proven out.
- Node 24.14.1 (matches `albertcss`'s `.node-version`), Yarn 4.14.1 via Corepack — consistent with the
  rest of Craig's repos even though this repo's toolchain (Style Dictionary, no Gulp/Vite) is otherwise
  new.
