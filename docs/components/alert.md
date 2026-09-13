# Component Contract: Alert

Third component built through the process in `docs/DESIGN_PROCESS.md`. Ported from albertcss's
`_alerts.scss`, scoped down (see "Out of scope" below).

This is the pre-build planning artifact — kept for the record. The published reference is
`packages/components/src/components/Alert.mdx` (rendered in Storybook); treat that page as
canonical, not this one, per `docs/DESIGN_PROCESS.md` — "Documentation site."

## Figma

Not built yet — placeholder per `docs/COMPONENT_CONTRACT_TEMPLATE.md`. Add the frame link here once
it exists.

Extraction config: `component-configs/alerts.json` (selector `#alerts .alert`, scoped to the Alerts
gallery — an earlier unscoped `.alert` attempt also pulled in an unrelated alert used as an example
inside the Spacing section's "Legacy utilities" note). Building this config was also what surfaced
three real `scripts/extract-component.mjs` bugs, now fixed: inline `<code>`/`<a>` content inside
`.alert__text` was walked as a separate sibling frame instead of staying part of the sentence (see
`figma-plugin/README.md`'s "Known limitations"); and Font Awesome icon elements (`.alert__icon`,
`.alert__close`) captured as empty, zero-content frames instead of being excluded, since the icon
kit script is domain-restricted and never resolves against a local server — both are now dropped
from extraction rather than importing as blank space.

## Variants

| Variant   | Figma variable(s)                                                                         |
| --------- | ----------------------------------------------------------------------------------------- |
| `default` | `semantic/alert/default/*` + shared `semantic/surface/default`, `semantic/border/default` |
| `info`    | `semantic/alert/info/*`                                                                   |
| `success` | `semantic/alert/success/*`                                                                |
| `danger`  | `semantic/alert/danger/*`                                                                 |
| `warning` | `semantic/alert/warning/*`                                                                |

Each variant binds `border`/`text`/`focusRing` — see `packages/tokens/tokens/color.json`'s
`color.semantic.alert` tree for the exact token names. `alert.default.bg` (the background) is a
single shared value across every variant, not per-variant — matches albertcss, where only
`border-color` and `color` change per variant, never `background-color`.

**New this component**: `alert.default.text` uses `color.grey.800` (light) / `color.grey.100`
(dark) — a distinct value from the shared `semantic.text.default` token (black/white), confirmed
against albertcss's actual `--grey800` custom property, not assumed. `semantic.focusRing.{danger,info,success,warning}`
were extracted as shared semantic tokens: Button's per-variant `focusRing` values and Alert's
per-variant `focusRing` values are byte-for-byte identical (both derive from the same base color at
50% alpha) for those four variants — observed duplication, not speculative abstraction. Alert's
`default` focus ring stays its own token (`alert.default.focusRing`), since it's grey-800-based,
not grey-700-based like Button's default focus ring — those two are genuinely different values, not
a missed dedup.

## States

| State    | Behavior / visual change                                                    | Notes                                             |
| -------- | --------------------------------------------------------------------------- | ------------------------------------------------- |
| Default  | See variant table above                                                     |                                                   |
| Hover    | `.alert__close` opacity 0.5 → 1                                             | Only the close button has a hover state           |
| Focus    | `.alert__close`/link box-shadow ring, using the variant's `focusRing` token | Visibly distinct from hover (ring vs. opacity)    |
| Active   | N/A                                                                         |                                                   |
| Disabled | N/A                                                                         | Alert itself isn't a form control                 |
| Error    | N/A                                                                         | `danger` variant covers error/destructive framing |
| Loading  | Not implemented                                                             | No loading pattern exists for Alert in albertcss  |

## Responsive behavior

No change across breakpoints — matches albertcss (alerts aren't breakpoint-dependent, aside from
the `alert--overlay` variant, which is out of scope here).

## Accessibility

- **Focus order**: not itself focusable; the optional close button and any links inside follow
  normal DOM order.
- **ARIA role**: `role="alert"` by default (matches albertcss, and gives assistive tech a live-region
  announcement) — overridable via the standard `role` prop if a given usage doesn't want that
  (e.g. a static, non-urgent alert rendered at page load, where an announcement isn't wanted).
- **Contrast requirements**: not yet formally checked against WCAG AA for every variant pairing —
  the a11y addon (`@storybook/addon-a11y`) runs against every story here; check its panel.
- **Keyboard interaction**: the close button (when `onClose` is provided) is a native `<button>` —
  Enter/Space activate it, no custom key handling needed.

## Using outside React

`Alert.tsx` is a thin wrapper — it renders a `<div class="alert alert--{variant}" role="alert">`
with an optional `.alert__icon`, an always-present `.alert__text`, and an optional `.alert__close`
button. All styling lives in plain `Alert.css` (`light-dark()` + `var(--color-...)`/
`var(--spacing-...)`/`var(--radius-...)` custom properties, no React):

1. Load both stylesheets, in this order:
   ```html
   <link rel="stylesheet" href="packages/tokens/dist/css/tokens.css" />
   <link rel="stylesheet" href="packages/components/src/components/Alert.css" />
   ```
2. Set `color-scheme: light dark;` on `:root` — same requirement as Button/Card, not bundled into
   `Alert.css` itself.
3. Apply classes directly:
   ```html
   <div class="alert alert--info" role="alert">
     <div class="alert__icon"><!-- your icon markup --></div>
     <div class="alert__text">Informational message</div>
     <button type="button" class="alert__close" aria-label="Close">
       &times;
     </button>
   </div>
   ```
   - Base class: `alert` (always).
   - Variant: `alert--{default|info|success|danger|warning}` — `alert--default` isn't a real CSS
     rule (same no-op pattern as Button's `button--base`); the base `.alert` rule is already the
     default styling.
   - Size: `alert--sm` is the only size modifier (no `alert--base`, same no-op pattern).
   - `.alert__icon` and `.alert__close` are optional structural classes; `.alert__text` is always
     present.
   - Wiring the close button's click handler (hide vs. remove from the DOM) is left entirely to the
     surrounding code — see "Out of scope" below for why this differs from albertcss's own JS.

## Out of scope for this pass

- The `alert--overlay` variant (positioned/fixed-width overlay banner) — a layout concern distinct
  from the color/severity variants this pass covers.
- albertcss's `alert--removable` class and its vanilla-JS close handler (`src/js/alerts.js`), which
  chooses between `display: none` (hide) and removing the node from the DOM. `Alert` instead exposes
  a single `onClose` callback and lets the parent decide whether to stop rendering it — React's own
  conditional-rendering model already covers both cases the vanilla version special-cased, so no
  `removable` prop or internal open/closed state was added.
- A bundled close icon — albertcss's close button uses a Font Awesome glyph; neither Button nor Card
  bundle an icon dependency, so `Alert` follows suit and renders a plain `&times;` character instead
  (overridable by passing different content, since `Alert` doesn't currently expose a `closeIcon`
  prop — add one if a real consumer needs to customize it).

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19).
