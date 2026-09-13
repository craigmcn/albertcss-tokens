# Albert CSS Token Sync (Figma plugin)

A small local Figma plugin with two jobs:

1. Reads this repo's `packages/tokens/tokens/*.json` (DTCG format) and creates/updates Figma Variables from it. Built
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
- **Primitives** — everything else (`spacing`, `radius`, `font`, `breakpoint`, `border`). Figma's numeric
  properties (corner radius, auto-layout gap/padding, etc.) only bind to FLOAT variables in px with no
  unit, so `rem`/`px` dimensions are converted to a plain px number (16px base) rather than kept as a
  unit string. The one exception is `radius.circle` (`50%`) — a percentage has no static px equivalent
  since it scales with element size in CSS, so that one stays a STRING and won't appear as a bindable
  option on corner radius.

Re-running the plugin updates existing variables by name rather than duplicating them, so it's safe to
sync repeatedly as `packages/tokens/tokens/*.json` changes.

## Install (local dev plugin, one-time)

1. Open the Figma desktop app.
2. Menu → **Plugins → Development → Import plugin from manifest…**
3. Select `figma-plugin/manifest.json` in this repo.

## Use

1. Open the Figma file you want variables in.
2. **Plugins → Development → Albert CSS Token Sync**.
3. In the plugin panel, select all the JSON files from `packages/tokens/tokens/` (`color.json`,
   `spacing.json`, `radius.json`, `typography.json`, `breakpoint.json`, `border.json`,
   `motion.json`, `elevation.json`, `grid.json`, `container.json`) — multi-select in the file
   picker.
4. Click **Sync to Figma Variables**.

## Importing components

Turns real, already-styled HTML into Figma frames instead of hand-drawing "pictures" of components —
built because the design work this repo exists to fix started from designer-managed Figma files that
had to be reverse-engineered back into CSS. Two steps, since the extractor needs a real browser
(Playwright) and can't run inside Figma's plugin sandbox:

1. **Extract.** Two CLI modes, from this repo's root:

   - **Single selector**, for a one-off:
     ```
     yarn extract-component --source /path/to/albertcss/dist/index.html \
       --selector "#buttons p:has(> .button--link) > .button" --name button
     ```
   - **Batch**, for a whole section's worth of variants/groups in one page load — see
     `component-configs/buttons.json` for a worked example (outlined/dark/sizes/plain groups/radio
     group/checkbox group):

     ```
     yarn extract-component --config component-configs/buttons.json
     ```

     A config is `{ "name", "source", "out", "targets": [{ "name", "selector" }, ...] }`; each target
     becomes one named group in the output. `--source` on the CLI overrides the config's `source`.

     Config `source` paths are relative, resolved against this repo's root, on the convention that
     `albertcss` is checked out as a **sibling directory** (e.g. `../albertcss/dist/index.html`,
     matching `active_projects.md`'s repo layout under `~/Web/`) — run `yarn extract-component` from
     the repo root, not a subdirectory. If your checkout doesn't follow that layout, pass `--source`
     on the CLI to override rather than editing the committed config.

   Either mode renders the page in headless Chromium and walks the DOM under each selector, recording
   layout (Auto Layout–relevant: flex direction/gap/alignment, padding, border-radius) and computed
   style (fill, border, font) for every matched element and its children — **once per theme**
   (`--themes light,dark` by default) — into `figma-import/<name>.json` (gitignored — regenerate from
   source rather than committing). Output shape: `{ source, extractedAt, groups: [{ name, selector,
themes: { light: [...], dark: [...] } }] }`.

   Elements that are visually hidden (`display:none`, `visibility:hidden`, zero opacity, zero area, or
   the `clip-path` sr-only trick albertcss uses to hide native `<input>`s behind styled
   `.button-group__input` labels) are skipped during the walk rather than imported as empty nodes — this
   also means a `[data-color="light"/"dark"]` + `.d-none` swatch pair (as in the Cards section) resolves
   correctly per theme with no special-casing: whichever swatch is hidden for the active theme is simply
   never walked.

   Dark mode here isn't a live CSS media query — albertcss's `darkMode.js` reads
   `matchMedia('(prefers-color-scheme: dark)')` once at load and bakes the result into an
   `html[data-mode]` attribute the CSS keys off — so the extractor sets Playwright's `colorScheme`
   emulation **before navigating**, and reloads the page per theme rather than re-querying in place.

   `--source` must point at a **built** page (e.g. `albertcss`'s `dist/`, not `src/`) since Albert CSS's
   own SCSS isn't compiled there. A local static server is spun up automatically to serve it — plain
   `file://` navigation breaks on albertcss's own trailing-slash redirect script.

2. **Import.** In the plugin panel (**Plugins → Development → Albert CSS Token Sync**), scroll to
   "Import component", pick the `figma-import/<name>.json` file, and click **Import component**. Each
   group becomes a section frame with one row per captured theme; each matched element in a row becomes
   a frame (or text node, for a plain leaf) with Auto Layout mirroring its flexbox layout. Any fill,
   border color, corner radius, padding, gap, or font size that matches an already-synced Variable is
   bound to it rather than set as a flat literal — light-themed components bind against the "Color"
   collection, dark-themed components against "Color Dark" — so sync tokens first, or the import falls
   back to literals for everything.

**Known limitations:** flex layouts only (block/grid containers fall back to a vertical stack, no real
grid support); only the resting computed style is captured, not interactive pseudo-states
(`:hover`/`:focus`/`:active`); system fonts (`system-ui` etc.) aren't installed in Figma so text always
renders in Inter instead; an inline `<code>`/`<a>` inside a sentence (e.g. Alert's "...using
`alert--sm` modifier") flattens into the surrounding plain text rather than keeping its own styling,
since a single Figma text node can't hold per-run rich formatting; Font Awesome icons never appear —
albertcss's icon kit script is domain-restricted (allowlisted to `albertcss.craigmcn.com`) and 404s
when requested from the extractor's local server, so any element whose only content is a Font Awesome
glyph (an alert's icon, its close button) renders with zero width and is dropped entirely rather than
importing as an empty frame — add the glyph by hand in Figma after import.

## Workflow

Token sync only pushes **code → Figma**, one direction. There's no automated Figma → GitHub push
(that's the part Tokens Studio's paid tier would have handled). If a value gets explored in Figma first,
port the change back into `packages/tokens/tokens/*.json` by hand, then re-run the plugin so both stay in sync.
Component import is one-shot/one-directional too — re-running it creates new frames rather than
updating previously imported ones.
