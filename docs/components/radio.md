# Component Contract: Radio

The radio button atom (Phase 3, batch 1). Built with Checkbox and shares its layout, tokens,
states and group class (`docs/components/checkbox.md`); this page lists only the differences.
albertcss leaves `input[type="radio"]` native, apart from the focus shadow and the gap.
Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Radio.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#110), on its own page of the AlbertCSS Library:
[Radio component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=113-438).
`Size` × `State` (as Checkbox, error focus included) × `Checked` (false, true), so 30 variants,
and a `Label text` property. Bindings as Checkbox, except that checked fills the circle with
`input.checkedMark` around an `input.checked` dot, and the circle's radius is a literal (half the
box: `radius.circle` is 50%, which Figma can't bind).

## Tokens

None beyond Checkbox's two (`semantic.input.checked` and `checkedMark`). The radius is
`radius.circle`.

## Variants

`<Radio>` renders the same label as Checkbox with `type="radio"`:

```html
<label class="check">
  <input class="check__input" type="radio" name="contact" value="email" />
  <span class="check__label">Email</span>
</label>
```

Props: `children`, `size` and `invalid`, as Checkbox. No `indeterminate` (a radio has none).
`name` is what groups radios, so every story sets it.

The checked look is a dot, not a tick: the border and a 0.5em dot in `input.checked`, with
`checkedMark` between them.

## States

Checkbox's, without indeterminate.

## Accessibility

- **Role**: native `<input type="radio">`. Arrow keys move the choice within a group of the same
  `name`, and Tab enters the group at the chosen radio (the first, if none is chosen).
- **Groups**: a radio group always needs its `<fieldset class="check-group">` and
  `<Label as="legend">`, since the legend is the question the options answer.
- **Error**: `aria-invalid` on each radio of the group, set with `invalid`.
- Contrast and forced colours: as Checkbox.

## Using outside React

- The markup above. Load `tokens.css`, `Checkbox.css` (the shared `check` layout) and `Radio.css`.
- albertcss's `<div class="form__check"><input type="radio"> Text</div>` maps to the label above.

## Out of scope for this pass

- Radios styled as buttons (`button-group` radio pattern): Button group.
- A required marker or group error text: Form field.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #110.
