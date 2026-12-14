# Component Contract: Icon

A wrapper that sizes any inline SVG icon to the text around it (Phase 3, batch 1; #122). Ported
from albertcss's `_icons.scss` (`.icon`, `.icon--fw`). Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Icon.mdx` in `packages/components/src/components/`.

## What it wraps

Icon doesn't ship icons. It takes one SVG as its child (a Font Awesome `<FontAwesomeIcon>`, an
SVG from another set, or hand-written `<svg>`) and makes it sit in a line of text: 1em tall, its
own width, on the baseline, in the text colour. That keeps this package free of an icon
dependency, as Alert already is (its close button is a plain `&times;`).

albertcss puts `.icon` on the `<svg>` itself and also restyles Font Awesome's
`.svg-inline--fa`. Here `<Icon>` renders `<span class="icon">` around the SVG, so it works with
any library's markup, and the CSS also accepts `.icon` on a bare `<svg>`, as albertcss's markup
has it.

## Figma

Built with `use_figma` (#122), on its own page of the AlbertCSS Library:
[Icon component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=134-355).
`Width` (auto, fixed) × `Size` (2xs, xs, sm, base, lg, xl, 2xl), so 14 variants, and a `Glyph`
slot. `base` is 16px tall, the others 10–32px by the ratios below; a fixed variant is 1.25× its
height wide. The library has no icon set, so the slot holds a placeholder check, stroked with
`semantic/text/default` (14/14 checks by name); designers drop their own icon in and size it to
the variant's height, since slot content doesn't scale with the variant.

Everything else stays literal, as in the CSS. Figma can't show the baseline nudge, and an
instance next to larger text is scaled by hand, as the set's description says. Code Connect
(`Icon.figma.ts`) maps `Size` to `size` (leaving out `base`), `Width=fixed` to `fixedWidth`, and
the slot to the child; the drawn placeholder has no code, so it shows as a comment.

## Tokens

None. Everything is em-based and follows the text, so it stays literal, as in albertcss:

| Value          | Literal            | albertcss         |
| -------------- | ------------------ | ----------------- |
| Height         | `1em`              | `1em`             |
| Width          | `auto` (its ratio) | `auto`            |
| Baseline shift | `-0.125em`         | `-0.125em`        |
| Fixed width    | `1.25em`           | `0.875em` (below) |
| Relative sizes | `0.625em`–`2em`    | none (below)      |
| Colour         | `currentColor`     | inherited         |

## Variants

`<Icon>` renders `<span class="icon …">` around its child. Every other prop goes to the span.

| Prop         | Values                               | Default | CSS / attributes                                            |
| ------------ | ------------------------------------ | ------- | ----------------------------------------------------------- |
| `size`       | `2xs`, `xs`, `sm`, `lg`, `xl`, `2xl` | (none)  | `icon--<size>`                                              |
| `fixedWidth` | boolean                              | `false` | `icon--fw`                                                  |
| `label`      | string                               | (none)  | none: `aria-hidden="true"`; set: `role="img"`, `aria-label` |

- **Size:** by default an icon is the size of the text around it. `size` scales it relative to
  that text, with Font Awesome's ratios and baseline nudges, so an icon sized here lines up with an
  `fa-*`-sized one (agreed; albertcss has no sizes):

  | `size` | `font-size` | `vertical-align` | At 16px |
  | ------ | ----------- | ---------------- | ------- |
  | `2xs`  | `0.625em`   | `0.1em`          | 10px    |
  | `xs`   | `0.75em`    | `0`              | 12px    |
  | `sm`   | `0.875em`   | `-0.0714em`      | 14px    |
  | (none) | inherited   | `-0.125em`       | 16px    |
  | `lg`   | `1.25em`    | `-0.2em`         | 20px    |
  | `xl`   | `1.5em`     | `-0.25em`        | 24px    |
  | `2xl`  | `2em`       | `-0.3125em`      | 32px    |

  Literal sizes (Font Awesome's `1x`–`10x`) are left out: set `font-size` for those.

- **`fixedWidth`** lines icons up in a column (a menu, a list). albertcss's `--fw` is 0.875em,
  narrower than many icons, which then overflow it. Font Awesome 7 uses 1.25em, wide enough for its
  widest glyphs, so this uses that, centred (agreed).
- **Font Awesome 7** gives every icon a fixed 1.25em width by default. Inside `.icon` the width is
  the glyph's own again (as albertcss's override does), unless `fixedWidth` is set, so
  `FontAwesomeIcon`'s own `size`, `fixedWidth` and `widthAuto` have no effect inside `Icon`. With
  `.icon` on a Font Awesome `<svg>` itself, `svg.icon` wins whichever stylesheet loads last.

## States

Not interactive, so only Default applies. Inside a link or button the parent's colour, hover and
focus carry through `currentColor`.

| State    | Behavior / visual change | Notes                                   |
| -------- | ------------------------ | --------------------------------------- |
| Default  | See above                |                                         |
| Hover    | N/A                      | Inside a link or button, the parent's   |
| Focus    | N/A                      | Not focusable; the parent shows focus   |
| Active   | N/A                      |                                         |
| Disabled | N/A                      | A disabled button's opacity dims it too |
| Error    | N/A                      |                                         |
| Loading  | N/A                      | A spinner is out of scope               |

## Responsive behavior

No change across breakpoints, as in albertcss.

## Accessibility

- **Focus order**: not focusable.
- **Decorative by default:** with no `label`, the span is `aria-hidden="true"`, since most icons
  sit next to words that already say the same thing.
- **Meaningful:** with a `label` ("Warning"), the span is `role="img"` with that `aria-label`, so
  an icon on its own (an icon-only button's content) is announced. An icon-only button can
  instead label the button and leave the icon decorative; `IconOnlyButton` shows both. An
  `aria-label` passed straight to `Icon` counts as a `label`, rather than being hidden.
- **Contrast**: the icon takes the text colour, so it meets whatever the text meets. A
  meaningful icon needs 3:1 (WCAG 1.4.11) against its background, which body text colours pass.
- **Forced colours:** `currentColor` follows the system text colour, so nothing extra is needed.
  axe is clean on every story in Light and Dark.
- **Keyboard interaction**: none.

## Using outside React

`<span class="icon">` around the SVG (or `.icon` on the `<svg>` itself, as in albertcss), with
`icon--fw` and `icon--<size>` modifiers and the ARIA attributes above written by hand; the MDX page
has the markup.

## Icons for the stories

Agreed: the free Font Awesome set (`@fortawesome/free-solid-svg-icons`, with `react-fontawesome` and
`fontawesome-svg-core`) as dev dependencies only, so CI needs no registry token and the stories
test Font Awesome's real markup and its 1.25em default width. One story uses a hand-written SVG to
show Icon works without Font Awesome. The apps' Pro style (Sharp Duotone Light) would need the
Pro token in CI, for no difference Icon cares about.

## Out of scope for this pass

- An icon set or icon font: consumers bring their own.
- Literal sizes (`1x`–`10x`): set `font-size` instead.
- Spin and pulse animations, rotation and flips: Font Awesome provides them.
- Font Awesome's `fa-border` (deprecated): its padding spills outside the icon's box.
- Duotone colour tokens (`--fa-primary-color` and so on): Font Awesome's own custom properties.
- Alert adopting Icon for its icon slot: Alert keeps its own `.alert__icon` for now.
- Link's external-link icon: #119, which this unblocks.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #122.
