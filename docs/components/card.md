# Component Contract: Card

Ported from albertcss's `_cards.scss`, scoped down (see "Out of scope" below). First built as the
second prototype component, then reworked through the build-component skill (#61).

This is the pre-build planning artifact — kept for the record. The published reference is
`packages/components/src/components/Card.mdx` (rendered in Storybook); treat that page as
canonical, not this one, per `docs/DESIGN_PROCESS.md` — "Documentation site."

## Figma

[Card component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=33-166) in the AlbertCSS Library file, built with `use_figma` (#61).
`Variant` (7) × `Title` (`text`, `heading`, `none`), plus `Title text` and `Body text`. Colours
bind to `Color` (Light/Dark modes): `semantic/card/bg`, the variant's `border`, `titleBg` and
`titleText`, and `semantic/text/default` for the body, which Card.css inherits from the page. Border
width binds to `border/width/base`, radius to `radius/md`, padding to `spacing/4`, and font sizes
to `font/size/base` (`font/size/lg` for a heading title). `Title=text` uses Inter Semi Bold, its weight
bound to `font/weight/semibold`. Text is 150% line height, the body's inherited 1.5 (#97; it was
Auto before Storybook's canvas set it). The body's `1em` child spacing has no Figma counterpart
(one text layer). Inter stands in for `system-ui` and Outfit Bold for the heading stack; heights
match Storybook. Code Connect: `Card.figma.ts` (`Title=heading`
writes `title={<h2>…</h2>}`, `Title=none` leaves `title` out).

The earlier sandbox frame (`Albert-CSS-Design-System`, node 66-1924) came from the extractor and
binds by value; it's superseded and retires with #59.

## Variants

| Variant     | Figma variable(s)                                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `default`   | `semantic/card/default/*` + shared `semantic/surface/default`, `semantic/text/default`, `semantic/border/default` |
| `primary`   | `semantic/card/primary/*`                                                                                         |
| `secondary` | `semantic/card/secondary/*`                                                                                       |
| `danger`    | `semantic/card/danger/*`                                                                                          |
| `info`      | `semantic/card/info/*`                                                                                            |
| `success`   | `semantic/card/success/*`                                                                                         |
| `warning`   | `semantic/card/warning/*`                                                                                         |

Each variant binds `border`/`titleBg`/`titleText` — see `packages/tokens/tokens/color.json`'s `color.semantic.card`
tree for the exact token names. `card.bg` (the outer card background) is a single shared value
across every variant, not per-variant.

In dark mode the `default` title background is `grey.900` (`#363640`), matching albertcss, where
`--silver` swaps to `$grey-900`. The first port kept `silver` in both modes, which put white
text on a light background (contrast 1.18:1); fixed in #61.

Layout: `radius.md`, `spacing.4` padding on the title and body, and a `border.width.base` (1px)
border, as in Button and Alert. Any element inside the title (typically a heading) gets `font.size.lg` (1.25rem; albertcss has 1.2rem,
which has no token) and no margin. Children of the body are spaced `1em` apart (em-based, so
literal). Plain-text titles stay at the body size, at weight 600 (`.card__title:not(:has(> *))`):
at the body's weight they didn't stand apart from the body. This isn't in albertcss; the weight is
`font.weight.semibold`. An element inside the title keeps its own weight.

**New this component**: `semantic/surface/default`, `semantic/text/default`, `semantic/border/default`
were extracted as top-level shared semantic tokens (not nested under `button` or `card`), since
Button's `default` variant and Card's `default` variant needed the identical light/dark swap values
— observed duplication, not speculative abstraction. `button.default.{bg,text,border}` now alias
these shared tokens too (refactored, values unchanged — verified against the resolved output before
and after).

## States

Card isn't interactive — no hover/focus/active states exist in albertcss's source.

| State    | Behavior / visual change | Notes                                                        |
| -------- | ------------------------ | ------------------------------------------------------------ |
| Default  | See variant table above  |                                                              |
| Hover    | N/A                      | Not an interactive element                                   |
| Focus    | N/A                      | Not focusable by default (no interactive content of its own) |
| Active   | N/A                      |                                                              |
| Disabled | N/A                      |                                                              |
| Error    | N/A                      | `danger` variant covers error/destructive framing            |
| Loading  | Not implemented          | No loading pattern exists for Card in albertcss              |

## Responsive behavior

No change across breakpoints — matches albertcss (cards aren't breakpoint-dependent).

## Accessibility

- **Focus order**: not itself focusable; any interactive content placed inside (buttons, links)
  follows normal DOM order.
- **ARIA role**: plain `<div>` — no role needed; it's a visual grouping, not a landmark or widget.
  If a card's title should be announced as a heading, wrap the `title` prop content in an actual
  heading element (`<h2>` etc.) yourself — `Card` renders whatever `title` is given, unopinionated
  about heading level, since that depends on the surrounding page structure.
- **Contrast requirements**: axe passes on every story in Light and Dark, including the default
  title in dark mode (white on `grey.900`, 11.9:1).
- **Keyboard interaction**: none — not an interactive element itself.

## Using outside React

`Card.tsx` is a thin wrapper — it renders a `<div class="card card--{variant}">` with an optional
`.card__title` and a `.card__body`. All styling lives in plain `Card.css` (`light-dark()` +
`var(--color-...)`/`var(--spacing-...)`/`var(--radius-...)`/`var(--font-size-...)` custom
properties, no React):

1. Load both stylesheets, in this order:
   ```html
   <link rel="stylesheet" href="packages/tokens/dist/css/tokens.css" />
   <link rel="stylesheet" href="packages/components/src/components/Card.css" />
   ```
2. Nothing to set for dark mode: `tokens.css` follows the OS colour scheme, and
   `data-theme="light"` or `"dark"` on an ancestor forces one.
3. Apply classes directly:
   ```html
   <div class="card card--primary">
     <div class="card__title"><h3>Card title</h3></div>
     <div class="card__body">Body content.</div>
   </div>
   ```
   - Base class: `card` (always).
   - Variant: `card--{default|primary|secondary|danger|info|success|warning}` — `card--default`
     isn't a real CSS rule (same no-op pattern as Button's `button--base`); the base `.card`/
     `.card__title` rules already are the default styling.
   - `.card__title` and `.card__body` are optional structural classes, not variant-dependent —
     omit `.card__title` entirely for a title-less card (matches `Card`'s `title` prop being
     optional).

## Out of scope for this pass

- The `--dark` forced-dark-style variant (same distinct-from-color-scheme-dark-mode concept
  excluded from Button, for the same reason)

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19) — issue #61.
