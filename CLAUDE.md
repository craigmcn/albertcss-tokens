# Albert CSS Tokens — Claude Code Guide

## Origin and goal

Spun out of a conversation in the `albertcss` repo (2026-08-26) about improving a recurring pain point:
past design work started from Figma files managed by a designer, requiring manual inspection of every
layer (text, rectangle, etc.) to reverse-engineer colour/border/font values before hand-coding CSS.
Albert CSS already centralizes those values in `_variables.scss`/`_root.scss`. The goal here is to make
that the *single source of truth*, synced into Figma as real Figma Variables, so no value is ever
eyeballed again in either direction.

Deliberately a **separate repo from `albertcss`**, not a branch or subfolder of it — this is a distinct
mission (token pipeline + Figma sync + demonstrable design system) and the user did not want to risk
working inside the `albertcss` codebase while figuring this out.

## Chosen approach: code-first, Figma synced via Tokens Studio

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
3. **Tokens Studio for Figma** (plugin, not yet installed/configured as of repo creation) imports the same
   `tokens/*.json` to create Figma Variables. Figma components should bind to variables, never to raw
   hex/px values, so Figma and code cannot silently drift apart.
4. **Round-trip via GitHub** — Tokens Studio supports pushing Figma-side token edits back to a GitHub
   branch/PR. Any value changed in Figma becomes a reviewable diff against `tokens/*.json`, same as any
   other code change, before it's merged and rebuilt.

## Not yet done (next steps as of repo creation)

- No Figma file exists yet — user is willing to build one and define variables in it.
- Tokens Studio plugin not yet installed/connected to this repo.
- Albert CSS's own SCSS is not yet wired to consume `dist/css/tokens.css` — today's `_root.scss` is
  hand-written independently in the `albertcss` repo. Bridging the two (Albert CSS importing generated
  tokens instead of duplicating values) is a deliberate later step, not done at scaffold time.
- No Storybook/demonstrable component layer yet — the user's longer-term aim is a "fully featured, tested,
  testable, demonstrable design system," of which this tokens pipeline is the foundation layer.
- No test suite yet.

## Key decisions

- DTCG token format (`$type`/`$value`) chosen over a flatter custom JSON shape because it's what Tokens
  Studio and Style Dictionary v4 both consume natively — avoids writing a translation layer.
- Token values are direct ports of `albertcss`'s `_variables.scss` (not `_root.scss`'s semantic/light-dark
  pairs) — this repo starts at the primitive-token layer; semantic tokens (e.g. `bodyBg`, `focusShadow`
  light/dark pairs) are a later layer once the primitive sync is proven out.
- Node 24.14.1 (matches `albertcss`'s `.node-version`), Yarn 4.14.1 via Corepack — consistent with the
  rest of Craig's repos even though this repo's toolchain (Style Dictionary, no Gulp/Vite) is otherwise
  new.
