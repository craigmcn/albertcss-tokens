# Component Contract: Heading and Text

Two atoms from one roadmap item ("Heading/Text", Phase 3, batch 1; #97). Ported from albertcss's
`_base.scss` (headings, `p`), `_reset.scss` (margins, `text-wrap`) and `utilities/_text.scss`
(sizes, weights, `.lede`, `.text-muted`), scoped down (see "Out of scope" below). Atomic level:
Atom. The first component built from nothing through the build-component skill.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Heading.mdx` and `Text.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#97), each on its own page of the AlbertCSS Library:

- [Heading component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=50-83):
  `Level` (1–6) and `Heading text`. Each level uses the `Heading/N` text style (Outfit, size bound
  to `font/size/heading/N`, weight to `font/weight/medium` or `semibold`, line height 125%), and
  its colour binds `semantic/text/default`. Code Connect: `Heading.figma.ts`.
- [Text component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=50-177):
  `Variant` (body, lede) × `Size` (sm, base, lg) × `Weight` (light, normal, semibold) × `Tone`
  (default, muted), with a `Text` property; 20 variants, since the lede exists only at base and
  normal. Size binds `font/size/*`, weight `font/weight/*`, colour `semantic/text/default` or
  `muted`. Code Connect: `Text.figma.ts`, which writes no prop for base, normal or default.

Literal in Figma, as in the CSS or because Figma can't bind them: line heights (125%, 140%; a
unitless line height can't be a variable), the lede's `1.1em` (17.6px), the heading margins and the
Text-after-Text gap (not drawn), and `text-wrap` (no Figma equivalent). Outfit is the heading
stack's first font; Inter stands in for `system-ui`. 133/133 bindings checked by name; heights
match Storybook.

## Tokens

New this component:

| Token                       | Value                             | Why                                                                                                                             |
| --------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `font.weight.extralight`    | 200                               | `.lede`                                                                                                                         |
| `font.weight.light`         | 300                               | `.fw-light`                                                                                                                     |
| `font.weight.normal`        | 400                               | `.fw-normal`                                                                                                                    |
| `font.weight.medium`        | 500                               | h1–h4                                                                                                                           |
| `font.weight.semibold`      | 600                               | h5–h6, `.fw-bold`; also replaces Card's literal 600                                                                             |
| `font.size.heading.1`–`.6`  | 2, 1.5, 1.17, 1, 0.83, 0.67 rem   | The browser's h1–h6 defaults, which albertcss relies on, as rem so they can bind in Figma. `heading.4` aliases `font.size.base` |
| `font.lineHeight.paragraph` | 1.4                               | albertcss's `p { line-height: 1.4 }`                                                                                            |
| `font.lineHeight.control`   | 1.2                               | Button (not in albertcss, where buttons inherit 1.5); for the form controls next                                                |
| `font.lineHeight.heading`   | 1.25                              | Not in albertcss, where headings inherit the body's 1.5, which looked loose                                                     |
| `color.semantic.text.muted` | `grey.700` light, `grey.200` dark | albertcss's `.text-muted` (`--grey700`, which swaps to `$grey-200` in dark mode)                                                |

Rem instead of em is the one visible change from albertcss: a heading nested in larger or
smaller text no longer scales with it. At the top level the sizes are the same.

## Heading

`<Heading level={1–6}>` renders `<hN class="heading heading--N">`. `level` defaults to 2.

| Level | Size (token)          | Weight (token)         |
| ----- | --------------------- | ---------------------- |
| 1     | `font.size.heading.1` | `font.weight.medium`   |
| 2     | `font.size.heading.2` | `font.weight.medium`   |
| 3     | `font.size.heading.3` | `font.weight.medium`   |
| 4     | `font.size.heading.4` | `font.weight.medium`   |
| 5     | `font.size.heading.5` | `font.weight.semibold` |
| 6     | `font.size.heading.6` | `font.weight.semibold` |

All levels: `font.family.heading`, `text-wrap: balance`, colour inherited (so
`semantic.text.default` on a page, the title colour in a Card). h2–h6 get `margin-block: 0.67em`
(em-based, so literal); h1 has no margin, as in albertcss after its reset. Line height is
`font.lineHeight.heading` (1.25), tighter than the inherited 1.5 albertcss uses.

## Text

`<Text>` renders `<p class="text …">` by default; `as` switches to `span` or `div`.

| Prop      | Values                        | Default   | CSS                                                                        |
| --------- | ----------------------------- | --------- | -------------------------------------------------------------------------- |
| `variant` | `body`, `lede`                | `body`    | `lede`: `font.family.heading`, `1.1em` (literal), `font.weight.extralight` |
| `size`    | `sm`, `base`, `lg`            | inherited | `font.size.sm/base/lg`. Body only                                          |
| `weight`  | `light`, `normal`, `semibold` | inherited | `font.weight.*`. Body only                                                 |
| `tone`    | `default`, `muted`            | `default` | `default` inherits the colour; `muted` uses `semantic.text.muted`          |
| `as`      | `p`, `span`, `div`            | `p`       |                                                                            |

All Text uses `font.lineHeight.paragraph` and `text-wrap: pretty`, which keeps a single word off
the last line. `pretty` isn't in albertcss; browsers that don't support it wrap as usual. A Text
that follows another Text gets `margin-top: spacing.4`, albertcss's `p + p` rule. Leaving `size`
and `weight` out inherits them, as a bare `p` does in albertcss, so Text works inside a Card body
or an Alert without fighting it.

## Card

`.card__title:not(:has(> *))` changes from `font-weight: 600` to `var(--font-weight-semibold)`.
Same value, so no visible change.

## States

Neither component is interactive.

| State    | Behavior / visual change | Notes                                 |
| -------- | ------------------------ | ------------------------------------- |
| Default  | See the tables above     |                                       |
| Hover    | N/A                      | Links inside are the Link atom's job  |
| Focus    | N/A                      | Not focusable                         |
| Active   | N/A                      |                                       |
| Disabled | N/A                      |                                       |
| Error    | N/A                      | Form error text belongs to Form field |
| Loading  | N/A                      |                                       |

## Responsive behavior

No change across breakpoints, as in albertcss.

## Accessibility

- **Focus order**: not focusable.
- **ARIA role**: native `h1`–`h6` and `p`/`span`/`div`. The heading level sets the size, so pick
  the level the page outline needs; a size that differs from the level is out of scope for v1.
- **Contrast requirements**: `semantic.text.muted` is 6.45:1 on white (light) and 9.05:1 on black
  (dark), so AA for normal text. Default text inherits the page colour (black/white). Checked with
  axe on every story in Light and Dark once built. The lede's weight 200 is thin; contrast is
  unchanged, but it suits short intro text, not long passages.
- **Keyboard interaction**: none.

## Using outside React

`Heading.tsx` and `Text.tsx` are thin wrappers. All styling lives in plain `Heading.css` and
`Text.css`, loaded after `tokens.css`:

- Heading: `<hN class="heading heading--N">`; keep the element and the modifier in step.
- Text: `text` always, plus `text--lede`, `text--{sm|base|lg}`, `text--{light|normal|semibold}`
  and `text--muted` as needed. There is no `text--body` or `text--default`: the base class is the
  default.
- `text--muted` follows the theme: `tokens.css` uses the OS colour scheme, and `data-theme` forces one.
- Load Outfit yourself (albertcss uses Google Fonts at 200, 500 and 600; Storybook self-hosts
  `@fontsource-variable/outfit`). Without it the stack falls back to Futura or Avenir, which lack
  the lede's 200.
- The base rules are in `:where()`, so any container rule for margins or size wins, and so does a
  bare `h1`–`h6` or `p` rule. Inside an Alert, Text takes the Alert's line height, which its close
  button is aligned to.

## Out of scope for this pass

- `.subheading` (muted, smaller text inside a heading): a candidate once Heading exists. It sits
  inside the heading, so it is balanced with it.
- A heading `size` that differs from its `level`.
- Status text colours (`.text-primary`, `.text-danger`, …): utilities in albertcss (#70), and
  warning yellow fails AA as body text.
- `text-xs`, `text-xl`, `text-2xl`, uppercase and alignment: utilities (#70), no tokens yet.
- Global element styles (bare `h1`, `p`) and `code`, `pre`, lists, `blockquote`: `packages/css`
  (#68) and the Lists molecule.
- Links in headings: the Link atom.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #97.
