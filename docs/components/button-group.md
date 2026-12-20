# Component Contract: Button group

Joins buttons into one row with shared borders (Phase 3, batch 2, #64). Ported from albertcss's
`_button-group.scss`, which has two modes, both kept:

- **Buttons**: separate actions side by side (Bold / Italic / Underline as commands).
- **Segmented**: radio or checkbox inputs, each drawn as a button; the chosen one shows its
  variant's filled look (Left / Centre / Right alignment).

Atomic level: Molecule (it's made of Buttons).

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `ButtonGroup.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#135), on its own page of the AlbertCSS Library:
[Button group component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=204-431).
`Mode` (buttons, segmented) × `Size` (sm, base, lg) × `Variant` (the seven Button variants), so 42
variants. The `Variant` axis wasn't planned: it switches the whole group at once, since a group
shouldn't mix variants. Each part is an exposed Button instance, so its label and State stay
editable; a checked segment is Button's hover State, and the segmented variants show the first
one checked, drawn on top. The gap is −1px (`border.width.base`, which a gap can't bind as a
negative value) and the inner corners are 0; the outer ones keep Button's `radius/md` (`lg` for
lg). 1050/1050 checks (each part's Button variant and state, label, corners by name, overlap);
heights within 0.3px of Storybook. Button's focus State shows the hover fill as well as the
ring, which a focused segment doesn't, so segments stay on default or hover. An unchecked segment's doubled-border hover isn't drawn. Code Connect reads
each part: Buttons render through Button's own template, and segments become
`ButtonGroupOption`s, always radios, since Figma can't tell a radio segment from a checkbox one.

## Tokens

None new. Each button keeps its own variant's tokens (`semantic.button.<variant>.*`). Checked
segments use the variant's hover tokens, as albertcss does (its checked rule copies each
variant's hover fill, border and text):

| Value          | Token                                             |
| -------------- | ------------------------------------------------- |
| Checked fill   | `semantic.button.<variant>.hoverBg`               |
| Checked text   | `semantic.button.<variant>.hoverText`             |
| Checked border | `semantic.button.<variant>.hoverBorder`           |
| Focus ring     | `semantic.button.<variant>.focusRing`             |
| Shared border  | `border.width.base` (the overlap between buttons) |
| Outer corners  | `radius.md` (`radius.lg` for `lg`, as Button)     |

## Variants

Buttons mode:

```html
<div class="button-group" role="group" aria-label="Text style">
  <button class="button button--default">Bold</button>
  <button class="button button--default">Italic</button>
</div>
```

Segmented mode: each input comes just before its label, which is styled as the button.

```html
<div class="button-group" role="radiogroup" aria-label="Alignment">
  <input
    class="button-group__input"
    type="radio"
    id="a-left"
    name="align"
    checked
  />
  <label class="button button--primary" for="a-left">Left</label>
  <input class="button-group__input" type="radio" id="a-right" name="align" />
  <label class="button button--primary" for="a-right">Right</label>
</div>
```

React:

| Component           | Props                                                                                                                           | Renders                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `ButtonGroup`       | `aria-label` or `aria-labelledby` (one required), `type`: `group` \| `radiogroup`, children                                     | `div.button-group` with the role                          |
| `Button`            | As today                                                                                                                        | A button in buttons mode                                  |
| `ButtonGroupOption` | `type`: `radio` \| `checkbox`, `variant`, `size`, `name`, `value`, `checked`/`defaultChecked`, `onChange`, `disabled`, children | The hidden input and its `label.button`, ids from `useId` |

`ButtonGroupOption`'s ref and input attributes go to the `<input>`, as Checkbox's do.
Use `type="radiogroup"` on the group for radio options; checkbox options use `group`.

The layout: `inline-flex`; every button after the first moves back by `border.width.base` so
neighbouring borders overlap into one line; inner corners are square, outer corners keep the
button's radius. Mixed sizes or variants in one group aren't supported.

## States

| State    | Visual change                                                                      | Notes                                                                                                                       |
| -------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Default  | Each button's own look                                                             |                                                                                                                             |
| Hover    | Button's hover; an unchecked segment keeps its look and its border doubles, raised | `z-index: 1`. A 1px outline inside the border, in the border colour. The fill means checked, so hovering can't look checked |
| Focus    | Button's ring; for a segment, on the label when the input is focused               | `:focus-visible`, `z-index: 2` so no neighbour covers the ring. No focus fill, which would look checked                     |
| Checked  | The variant's hover fill, text and border, raised                                  | Segmented only                                                                                                              |
| Active   | None                                                                               |                                                                                                                             |
| Disabled | Button's 0.5 opacity; for a segment, `:disabled + .button`                         | A disabled segment takes no pointer events, so it gets no hover fill (and no `not-allowed` cursor)                          |
| Error    | None                                                                               | A required segmented choice gets its error from Form field                                                                  |
| Loading  | None                                                                               |                                                                                                                             |

## Responsive behavior

No change across breakpoints. The group doesn't wrap: a row too long for its container should be a
Select or a menu instead.

## Accessibility

- **Role**: buttons mode is `role="group"`, segmented radio mode `role="radiogroup"`; both need an
  `aria-label` (or `aria-labelledby`).
- **Keyboard**: buttons mode tabs to each button. Segmented radios are one tab stop, with the arrow
  keys moving the choice, for free from the native radios. Checkbox segments tab one by one and
  toggle with Space.
- **Hidden inputs**: `clip-path: inset(50%)` and `position: absolute`, not `display: none`, so
  they stay focusable and announced; the label takes the pointer.
- **Checked isn't colour only**: the fill changes from outline to solid.
- **Forced colours**: the solid fill is replaced, so a checked segment gets a `Highlight` border
  and `HighlightText` on `Highlight`, opted out of forced colours so the text's backplate doesn't
  hide it, and focus is a solid `CanvasText` outline.

## Using outside React

- The markup above. Load `tokens.css`, `Button.css`, then `ButtonGroup.css`.
- States: `checked` and `disabled` on the input; the label shows them.
- albertcss's `.button-group` and `.button-group__input` map one to one.

## Out of scope for this pass

- A vertical group, and a toolbar (`role="toolbar"` with roving tabindex).
- Icon-only segments: a segment with an Icon and an `aria-label` works, but no story covers it yet.
- Split buttons and dropdowns (batch 3).

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #135.
