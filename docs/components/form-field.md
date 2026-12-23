# Component Contract: Form field

Puts a label, one control, help text and an error message together and wires them up (Phase 3,
batch 2, #64). The atoms (Label, Input, Textarea, Select, Checkbox, Radio, Switch) each leave the
error message, help text, required marker, disabled label and spacing between fields to this
molecule. Ported from albertcss's `.form__group` (1rem below each field) and `.form__control-error`
(red text); help text and the required marker are new. Atomic level: Molecule.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `FormField.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#136), on its own page of the AlbertCSS Library:
[Form field component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=225-345).
`Kind` (field, group) × `Size` (sm, base, lg) × `State` (default, error, disabled), so 18
variants. Each nests exposed Label, Input (field) or two Checkbox (group) instances, so the label
text, value and options are edited on them; there's no `Label text` property of the set's own,
as planned. `Help text`, `Error text`, `Show help` and `Required` are the set's. State sets the
nested control's state too (error, disabled), and disabled dims the label row (the legend, in a
group) at 0.5, as `<FormField disabled>` does.
Help and error are `Body/sm` in `text.muted` and `text.danger`, each `spacing/1` below; options
are `spacing/2` apart; the `*` is `text.danger` in the label's Body size. 414/414 checks by name;
heights equal Storybook's (fields 87, 99, 115; two-option groups 100, 113, 131, and 25 more with
an error). The `spacing.4` bottom margin isn't drawn. Code Connect writes the control itself
rather than running Input's template, which would repeat the id, size and invalid FormField sets;
a swapped-in Radio or Switch option keeps its own name.

## Tokens

One new semantic colour, because no token means "text that reports a problem" (the only red text
token is Alert's, which belongs to the alert):

| Token (new)            | Light                 | Dark                            | Contrast on `surface.default` |
| ---------------------- | --------------------- | ------------------------------- | ----------------------------- |
| `semantic.text.danger` | `{color.red}` #b60202 | `{color.dark-mode.red}` #f49090 | 7.0:1 / 7.0:1                 |

Everything else exists:

| Value                      | Token                                           |
| -------------------------- | ----------------------------------------------- |
| Error text                 | `semantic.text.danger`                          |
| Required marker            | `semantic.text.danger`                          |
| Help text                  | `semantic.text.muted` (6.5:1 Light, 9.1:1 Dark) |
| Help, error size           | `font.size.sm`                                  |
| Space below each field     | `spacing.4` (albertcss's 1rem)                  |
| Space above help and error | `spacing.1`                                     |

## Variants

```html
<div class="field">
  <label class="label" for="email"
    >Email <span class="field__required" aria-hidden="true">*</span></label
  >
  <input
    class="input"
    id="email"
    required
    aria-invalid="true"
    aria-describedby="email-error email-help"
  />
  <p class="field__error" id="email-error">
    <span class="visually-hidden">Error: </span>Enter an email address
  </p>
  <p class="field__help" id="email-help">We'll only use it for receipts.</p>
</div>
```

A group (checkboxes, radios, switches) is a fieldset, with the label as its legend:

```html
<fieldset class="field check-group" aria-describedby="size-error">
  <legend class="label">Size</legend>
  <!-- Radio or Checkbox labels -->
  <p class="field__error" id="size-error">…</p>
</fieldset>
```

`<FormField>`:

| Prop       | Values             | Default | What it does                                                                         |
| ---------- | ------------------ | ------- | ------------------------------------------------------------------------------------ |
| `label`    | node               | none    | Required. The `<Label>`, or the `<legend>` in a group                                |
| `children` | element(s)         | none    | One control, or the options of a group                                               |
| `group`    | boolean            | `false` | Render a `fieldset.check-group` with a legend                                        |
| `inline`   | boolean            | `false` | In a group, the options in a wrapping row (`check-group--inline`)                    |
| `help`     | node               | none    | Help text, below the control                                                         |
| `error`    | node               | none    | Error message; when set, the control (or every option) gets `invalid`                |
| `required` | boolean            | `false` | Sets `required` on the control (radios only, in a group) and shows `*`               |
| `disabled` | boolean            | `false` | Sets `disabled` on the control, or on the fieldset in a group (#145)                 |
| `size`     | `sm`, `base`, `lg` | none    | Passed to the Label and the control(s); left out, the control's own size (or `base`) |
| `id`       | string             | `useId` | The control's id; the help and error ids derive from it                              |

FormField adds `id`, `aria-describedby` (error first, then help, after any the control already has),
`invalid`, `required`, `disabled` and `size` to its child with `cloneElement`, so any of the atoms, or a component
taking the same props (`size`, `invalid`), works as the control; a child's own `id` and `size`
are kept, and its own `required` and `disabled` too, which FormField only ever adds. A lone checkbox or switch goes in a group of one. In a group, `invalid` goes on every option
and `aria-describedby` on the fieldset. Radios without a `name` share one from `useId`, since
unnamed radios would each be a group of one (found in Button group's review); checkboxes stay
unnamed, since a generated name isn't stable. Options inside a fragment count. `required` goes on
radios only: a required checkbox must itself be checked, so "at least one" is the form's job.

Order: label, control, error, help. The error is closest to the control and read first.

## States

| State                         | Visual change                                               | Notes                                                                                                                                                                                                                                                      |
| ----------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Default                       | Label, control, help                                        |                                                                                                                                                                                                                                                            |
| Error                         | The message in `text.danger`; the control's own error state | Not colour only: the text is the message, prefixed "Error:" for screen readers                                                                                                                                                                             |
| Disabled                      | The label at 0.5 opacity, matching the control              | A group dims per option, and the legend too when the whole fieldset is `disabled`. The help stays readable: it may say why, and axe fails it dimmed. `:has(:is(input, select, textarea):disabled)`, since a select's placeholder option is `:disabled` too |
| Required                      | `*` after the label in `text.danger`                        | `aria-hidden`; `required` on the control is what's announced                                                                                                                                                                                               |
| Hover, focus, active, loading | None of its own                                             | The control's                                                                                                                                                                                                                                              |

## Responsive behavior

No change across breakpoints.

## Accessibility

- **Name**: the label (`for`/`id`), or the legend for a group.
- **Description**: `aria-describedby` points at the error and help, so both are read on focus.
- **Errors**: the error is in the DOM only while there is one. It isn't a live region: a form that
  validates on submit should move focus to the first invalid field (or an error summary, a later
  pattern).
- **Required**: the `*` is hidden from screen readers, which announce the native `required`
  instead. Forms should say once what `*` means.

## Using outside React

- The markup above. Load `tokens.css`, `Label.css`, the control's CSS, then `FormField.css`.
- Classes: `field`, `field__help`, `field__error`, `field__required`. A group adds `check-group`
  (and `check-group--inline`) from `Checkbox.css`.
- `visually-hidden` for the "Error:" prefix is defined in `FormField.css`.
- albertcss's `form__group` and `form__control-error` map to `field` and `field__error`.

## Out of scope for this pass

- An inline form layout (albertcss's `form--inline`) and multi-column forms: layouts, batch 5.
- An error summary at the top of a form, live validation and a character counter.
- An "(optional)" marker.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #136.
