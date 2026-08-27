# Albert CSS Token Sync (Figma plugin)

A small local Figma plugin that reads this repo's `tokens/*.json` (DTCG format) and creates/updates
Figma Variables from it. Built instead of Tokens Studio because Tokens Studio's GitHub/multi-file sync
is a paid feature (~$250/yr) — not worth it for a personal project.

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

## Workflow

This only pushes **code → Figma**, one direction. There's no automated Figma → GitHub push (that's the
part Tokens Studio's paid tier would have handled). If a value gets explored in Figma first, port the
change back into `tokens/*.json` by hand, then re-run the plugin so both stay in sync.
