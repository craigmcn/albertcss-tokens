# Component Contract: Checkbox

The checkbox atom (Phase 3, batch 1). albertcss leaves `input[type="checkbox"]` native: it only
adds a 0.2rem focus shadow and a quarter-spacing gap before the text (`.form__check`). This draws
the box itself (`appearance: none`), as Select draws its caret, so it looks the same in every
browser, follows the theme in Dark, shows the error state on its border and can be built in Figma
to match. Radio shares its layout, tokens and states (`docs/components/radio.md`).
Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Checkbox.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#109), on its own page of the AlbertCSS Library:
[Checkbox component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=113-301).
`Size` (sm, base, lg) × `State` (default, focus, error, error focus, disabled) × `Checked`
(false, true, indeterminate), so 45 variants, and a `Label text` property. The error focus state
is Input's, added so the danger ring is designed too. A `Box` frame inside a one-line-tall
`Control` frame carries the bindings: fill `surface.default` (`input.checked` when checked),
stroke `input.border` (`input.checked`, or `input.errorBorder` with an error) at
`border/width/base`, corners `radius/md`, and the focus ring in `focusRing.primary` or `danger`.
The tick (a vector of the CSS polygon) and the bar are `input.checkedMark`; the label is a
`Body/*` text style with its size bound, in `text.default`. 1230/1230 checks by name across
Checkbox and Radio; heights 21, 24 and 30px; Light and Dark match Storybook.

## Tokens

Two new semantic colours, shared with Radio, because no existing token means "a chosen control":

| Token (new)                  | Light                     | Dark                                | Used for                      |
| ---------------------------- | ------------------------- | ----------------------------------- | ----------------------------- |
| `semantic.input.checked`     | `{color.primary}` #005b99 | `{color.dark-mode.primary}` #4cb5fa | Checked fill and border       |
| `semantic.input.checkedMark` | `{color.white}`           | `{color.black}` (#222)              | The tick, the bar and the dot |

`checkedMark` equals `surface.default` in both modes but means something else (the mark on a
checked fill, not a page surface), so it gets its own name rather than reusing that one. Contrast:
the mark on the fill is 7.1:1 (Light) and 7.0:1 (Dark); the fill on the surface is the same.

Everything else is an existing token with the same meaning as on Input:

| Value              | Token                                                  |
| ------------------ | ------------------------------------------------------ |
| Unchecked fill     | `semantic.surface.default`                             |
| Unchecked border   | `semantic.input.border` (4.8:1 Light, 7.3:1 Dark)      |
| Error border       | `semantic.input.errorBorder`                           |
| Focus ring / error | `semantic.focusRing.primary` / `danger`                |
| Label text         | `semantic.text.default`                                |
| Border width       | `border.width.base`                                    |
| Radius             | `radius.md` (a square box: Radio uses `radius.circle`) |
| Font size          | `font.size.sm` / `base` / `lg`                         |

Literals, all in em so the control scales with its text: the 1em box, the 0.5em gap before the
text (albertcss's quarter spacing is 4px, a little tight next to a 1em box), the tick's shape, the
0.2rem ring, and 0.5 opacity when disabled (Input's).

## Variants

`<Checkbox>` renders the control and its text in one label, so the text names the box and
clicking the text toggles it:

```html
<label class="check">
  <input class="check__input" type="checkbox" />
  <span class="check__label">Email me</span>
</label>
```

Every other attribute (`checked`, `defaultChecked`, `onChange`, `name`, `value`, `required`,
`disabled`, `id`, `aria-describedby`) goes to the `<input>`, and so does the ref.

| Prop            | Values             | Default | CSS / markup                                              |
| --------------- | ------------------ | ------- | --------------------------------------------------------- |
| `children`      | node               | none    | The label text; leave it out only with an `aria-label`    |
| `size`          | `sm`, `base`, `lg` | `base`  | `check--sm` / `check--lg` (font size, as Input's)         |
| `invalid`       | boolean            | `false` | `aria-invalid="true"`                                     |
| `indeterminate` | boolean            | `false` | Sets the DOM property (there's no attribute); shows a bar |

The `check` layout: the box sits at the start of the first line (`flex`, so long text wraps
beside it, not under it), 0.5em before the text, and moves to the right in right-to-left text.
The label is only as wide as its text (`fit-content`), so a click on the empty space after a
short label doesn't toggle the box.

## States

| State         | Visual change                                         | Notes                                                 |
| ------------- | ----------------------------------------------------- | ----------------------------------------------------- |
| Default       | Surface fill, `input.border`                          |                                                       |
| Checked       | `input.checked` fill and border, `checkedMark` tick   |                                                       |
| Indeterminate | As checked, with a bar instead of the tick            | Wins over checked, as in the browser                  |
| Hover         | None                                                  | As Input: the pointer cursor is the hint              |
| Focus         | 0.2rem `focusRing.primary` ring                       | `:focus-visible`: a click doesn't ring it, a Tab does |
| Active        | None                                                  |                                                       |
| Disabled      | Opacity 0.5 on the box and text, `not-allowed` cursor | `:has(:disabled)` on the label                        |
| Error         | `input.errorBorder` border, `focusRing.danger` ring   | `aria-invalid="true"`; checked keeps the checked fill |
| Loading       | None                                                  |                                                       |

## Responsive behavior

No change across breakpoints.

## Accessibility

- **Name**: the label text. With no `children`, pass `aria-label`.
- **Role**: native `<input type="checkbox">`, so Space toggles it and screen readers announce
  checked, unchecked and mixed (indeterminate) for free.
- **Contrast**: above. The unchecked border is a UI component, so 3:1 is the bar; checked with
  axe on every story in Light and Dark once built.
- **Forced colours**: forced-colours mode replaces the custom colours, so there the box goes back
  to its native look (`appearance: auto`), as Select's caret does, and the drawn tick is removed.
- **Error**: `invalid` sets `aria-invalid`; the message is Form field's.
- **Groups**: several checkboxes about one question go in a `<fieldset>` with
  `<Label as="legend">`. The `check-group` class below resets the fieldset.

## Groups

A CSS class only, no React component: `<fieldset class="check-group">` removes the fieldset's
border, margin and padding and stacks its options with `spacing.2` (0.5rem) between them;
`check-group--inline` puts them in a wrapping row with `spacing.4` between. Error and help text
for the whole group, and a React wrapper, are Form field's (batch 2, #64).

## Using outside React

- The markup above. Load `tokens.css`, then `Checkbox.css`.
- Sizes: `check--sm`, `check--lg` on the label; base has no class.
- States are native: `checked`, `disabled`, `aria-invalid="true"`. Indeterminate is the DOM
  property `input.indeterminate = true`, set from script.
- albertcss's `<div class="form__check"><input type="checkbox"> Text</div>` maps to the label
  above.

## Out of scope for this pass

- A switch (toggle): its own component, Switch (#111), in batch 2.
- Checkboxes styled as buttons (`button-group`): Button group.
- Group error text, help text and a React group component: Form field.
- A hover state: none of the form controls has one.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #109.
