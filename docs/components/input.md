# Component Contract: Input

The single-line text input atom (Phase 3, batch 1). Ported from albertcss's `_forms.scss`
(`.form__control`, `--sm`, `--lg`, `--hasError`), renamed `.input` like the other components here,
and scoped down (see "Out of scope" below). Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Input.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#103), on its own page of the AlbertCSS Library:
[Input component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=90-135).
`Size` (sm, base, lg), `State` (default, focus, error, error focus, disabled), `Placeholder` (true,
false) and a `Value text` property: 30 variants. `Placeholder` is a variant axis rather than a
boolean, because a boolean can only hide a layer, not change its colour; Figma shows a true/false
axis as a toggle.

The fill binds `semantic/surface/default`, the border `semantic/input/border` (or `errorBorder`) at
`border/width/base`, the corners `radius/md` (`radius/lg` for lg), and the text
`semantic/text/default` (or `text/muted` for a placeholder) in the `Body/*` text style for its
size. Focus is a drop shadow with 3.2px spread bound to `semantic/focusRing/primary` (or `danger`).
Code Connect: `Input.figma.ts`, which writes a placeholder `id="field-id"` for the Label's
`htmlFor`, and `placeholder` or `defaultValue` from the text.

Literal, as in the CSS: padding 0.5em (7, 8, 10px), the 0.2rem ring spread, disabled opacity 0.5;
Inter stands in for `system-ui`. 504/504 checks by name; heights (37, 42, 52px) match Storybook in
Light and Dark.

## Tokens

Three new semantic tokens, all for Input, each with a dark-mode value:

| Token                              | Light                | Dark                      | albertcss       |
| ---------------------------------- | -------------------- | ------------------------- | --------------- |
| `color.semantic.input.border`      | `grey.600` (#727276) | `grey.300` (#afafb3)      | `--grey600`     |
| `color.semantic.focusRing.primary` | primary at 50%       | primaryDarkMode at 50%    | `--focusShadow` |
| `color.semantic.input.errorBorder` | `red` (#b60202)      | `dark-mode.red` (#f49090) | `--red`         |

- **Why not `semantic.border.default`:** it's grey 400, about 2.8:1 on white. WCAG 1.4.11 asks
  3:1 for the border that shows where an input is; grey 600 is about 4.8:1 (light) and grey 300
  about 7:1 on #222 (dark). albertcss already uses these.
- **`focusRing.primary`** is shared, next to `focusRing.danger/info/…`. Button's primary focus ring
  holds the same value; re-pointing it at the shared token is a no-value-change follow-up, not part
  of this PR.
- The error focus ring reuses `focusRing.danger` (albertcss's `--errorShadow`, same value).

Everything else is an existing token:

| Value             | Token                                       | albertcss                 |
| ----------------- | ------------------------------------------- | ------------------------- |
| Background        | `semantic.surface.default`                  | `--white` (#222 in dark)  |
| Text              | `semantic.text.default`                     | `--black` (white in dark) |
| Placeholder       | `semantic.text.muted`                       | (browser default)         |
| Border width      | `border.width.base` (1px)                   | `1px`                     |
| Radius (sm, base) | `radius.md` (2px)                           | `$border-radius`          |
| Radius (lg)       | `radius.lg` (4px)                           | `$border-radius-lg`       |
| Font size         | `font.size.sm` / `base` / `lg`              | `$font-size-sm`, `-lg`    |
| Line height       | `font.lineHeight.base` (1.5)                | (inherited)               |
| Focus ring width  | 0.2rem, literal as in Button                | `0 0 0 0.2rem`            |
| Padding           | 0.5em, literal (em-based, follows the size) | `0.5em`                   |
| Disabled opacity  | 0.5, literal as in Button                   | (none)                    |

Line height 1.5 is explicit so the height is 2.5em + 2px (42px at base) in every font; it's the
height albertcss's `select.form__control` hack aims for, so Select can match it.

## Variants

`<Input>` renders `<input class="input …">`. Every other attribute (`type`, `value`, `placeholder`,
`required`, `disabled`, `readOnly`, `id`, `aria-describedby`) passes through.

| Prop      | Values             | Default | CSS                                                                 |
| --------- | ------------------ | ------- | ------------------------------------------------------------------- |
| `size`    | `sm`, `base`, `lg` | `base`  | `font.size.sm/base/lg`; `lg` also uses `radius.lg`                  |
| `invalid` | boolean            | `false` | `input--invalid` and `aria-invalid="true"`; error border            |
| `type`    | text types         | `text`  | Passed through. Stories cover text, email, password, search, number |

`size` clashes with the native `size` attribute (width in characters). The prop takes the
component's meaning, as Label's does; the native one isn't useful with `width: 100%`.

All inputs: `display: block`, `width: 100%`, `font-family: inherit`. No outer margin: albertcss's
`margin-bottom: 0.25rem` is spacing between fields, which is the Form field molecule's job.

## States

| State     | Behavior / visual change                                  | Notes                                                                                                                             |
| --------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Default   | Border `input.border`                                     |                                                                                                                                   |
| Hover     | None                                                      | As in albertcss                                                                                                                   |
| Focus     | 0.2rem ring `focusRing.primary`; border unchanged         | `:focus`, not `:focus-visible`: a text field shows focus however it got it. Transparent 2px outline for forced colours, as Button |
| Active    | N/A                                                       |                                                                                                                                   |
| Disabled  | Opacity 0.5, `cursor: not-allowed`                        | Not in albertcss; matches Button                                                                                                  |
| Read-only | No change                                                 | Native; still focusable and shows the ring                                                                                        |
| Error     | Border `input.errorBorder`; focus ring `focusRing.danger` | `invalid` prop, or `aria-invalid="true"` in plain HTML                                                                            |
| Loading   | N/A                                                       |                                                                                                                                   |

## Responsive behavior

No change across breakpoints, as in albertcss.

## Accessibility

- **Focus order**: native; the input is in the tab order unless disabled.
- **ARIA role**: native `<input>`. It needs a name: a `<Label htmlFor>` matching its `id`, or
  `aria-label`. A placeholder isn't a name. Every story pairs it with a Label.
- **Error**: `invalid` sets `aria-invalid="true"`, so the state isn't colour only to assistive tech.
  The error message (and `aria-describedby` pointing at it) is Form field's job.
- **Contrast**: text #222 on white and white on #222; placeholder `text.muted` (#5e5e62, about 6.4:1
  light; #c3c3c7 on #222, about 9:1 dark); border as above. Checked with axe on every story in Light
  and Dark once built. A disabled input at 50% is exempt from contrast (WCAG 1.4.3).
- **Keyboard interaction**: native.

## Using outside React

`Input.tsx` is a thin wrapper. All styling lives in plain `Input.css`, loaded after `tokens.css`:

- `input` always, plus `input--sm` or `input--lg` (base has no class).
- The error state is `aria-invalid="true"` alone, or the `input--invalid` class; disabled and
  read-only are the native attributes.
- albertcss's `form__control`, `--sm`, `--lg` and `--hasError` map one to one.
- `tokens.css` follows the OS colour scheme; `data-theme` on an ancestor forces one.

## Out of scope for this pass

- Error and help text (`.form__control-error`), the field's margin, and the label pairing: Form
  field molecule.
- File inputs (`.form__control--file`), checkbox, radio, range and colour: their own components or
  later.
- Textarea and Select: their own batch 1 components, reusing these tokens.
- Inline forms (`.form--inline`'s `width: auto`): the Form molecule.
- Prefix and suffix add-ons (icons, units, buttons inside the field).
- A success or valid state: albertcss has none.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #103.
