# Component Contract: Label

The form label atom (Phase 3, batch 1; #99). Ported from albertcss's `_forms.scss`
(`.form__label`, `--sm`, `--lg`), renamed `.label` like the other components here (Card, Alert,
Text), and scoped down (see "Out of scope" below). Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Label.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#99), on its own page of the AlbertCSS Library:
[Label component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=67-81).
`Size` (sm, base, lg) and a `Label text` property. Each size uses its `Body/*` text style (size
bound to `font/size/*`, line height 150%), the padding below binds `spacing/1` (sm) or `spacing/2`,
and the colour binds `semantic/text/default`. The `legend` element looks the same, so it isn't a
Figma variant. Code Connect: `Label.figma.ts`, which writes no `size` for base and a placeholder
`htmlFor="field-id"`, since Figma has no control to point at.

Literal: padding 0 on the other three sides; Inter stands in for `system-ui`. 21/21 bindings
checked by name; heights (25, 32, 38px) match Storybook in Light and Dark.

## Tokens

No new tokens. Every value is already one:

| Value                   | Token                   | albertcss                    |
| ----------------------- | ----------------------- | ---------------------------- |
| Gap below the label     | `spacing.2` (0.5rem)    | `padding-bottom: $spacing/2` |
| Gap below a small label | `spacing.1` (0.25rem)   | `padding-bottom: 0.25rem`    |
| Small label size        | `font.size.sm`          | `$font-size-sm`              |
| Base label size         | `font.size.base`        | (inherited)                  |
| Large label size        | `font.size.lg`          | `$font-size-lg`              |
| Colour (Figma only)     | `semantic.text.default` | (inherited)                  |

The large label keeps the `spacing.2` gap, as in albertcss. Line height and weight are inherited
(the body's 1.5 and 400), so in Figma the label uses the `Body/sm`, `Body/base` and `Body/lg` text
styles.

## Variants

`<Label>` renders `<label class="label …">` by default; `as="legend"` renders a `<legend>` with
the same classes, for checkbox and radio groups.

| Prop      | Values             | Default   | CSS                                                 |
| --------- | ------------------ | --------- | --------------------------------------------------- |
| `size`    | `sm`, `base`, `lg` | inherited | `font.size.sm/base/lg`; `sm` also uses `spacing.1`  |
| `as`      | `label`, `legend`  | `label`   | A legend's own inline padding is reset to 0         |
| `htmlFor` | string             |           | Passed through; the control's `id`. Not on a legend |

All labels: `display: block` and `padding-bottom: spacing.2`. Colour, weight and line height are
inherited. Leaving `size` out inherits the size, as albertcss's label does, so the size follows the
form around it; `base` sets 1rem explicitly, as Text's does.

The base rule is in `:where()`, as Heading's and Text's are, so a container rule (an inline form's
`display: inline-block`) wins without a specificity fight.

## States

The label isn't interactive itself: clicking it focuses or toggles its control, which is native
behaviour, not styling.

| State    | Behavior / visual change | Notes                                                                  |
| -------- | ------------------------ | ---------------------------------------------------------------------- |
| Default  | See the table above      |                                                                        |
| Hover    | N/A                      | No cursor change, as in albertcss                                      |
| Focus    | N/A                      | Not focusable; the control shows focus                                 |
| Active   | N/A                      |                                                                        |
| Disabled | N/A                      | The control is disabled, not the label; dimming it is Form field's job |
| Error    | N/A                      | Error text and colour belong to Form field                             |
| Loading  | N/A                      |                                                                        |

## Responsive behavior

No change across breakpoints, as in albertcss.

## Accessibility

- **Focus order**: not focusable.
- **ARIA role**: native `<label>` and `<legend>`. A label needs `htmlFor` matching the control's
  `id` (or the control nested inside it); without one the control has no accessible name and axe
  fails it. A legend must be the first child of its `<fieldset>`, which names the group.
- **Contrast requirements**: the colour is inherited, so it's the page's (`semantic.text.default`,
  black on white and white on black). Checked with axe on every story in Light and Dark once built.
- **Keyboard interaction**: none.

## Using outside React

`Label.tsx` is a thin wrapper. All styling lives in plain `Label.css`, loaded after `tokens.css`:

- `label` always, plus `label--sm`, `label--base` or `label--lg`; without a size class the size is
  inherited. The same classes work on a `<legend>`.
- albertcss's `form__label`, `form__label--sm` and `form__label--lg` map one to one.
- No `light-dark()`: the colour is inherited, so the label needs nothing beyond its own stylesheet.
- The base rule is in `:where()`, so a container's own rule (or a bare `label` rule) wins.

## Out of scope for this pass

- A required or optional marker: albertcss has none, and the input's `required` attribute already
  tells assistive tech. A visible marker can come with the Form field molecule, which knows the
  control.
- Help text, error text and disabled styling: the Form field molecule.
- The `<fieldset>` reset (no border, no padding) that albertcss applies to `fieldset.form__group`:
  the Checkbox and Radio groups or Form field. The legend stories reset it inline.
- `.form--inline`'s `display: inline-block` label: the Form molecule.
- Labels styled as buttons (`button-group` radio pattern): Button group.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #99.
