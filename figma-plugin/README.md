# Albert CSS Token Sync (Figma plugin)

A small local Figma plugin with two jobs:

1. Reads this repo's `tokens/*.json` (DTCG format) and creates/updates Figma Variables from it. Built
   instead of Tokens Studio because Tokens Studio's GitHub/multi-file sync is a paid feature
   (~$250/yr) — not worth it for a personal project.
2. Imports real HTML/CSS components (e.g. from `albertcss`'s style guide) as Auto Layout frames, bound
   to the Variables from (1) wherever a computed value matches one — see "Importing components" below.

## What it creates

Three single-mode collections — not modes within one collection, because Figma restricts multi-mode
variable collections (Light/Dark as modes) to paid plans, and this is meant to stay free:

- **Color** — light values.
- **Color Dark** — tokens under `color.dark-mode.*` supply the value for the handful of colors that have
  one (`primary`, `secondary`, `green`, `info`, `red`, `warning`, `pink`); everything else falls back to
  the same value as `Color`.
- **Primitives** — everything else (`spacing`, `radius`, `font`, `breakpoint`). Figma's numeric
  properties (corner radius, auto-layout gap/padding, etc.) only bind to FLOAT variables in px with no
  unit, so `rem`/`px` dimensions are converted to a plain px number (16px base) rather than kept as a
  unit string. The one exception is `radius.circle` (`50%`) — a percentage has no static px equivalent
  since it scales with element size in CSS, so that one stays a STRING and won't appear as a bindable
  option on corner radius.

Re-running the plugin updates existing variables by name rather than duplicating them, so it's safe to
sync repeatedly as `tokens/*.json` changes.

## Install (local dev plugin, one-time)

1. Open the Figma desktop app.
2. Menu → **Plugins → Development → Import plugin from manifest…**
3. Select `figma-plugin/manifest.json` in this repo.

## Use

1. Open the Figma file you want variables in.
2. **Plugins → Development → Albert CSS Token Sync**.
3. In the plugin panel, select all five files from `tokens/` (`color.json`, `spacing.json`,
   `radius.json`, `typography.json`, `breakpoint.json`) — multi-select in the file picker.
4. Click **Sync to Figma Variables**.

## Importing components

Turns real, already-styled HTML into Figma frames instead of hand-drawing "pictures" of components —
built because the design work this repo exists to fix started from designer-managed Figma files that
had to be reverse-engineered back into CSS. Two steps, since the extractor needs a real browser
(Playwright) and can't run inside Figma's plugin sandbox:

1. **Extract.** From this repo's root:

   ```
   yarn extract-component --source /path/to/albertcss/dist/index.html \
     --selector "#buttons p:has(> .button--link) > .button" --name button
   ```

   This renders the page in headless Chromium and walks the DOM under `--selector`, recording layout
   (Auto Layout–relevant: flex direction/gap/alignment, padding, border-radius) and computed style
   (fill, border, font) for each matched element and its children, into
   `figma-import/<name>.json` (gitignored — regenerate from source rather than committing).

   `--source` must point at a **built** page (e.g. `albertcss`'s `dist/`, not `src/`) since Albert CSS's
   own SCSS isn't compiled there. A local static server is spun up automatically to serve it — plain
   `file://` navigation breaks on albertcss's own trailing-slash redirect script.

2. **Import.** In the plugin panel (**Plugins → Development → Albert CSS Token Sync**), scroll to
   "Import component", pick the `figma-import/<name>.json` file, and click **Import component**. Each
   matched element becomes a frame (or text node, for a plain leaf) with Auto Layout mirroring its
   flexbox layout; any fill, border color, corner radius, padding, gap, or font size that matches an
   already-synced Variable is bound to it rather than set as a flat literal — sync tokens first, or the
   import falls back to literals for everything.

**Known limitations:** flex layouts only (block/grid containers fall back to a vertical stack, no real
grid support); pseudo-states (`:hover`, `:focus`, dark mode) aren't captured, only the element's resting
computed style; system fonts (`system-ui` etc.) aren't installed in Figma so text always renders in
Inter instead.

## Workflow

Token sync only pushes **code → Figma**, one direction. There's no automated Figma → GitHub push
(that's the part Tokens Studio's paid tier would have handled). If a value gets explored in Figma first,
port the change back into `tokens/*.json` by hand, then re-run the plugin so both stay in sync.
Component import is one-shot/one-directional too — re-running it creates new frames rather than
updating previously imported ones.
