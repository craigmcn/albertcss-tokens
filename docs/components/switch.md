# Component Contract: Switch

An on/off control (Phase 3, batch 2, #111). New, not a port: albertcss has no switch. It's
Checkbox with `role="switch"`, so it keeps the `check` label layout, sizes, focus, disabled and
error states (`docs/components/checkbox.md`), and draws a track and a sliding thumb instead of a
box. Use it for a setting that takes effect at once; use Checkbox for a choice submitted with a
form. Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Switch.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#111), on its own page of the AlbertCSS Library:
[Switch component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=190-255).
`Size` (sm, base, lg) × `State` (default, focus, error, error focus, disabled) × `Checked` (false,
true), so 30 variants, and a `Label text` property. A one-line-tall `Control` frame centres a
`Track` (fill and stroke `input.border`, or `input.checked` when on; with an error, a
`border/width/2` stroke in `input.errorBorder` and, when off, an `input.errorBorder` fill;
`radius/pill`; `border/width/base`; the focus ring in `focusRing.primary` or `danger`),
which holds the `Thumb` (`surface.default`, or `input.checkedMark` when on) and its `Mark` vector
(the cross in `input.border`, the tick in `input.checked`). The label is a `Body/*` text style
with its size bound, in `text.default`. 732/732 checks by name and size; heights 21, 24 and 30px;
Light and Dark match Storybook.

## Tokens

None new. Every value is an existing token with the meaning it has on Checkbox:

| Value                               | Token                                                    | Contrast (Light / Dark)                 |
| ----------------------------------- | -------------------------------------------------------- | --------------------------------------- |
| Off track                           | `semantic.input.border`                                  | 4.8:1 / 7.3:1 on `surface.default`      |
| Off thumb                           | `semantic.surface.default`                               | 4.8:1 / 7.3:1 on the off track          |
| Off mark (✕)                        | `semantic.input.border`                                  | 4.8:1 / 7.3:1 on the off thumb          |
| On track                            | `semantic.input.checked`                                 | 7.1:1 / 7.0:1 on `surface.default`      |
| On thumb                            | `semantic.input.checkedMark`                             | 7.1:1 / 7.0:1 on the on track           |
| On mark (✓)                         | `semantic.input.checked`                                 | 7.1:1 / 7.0:1 on the on thumb           |
| Error border, off error track and ✕ | `semantic.input.errorBorder` at `border.width.2`         | 7.0:1 / 7.0:1 on the page and the thumb |
| Focus ring / error                  | `semantic.focusRing.primary` / `danger`                  |                                         |
| Slide                               | `motion.duration.fast`, `motion.semantic.enter` / `exit` |                                         |
| Track radius                        | `radius.pill`                                            |                                         |

The off track and its mark reuse `input.border`: an unchosen control's outline, drawn solid. The
on colours are Checkbox's, swapped: a checked fill with the mark colour on top.

Literals, in em so the switch scales with its text, as Checkbox's box does: the 2.25em × 1.25em
track, the 1em thumb inset 0.125em, the 0.625em tick and 0.5em cross, the 0.2rem ring and 0.5 opacity when
disabled. The track is taller than Checkbox's 1em box, so the first-line offset uses 1.25em.

## Variants

```html
<label class="check">
  <input class="switch" type="checkbox" role="switch" />
  <span class="check__label">Dark mode</span>
</label>
```

`<Switch>` takes Checkbox's props, less `indeterminate` (a switch has no mixed state). The ref and
every other attribute go to the `<input>`.

| Prop       | Values             | Default | CSS / markup                                      |
| ---------- | ------------------ | ------- | ------------------------------------------------- |
| `children` | node               | none    | The label; leave it out only with an `aria-label` |
| `size`     | `sm`, `base`, `lg` | `base`  | `check--sm` / `check--lg`                         |
| `invalid`  | boolean            | `false` | `aria-invalid="true"`                             |

The track sits before the label at the start of the first line, as Checkbox's box does. Placing
it after the label (settings-list style) is out of scope for now.

## States

| State    | Visual change                                                                                                            | Notes                                                                            |
| -------- | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Off      | `input.border` track, `surface.default` thumb at the start, ✕                                                            |                                                                                  |
| On       | `input.checked` track, `checkedMark` thumb at the end, ✓                                                                 | The end is the left in right-to-left text                                        |
| Hover    | None                                                                                                                     | As Checkbox                                                                      |
| Focus    | 0.2rem `focusRing.primary` ring around the track                                                                         | `:focus-visible`                                                                 |
| Active   | None                                                                                                                     |                                                                                  |
| Disabled | Opacity 0.5 on the switch and label, `not-allowed` cursor                                                                | As Checkbox's rule                                                               |
| Error    | A `border.width.2` `input.errorBorder` border; off, the track and ✕ are `input.errorBorder` too; `focusRing.danger` ring | `aria-invalid="true"`. A 1px red border on the grey track was too faint (review) |
| Loading  | None                                                                                                                     | An async setting shows its own progress                                          |

The thumb slides over `motion.duration.fast`; with `prefers-reduced-motion: reduce` it jumps.

## Responsive behavior

No change across breakpoints.

## Accessibility

- **Role**: `<input type="checkbox" role="switch">`. Screen readers announce "switch, on/off"; Space
  toggles it. Enter does nothing, as with a checkbox.
- **Not colour alone**: the thumb's position and its ✕/✓ mark both show the state.
- **Contrast**: the off track and thumb meet 3:1 against the surface and each other (table above).
- **Forced colours**: the custom colours are replaced. Unlike Checkbox, the native control can't
  stand in (it would be a checkbox), so the switch keeps its shape in system colours: a
  `CanvasText` border and thumb when off, `Highlight` when on, a solid focus outline, and
  `GrayText` when disabled. The error's colour isn't shown there, but its 2px border is.

## Using outside React

- The markup above. Load `tokens.css`, `Checkbox.css`, then `Switch.css`. The input
  is `switch`, not `check__input`, which would draw a tick and, in forced colours, the native box.
- Sizes and states as Checkbox: `check--sm`, `check--lg`, `checked`, `disabled`,
  `aria-invalid="true"`. `role="switch"` is required for the announcement, not for the look.

## Out of scope for this pass

- A label before the track, and a full-width row with the switch at the end.
- On/off text inside the track.
- A loading state.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #111.
