# Component Contract: Select

The drop-down field atom (Phase 3, batch 1). albertcss styles `<select class="form__control">`
with the same `.form__control` rules as an input, plus a height hack (`calc(2.5em + 2px)`) so it
lines up with them. This does the same: the select has the `input` class (from `Input.css`) plus
a `select` modifier, and Input's explicit line height already gives the 2.5em + 2px height.
Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Select.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#107), on its own page of the AlbertCSS Library:
[Select component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=105-91),
cloned from Input's whole set, so it keeps Input's properties: `Size` (sm, base, lg), `State`
(default, focus, error, error focus, disabled), `Placeholder` (true, false) and a `Value text`
property, so 30 variants. The bindings are Input's. The differences are 2em of right padding
(28, 32 and 40px) and a `Caret` vector, a 0.5em × 0.25em triangle 0.75em inside the border,
filled with `semantic/text/default` (`semantic/text/muted` when `Placeholder` is true, as
`currentColor` is in the CSS). 492/492 checks by name against Input's matching variants; heights
37, 42 and 52px; Light and Dark match Storybook.

## Tokens

None new. Select uses Input's tokens with the same meaning, so it shares them rather than
duplicating them under `semantic.select.*`:

| Value              | Token                                                         |
| ------------------ | ------------------------------------------------------------- |
| Background         | `semantic.surface.default`                                    |
| Text / placeholder | `semantic.text.default` / `semantic.text.muted`               |
| Caret              | `currentColor`: `text.default` (`muted` with the placeholder) |
| Border / error     | `semantic.input.border` / `input.errorBorder`                 |
| Focus ring / error | `semantic.focusRing.primary` / `danger`                       |
| Border width       | `border.width.base`                                           |
| Radius             | `radius.md` (`radius.lg` for lg)                              |
| Font size          | `font.size.sm` / `base` / `lg`                                |
| Line height        | `font.lineHeight.base` (1.5)                                  |

The literals are Input's (0.5em padding, a 0.2rem ring, 0.5 opacity when disabled) plus the
caret's size and the right padding that makes room for it, all in em.

## Variants

`<Select>` renders `<select class="input select …">` with its children (`<option>` and
`<optgroup>`). Every other attribute (`value`, `defaultValue`, `onChange`, `name`, `required`,
`disabled`, `multiple`, `id`, `aria-describedby`) passes through.

| Prop          | Values             | Default | CSS / markup                                                   |
| ------------- | ------------------ | ------- | -------------------------------------------------------------- |
| `size`        | `sm`, `base`, `lg` | `base`  | `input--sm` / `input--lg`, as Input                            |
| `invalid`     | boolean            | `false` | `input--invalid` and `aria-invalid="true"`                     |
| `placeholder` | string             | none    | A first `<option value="" disabled>`, shown muted while chosen |

`size` replaces the native `size` (rows shown as a list box), as Input's does; `multiple` is the
way to get a list box.

The `select` modifier adds:

- **`appearance: none` and a caret of its own.** Native selects look different in every browser,
  and Safari ignores the border and background unless the native look is off. The caret is a
  small ▾ drawn with two `linear-gradient`s in `currentColor`, so it follows the text colour in
  Light and Dark, and is muted with the placeholder, with no image (an SVG data URI can't read a
  custom property). Forced-colours mode drops gradient backgrounds, so there the native look
  comes back (`appearance: auto`) and with it the native arrow.
- **`padding-inline-end: 2em`**, so a long option's text stops before the caret. The caret and
  padding sit at the inline end, so they move to the left in right-to-left text, as a native
  arrow does.
- **A fixed height** of one line plus padding and border, the formula Textarea's `min-height`
  uses: 42px at base (sm 37px, lg 52px), equal to Input. Some browsers ignore `line-height` on a
  select, so the height is set rather than left to the line height.
- **List boxes** (`multiple`): no caret, normal end padding and `height: auto`.

`placeholder`: a select has no native placeholder, so the prop renders the usual empty first
option, disabled so it can't be chosen again. While it's the chosen option the field's text is
`text.muted` (`:has(> option[value=""][disabled]:checked)`, so a consumer's own enabled empty
option isn't muted), and the other options in the open list stay `text.default`. `multiple`
ignores `placeholder`, since a list box has no "nothing chosen" line, and `placeholder` shouldn't
be combined with an option of your own whose value is `""`: both match, and the placeholder wins. With `required`, choosing nothing fails validation, as a native select does.

## States

Input's states, unchanged: default, focus (`:focus` ring), disabled (opacity 0.5,
`not-allowed`), and error (border plus danger ring). A select has no read-only state (`readonly`
doesn't apply to it). No hover, active or loading state. The open list is the browser's and isn't
styled.

## Responsive behavior

No change across breakpoints. On touch devices the browser shows its own picker.

## Accessibility

- **Name**: `<Label htmlFor>` matching its `id`, or `aria-label`; the placeholder isn't a name.
  Every story pairs it with a Label.
- **Error**: `invalid` sets `aria-invalid="true"` and wins over a forwarded `aria-invalid`, as Input.
- **Keyboard**: native. Arrow keys change the value, typing jumps to an option, and
  Space/Enter or Alt+Down opens the list (it varies by platform).
- **Contrast**: as Input. The caret is text colour, so it passes wherever the text does. Checked
  with axe on every story in Light and Dark once built.
- **Forced colours**: forced-colors mode removes gradient backgrounds, so the select goes back to
  its native look there, arrow included. The transparent outline shows focus, as Input.

## Using outside React

- `<select class="input select">`, plus `input--sm` or `input--lg`. Load `Input.css` and
  `Select.css` after `tokens.css`.
- The placeholder is `<option value="" disabled selected>Choose…</option>` as the first option.
- The error state is `aria-invalid="true"` or `input--invalid`, as Input.
- albertcss's `<select class="form__control">` maps to `input select`.

## Out of scope for this pass

- **`appearance: base-select`** (the customizable select: styled options, icons, a styled list).
  Chrome 135 and Safari 27 have it, but Firefox only behind a flag (caniuse, November 2026), so
  it isn't Baseline yet. Worth revisiting when it is, as `field-sizing` was for Textarea.
- A searchable select, combobox or custom list box: separate components.
- An `options` array prop. Children are plain `<option>`s, so the markup stays HTML.
- Error text and help text: Form field molecule.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #107.
