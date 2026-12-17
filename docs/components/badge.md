# Component Contract: Badge

A short label or count on a coloured fill (Phase 3, batch 1; #114). Ported from albertcss's
`_badges.scss` (`.badge`, `--pill` and eight colour modifiers). Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Badge.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#114), on its own page of the AlbertCSS Library:
[Badge component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=122-179).
`Variant` (the nine below) × `Shape` (default, pill), so 18 variants, and a `Label text`
property. Shape is a variant axis, not a boolean, because it changes the radius and the padding.
Each variant's fill binds `semantic/badge/<variant>/bg`, its text `semantic/badge/<variant>/text`,
its corners `radius/md` or `radius/pill`, and the text weight `font/weight/semibold`.

Literal, as in the CSS: the 14px font size (0.875em), line height 100%, and padding 3.5 × 7px
(8.4px inline for a pill). Inter stands in for `system-ui`, so a badge is about 1px wider than in
Storybook. 198/198 checks by name, no stale paints; 21px tall, as in Storybook; Light and Dark
match Storybook. Forced-colours mode's outline isn't drawn.

## Tokens

Each variant gets a fill and a text colour, `color.semantic.badge.<variant>.bg` and `.text`, with
dark-mode pairs: 18 new tokens, the same per-component pattern as Card and Alert. Values are
albertcss's, where dark mode swaps white and black, so text on a fill is #222 in dark mode.

| Variant     | Light fill / text     | Dark fill / text      | Contrast (light, dark) |
| ----------- | --------------------- | --------------------- | ---------------------- |
| `default`   | `grey.700` / `white`  | `grey.200` / `black`  | 6.45, 9.05             |
| `primary`   | `primary` / `white`   | `primary` / `black`   | 7.10, 7.04             |
| `secondary` | `secondary` / `white` | `secondary` / `black` | 6.95, 7.03             |
| `success`   | `green` / `white`     | `green` / `black`     | 7.03, 7.03             |
| `danger`    | `red` / `white`       | `red` / `black`       | 7.00, 7.00             |
| `warning`   | `warning` / `white`   | `warning` / `black`   | 7.01, 11.10            |
| `info`      | `info` / `white`      | `info` / `black`      | 7.06, 7.03             |
| `light`     | `silver` / `black`    | `grey.900` / `white`  | 13.38, 11.94           |
| `dark`      | `grey.900` / `white`  | `silver` / `black`    | 11.94, 13.38           |

Dark fills are the `dark-mode` palette pairs (`dark-mode.primary` #4cb5fa and so on). `black` is
#222. So `light` stays the quiet badge in both modes and `dark` the strong one, as in albertcss.

The rest are existing tokens or em-based literals:

| Value        | Token or literal               | albertcss                  |
| ------------ | ------------------------------ | -------------------------- |
| Font size    | `0.875em` (literal; see below) | `$font-size-sm` (0.875rem) |
| Weight       | `font.weight.semibold` (600)   | `600`                      |
| Line height  | `1` (literal)                  | `1`                        |
| Padding      | `0.25em 0.5em` (literal)       | same                       |
| Pill padding | `0.6em` inline (literal)       | same                       |
| Radius       | `radius.md` (0.125rem)         | `$border-radius`           |
| Pill radius  | `radius.pill` (50rem)          | `$border-radius-pill`      |

**Font size, a departure to agree:** albertcss sets `0.875rem`, but its own docs say badges
"scale to their parent element's font size" (a badge in a heading). A rem size doesn't. `0.875em`
is the same 14px in body text and does scale, so a badge in an `h3` grows with it. The em-based
padding already assumes this.

## Variants

`<Badge>` renders `<span class="badge …">`. Every other prop goes to the span.

| Prop      | Values                                                                                     | Default   | CSS                |
| --------- | ------------------------------------------------------------------------------------------ | --------- | ------------------ |
| `variant` | `default`, `primary`, `secondary`, `success`, `danger`, `warning`, `info`, `light`, `dark` | `default` | `badge--<variant>` |
| `pill`    | boolean                                                                                    | `false`   | `badge--pill`      |

An empty badge isn't drawn (`:empty { display: none }`), so a count of nothing leaves no bare
chip; albertcss draws one. All badges: `display: inline-block`, `text-align: center`, `vertical-align: baseline`,
`white-space: nowrap`.

## States

Not interactive, so only Default applies.

| State    | Behavior / visual change | Notes                                                                 |
| -------- | ------------------------ | --------------------------------------------------------------------- |
| Default  | See the tables above     |                                                                       |
| Hover    | N/A                      | Inside a link or button, the parent shows hover                       |
| Focus    | N/A                      | Not focusable; the parent shows focus                                 |
| Active   | N/A                      |                                                                       |
| Disabled | N/A                      | Inside a disabled button, the button's opacity dims the badge with it |
| Error    | N/A                      | `danger` is a colour, not a state                                     |
| Loading  | N/A                      |                                                                       |

Inside a button, a badge of the button's own hover colour (a `primary` badge in a `primary`
button) loses its shape on hover and focus; `light` works on every filled hover. Badges don't
wrap, as in albertcss, so labels should stay short.

## Responsive behavior

No change across breakpoints, as in albertcss.

## Accessibility

- **Focus order**: not focusable.
- **ARIA role**: none, a plain `<span>`; its text is read in place. A bare count ("4") needs
  context: put it next to text that says what it counts, or give it visually hidden text. Colour
  alone mustn't carry meaning (a `danger` badge still needs words). A count that updates live is
  the app's `aria-live` region, not the badge's.
- **Contrast requirements**: every pair above is over 4.5:1 (AA for normal text; the lowest is
  `default` in light mode, 6.45:1). The fill against the page needn't reach 3:1: the text, not the
  shape, carries the information, so `light` on white (1.19:1) is fine. Forced-colours mode removes
  the fill, so an outline (not a border, which would change the size) keeps the badge's shape. Checked with axe on every
  story in Light and Dark once built.
- **Keyboard interaction**: none.

## Using outside React

`Badge.tsx` is a thin wrapper. All styling lives in plain `Badge.css`, loaded after `tokens.css`:

- `badge` always; it is the default variant, so `badge--default` has no rule.
- `badge--primary`, `--secondary`, `--success`, `--danger`, `--warning`, `--info`, `--light` and
  `--dark`, and `badge--pill`. albertcss's class names are the same.
- `tokens.css` follows the OS colour scheme; `data-theme` on an ancestor forces one.

## Out of scope for this pass

- Sizes: albertcss has none; the em-based size follows the parent instead.
- A dismiss button or icon slot: neither is in albertcss. A removable chip or tag is a separate
  molecule if it's ever needed.
- Positioning a badge over a corner of an icon or avatar (a notification dot): a pattern for
  whoever needs it, not the atom.
- albertcss's `ms-1` spacing in its button example: a utility, not part of the badge.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #114.
