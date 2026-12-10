# Component Contract: Textarea

The multi-line text field atom (Phase 3, batch 1). albertcss has no textarea rules of its own: a
`<textarea class="form__control">` takes the same `.form__control` styles as an input. This
does the same: the textarea has the `input` class (from `Input.css`) plus a small `textarea`
modifier. Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Textarea.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#105), on its own page of the AlbertCSS Library:
[Textarea component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=99-75),
cloned from Input's set: `Size` (sm, base, lg), `State` (default, focus, error, error focus,
disabled), `Placeholder` (true, false) and a `Value text` property, so 30 variants. The bindings
are the same as Input's. The differences are the fixed heights (79, 90 and 112px), top-aligned text
and text wrapping to 3 lines. Code Connect: `Textarea.figma.ts`, which works like Input's. 564/564
checks by name; Light and Dark match Storybook.

## Tokens

None new. Textarea uses Input's tokens with the same meaning, so it shares them rather than
duplicating them under `semantic.textarea.*`:

| Value              | Token                                           |
| ------------------ | ----------------------------------------------- |
| Background         | `semantic.surface.default`                      |
| Text / placeholder | `semantic.text.default` / `semantic.text.muted` |
| Border / error     | `semantic.input.border` / `input.errorBorder`   |
| Focus ring / error | `semantic.focusRing.primary` / `danger`         |
| Border width       | `border.width.base`                             |
| Radius             | `radius.md` (`radius.lg` for lg)                |
| Font size          | `font.size.sm` / `base` / `lg`                  |
| Line height        | `font.lineHeight.base` (1.5)                    |

The literals are Input's too: 0.5em padding, a 0.2rem ring and 0.5 opacity when disabled.

## Variants

`<Textarea>` renders `<textarea class="input textarea …">`. Every other attribute (`rows`,
`value`, `placeholder`, `required`, `disabled`, `readOnly`, `maxLength`, `id`,
`aria-describedby`) passes through.

| Prop       | Values             | Default | CSS                                                             |
| ---------- | ------------------ | ------- | --------------------------------------------------------------- |
| `size`     | `sm`, `base`, `lg` | `base`  | `input--sm` / `input--lg`, as Input                             |
| `invalid`  | boolean            | `false` | `input--invalid` and `aria-invalid="true"`                      |
| `rows`     | number             | `3`     | Native. The browser default of 2 is too short for a field       |
| `autoGrow` | boolean            | `false` | `textarea--auto-grow`: grows with its content, from `rows` tall |

The `textarea` modifier adds only:

- **`resize: vertical`.** The browser default, `both`, lets someone drag the field wider than its
  `width: 100%` and break the layout.
- **`min-height`** of one line plus padding and border (line height × 1em, plus 1em of padding
  and two `border.width.base`), so dragging can't make it shorter than an Input.

That makes a base Textarea 3 × 24 + 16 + 2 = 90px tall (sm 79px, lg 112px).

`autoGrow` (added after the contract was agreed, once `field-sizing` turned out to be Baseline
2026: Chrome 123, Safari 26.2, Firefox 152) adds `textarea--auto-grow`:

- **`field-sizing: content`**, so the field grows with each line and shrinks back, with no
  JavaScript. Browsers without it keep the fixed `rows` height.
- **`min-height` of `rows` lines.** `field-sizing` ignores `rows` and would start at one line, so
  Textarea sets `--textarea-rows` from `rows` and the CSS reads it (3 if unset, for plain HTML).
- **`resize: none`** where `field-sizing` is supported, since the field sizes itself. Elsewhere it
  keeps the drag handle, as a plain Textarea.
- No maximum. A consumer can cap it with `max-height`, after which it scrolls.

## States

Input's states, unchanged: default, focus (`:focus` ring), disabled (opacity 0.5,
`not-allowed`), read-only (no change), and error (border plus danger ring). No hover, active or
loading state. Resizing isn't a state.

## Responsive behavior

No change across breakpoints.

## Accessibility

- **Name**: `<Label htmlFor>` matching its `id`, or `aria-label`; a placeholder isn't a name. Every
  story pairs it with a Label.
- **Error**: `invalid` sets `aria-invalid="true"` and wins over a forwarded `aria-invalid`, as Input.
- **Keyboard**: native. Enter inserts a new line, and Tab leaves the field.
- **Contrast**: as Input. Checked with axe on every story in Light and Dark once built.
- **Character count**: `maxLength` passes through, but a visible counter (and announcing it) is
  out of scope.

## Using outside React

- `<textarea class="input textarea">`, plus `input--sm` or `input--lg`. Load `Input.css` and
  `Textarea.css` after `tokens.css`.
- The error state is `aria-invalid="true"` or `input--invalid`, as Input.
- albertcss's `<textarea class="form__control">` maps to `input textarea`.

## Out of scope for this pass

- A character counter, error text and help text: Form field molecule.
- Turning off resizing (`resize: none`). A consumer can do that with `className` or `style`.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #105.
