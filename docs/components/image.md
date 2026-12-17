# Component Contract: Image

An `<img>` with albertcss's frame styles (Phase 3, batch 1; #124). Ported from albertcss's
`_images.scss` (`.img--default`, `--round`, `--rounded`, `--padded`, `--border`, and its dark-mode
dimming), with an aspect ratio from its `.ratio` utility. Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Image.mdx` in `packages/components/src/components/`.

## What it is

`<Image>` renders one `<img class="img …">`. Every prop it doesn't use goes to the `<img>`, so
`srcSet`, `sizes`, `loading`, `width` and `height` work as usual. The base class also sets what
albertcss's reset gives every image (`display: block`, `max-width: 100%`), and `height: auto` when
there's a `width`, so an image with both attributes scales down without stretching and one with
only a `height` keeps it.

## Figma

Built with `use_figma` (#124), on its own page of the AlbertCSS Library:
[Image component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=151-99).
`Shape` (square, rounded, round) × `Frame` (none, padded, bordered, thumbnail), so 12
variants. The `Image` layer has the stories' landscape as an image fill, with its aspect ratio locked, so a
designer swaps the fill and resizes the instance. Bindings (92/92 by name): padding `spacing/1`,
background `semantic/surface/default`, border `semantic/image/border` at `border/width/base`, corners
`radius/0`, `radius/md` or `radius/xl`. The frame counts its border in its size, as `border-box`
does, so a 320-wide thumbnail is 320 × 203.75 in both.

Literal: round's radius (half the width; Figma has no 50%) and the image layer's inner radius (the
frame's minus padding and border). Figma's round crops to a circle, which is code's `round` with
`ratio="1x1"`; Code Connect emits both. Padded and bordered without the thumbnail radius isn't a
variant (its only difference is 2px). Ratio isn't a property, and dimming isn't shown: Figma has no
filter bound to a mode.

## Tokens

| Value             | Token                                            | albertcss                 |
| ----------------- | ------------------------------------------------ | ------------------------- |
| Border colour     | `color.semantic.image.border` (new, below)       | `$grey-100` / `--grey100` |
| Border width      | `border.width.base` (1px)                        | `1px`                     |
| Padded background | `color.semantic.surface.default` (white / black) | `--white` (white / black) |
| Padding           | `spacing.1` (0.25rem)                            | `0.25rem`                 |
| Thumbnail radius  | `radius.md` (2px)                                | `$border-radius`          |
| Rounded radius    | `radius.xl` (8px)                                | `$border-radius-xl`       |
| Round radius      | `radius.circle` (50%)                            | `$border-radius-circle`   |
| Dark-mode dimming | `brightness(0.8) contrast(1.2)`, literal         | the same                  |

New: `color.semantic.image.border`, `grey.100` in light mode and `grey.800` in dark, albertcss's
`--grey100` pair. No existing semantic token pairs those two (`semantic.border.default` is
`grey.400`/`grey.500`, a form-control border, and a 1px frame round a photo is meant to be
quieter). The filter is a literal: it isn't a colour, and nothing else uses it.

## Variants

| Prop        | Values                                         | Default | CSS                          |
| ----------- | ---------------------------------------------- | ------- | ---------------------------- |
| `alt`       | string (required; `""` for a decorative image) |         | attribute                    |
| `shape`     | `rounded`, `round`                             | (none)  | `img--rounded`, `img--round` |
| `padded`    | boolean                                        | `false` | `img--padded`                |
| `bordered`  | boolean                                        | `false` | `img--bordered`              |
| `thumbnail` | boolean                                        | `false` | `img--thumbnail`             |
| `ratio`     | `1x1`, `4x3`, `3x2`, `16x9`, `21x9`, `9x16`    | (none)  | `img--<ratio>`               |
| `dim`       | boolean                                        | `true`  | `img--no-dim` when `false`   |

- **Agreed:** `shape` plus `padded` and `bordered` booleans, rather than one boolean per class
  (`round` and `rounded` could both be set) or a single `variant` (it would lose albertcss's
  combinations, such as round and padded).
- **`thumbnail`** is albertcss's `img--default`: padded, bordered, `radius.md`. Renamed, since
  "default" reads as the unstyled image. A `shape` with it replaces its radius (a round thumbnail).
- **`bordered`** is albertcss's `img--border`, renamed to an adjective like `padded`.
- **`round`** keeps albertcss's `object-fit: contain`, so a non-square image isn't cropped (it
  shows as an ellipse; a circle needs a square image, as albertcss's docs say, or `ratio="1x1"`).
- **`ratio`** (agreed) sets `aspect-ratio` and `object-fit: cover` on the `<img>` itself, so no
  wrapper is needed: the image fills the box and is cropped to it. It comes after `round` in the
  CSS, so `round` with `ratio="1x1"` crops to a circle. albertcss's `.ratio` wrapper, for iframes
  and video, stays a separate utility.
- **`dim`** (agreed): in dark mode an `.img` is dimmed with albertcss's filter, so a bright photo
  doesn't glare on a dark page. Set `dim={false}` for logos, diagrams and screenshots whose colours
  must stay exact. albertcss dims every `<img>` on the page; this dims only `.img`, as a component
  shouldn't style elements it doesn't render. The filter covers the whole element, so a padded
  frame and the border are dimmed too and show a little darker than the page, as in albertcss. A
  filter has no `light-dark()`, so it follows the nearest `data-theme`, else
  `prefers-color-scheme`, through an inherited `--img-dim` variable. A page forced with
  `color-scheme` alone should set `dim={false}`. albertcss's `data-mode` isn't supported (no
  component here uses it; #80 decides).

## States

Not interactive, so only Default applies. Inside a link the image takes no focus style of its
own: the link's focus ring is drawn round it.

| State    | Behavior / visual change | Notes                                  |
| -------- | ------------------------ | -------------------------------------- |
| Default  | As the variants          |                                        |
| Hover    | N/A                      | A linked image is styled by the link   |
| Focus    | N/A                      | Not focusable                          |
| Active   | N/A                      |                                        |
| Disabled | N/A                      |                                        |
| Error    | N/A                      | A broken image shows the browser's own |
| Loading  | N/A                      | `loading="lazy"` passes through        |

## Responsive behavior

`max-width: 100%` and `height: auto` keep an image inside its container at every width. Otherwise
no change across breakpoints, as in albertcss.

## Accessibility

- **Focus order**: not focusable.
- **ARIA role**: the native `<img>`. `alt` is required in the props, as `href` is on Link: `""`
  marks a decorative image, which screen readers skip; anything else is read as its description.
- **Contrast**: a photo has no contrast requirement. The border is decoration (grey 100 on white
  is 1.44:1, grey 800 on black 1.80:1), so it isn't meant to meet 3:1: WCAG 1.4.11 covers a
  border only when it's needed to identify the image, which it isn't.
- **Dimming** lowers brightness, not information: text inside an image should be avoided anyway
  (WCAG 1.4.5), and `dim={false}` is there for images where colours carry meaning.
- **Forced colours:** the border keeps its shape (borders survive), and the image is unchanged.
- **Keyboard interaction**: none.

## Using outside React

`<img class="img img--thumbnail" alt="…">` with the modifiers above, `tokens.css` and
`Image.css`. `tokens.css` follows the OS colour scheme; `data-theme` forces one. The MDX page has the markup.

## Out of scope for this pass

- `<figure>` and `<figcaption>`: a caption pattern is its own molecule.
- `<picture>` and art direction: pass `srcSet` and `sizes`, or write the `<picture>` yourself with
  `.img` on its `<img>`.
- albertcss's `.ratio` wrapper for iframes and video: a later utility.
- Dimming every `<img>` on the page, as albertcss does: an app's own global CSS.
- A placeholder or fallback for a broken image.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #124.
