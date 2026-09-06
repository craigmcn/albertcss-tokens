# Component Contract: Button

First component built end-to-end through the process in `docs/DESIGN_PROCESS.md` — the pipeline-proof
milestone (GitHub issue #17). Ported from albertcss's `_buttons.scss`, scoped down (see "Out of scope"
below).

This is the pre-build planning artifact — kept for the record. The published reference is
`packages/components/src/components/Button.mdx` (rendered in Storybook), which also links to the Figma frame below; treat
that page as canonical, not this one, per `docs/DESIGN_PROCESS.md` — "Documentation site."

## Figma

https://www.figma.com/design/w9iiU9iOQStAQaHwF4tFJj/Albert-CSS-Design-System?node-id=48-1527

## Variants

| Variant     | Figma variable(s)                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `default`   | `semantic/button/default/*` (Color + Color Dark collections)                                          |
| `primary`   | `semantic/button/primary/*`                                                                           |
| `secondary` | `semantic/button/secondary/*`                                                                         |
| `danger`    | `semantic/button/danger/*`                                                                            |
| `info`      | `semantic/button/info/*`                                                                              |
| `success`   | `semantic/button/success/*` (aliases albertcss's `$green`, matching its `.button--success` CSS class) |
| `warning`   | `semantic/button/warning/*`                                                                           |

Each variant binds `bg`/`text`/`border`/`hoverBg`/`hoverText`/`hoverBorder`/`focusRing` — see
`packages/tokens/tokens/color.json`'s `color.semantic.button` tree for the exact token names.

## States

| State    | Behavior / visual change                                                          | Notes                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Default  | Outline style: transparent/white bg, colored border + text                        | `default` variant only has a white bg; primary/secondary/danger are transparent-bg outline until hover                                      |
| Hover    | Filled: colored bg, white text, darker border                                     | Matches albertcss exactly (`background-color: $primary` etc.)                                                                               |
| Focus    | Same as hover, plus a `0.2rem` box-shadow ring in the variant's `focusRing` token | Keyboard-visible — `:focus` and `:hover` share styling in albertcss's source, ring is what makes focus distinguishable                      |
| Active   | Same as hover/focus (albertcss doesn't distinguish `:active` further)             |                                                                                                                                             |
| Disabled | `opacity: 0.5`, `cursor: not-allowed`                                             | **New** — albertcss's source has no disabled state at all; added here since it's an accessibility requirement, not a parity gap to preserve |
| Error    | N/A                                                                               | Buttons don't have an error state in albertcss; `danger` variant covers destructive actions                                                 |
| Loading  | Not implemented                                                                   | Out of scope for this pass — no loading-spinner token or pattern exists yet                                                                 |

## Responsive behavior

No change across breakpoints — matches albertcss (buttons aren't breakpoint-dependent).

## Accessibility

- **Focus order**: natural DOM order, no `tabIndex` override.
- **ARIA role**: native `<button>` element — no custom role needed. `type="button"` by default (won't
  accidentally submit a form).
- **Contrast requirements**: not yet formally checked against WCAG AA — tracked by issue #15 (a11y addon)
  once wired into this story.
- **Keyboard interaction**: standard button semantics (Space/Enter activate) — no custom key handling.

## Using outside React

See `Button.mdx`'s "Using outside React" section (the published reference — this file just points
to it, per the note at the top).

## Out of scope for this pass

Deliberately not ported, to keep this milestone about proving the pipeline rather than full parity:

- `link` variant
- The `--dark` forced-dark-style variant (a distinct design concept from color-scheme dark mode —
  see the commit that added `color.semantic.button.*` for why)
- `:visited` state (this component targets `<button>` elements, not link-styled-as-button)
- Loading state / spinner

Follow-up work for these belongs as new issues on the [project board](https://github.com/users/craigmcn/projects/19),
not silently folded into this contract later.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19) — issue #17.
