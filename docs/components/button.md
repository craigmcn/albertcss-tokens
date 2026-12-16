# Component Contract: Button

Ported from albertcss's `_buttons.scss`, scoped down (see "Out of scope" below). First built as the
pipeline-proof prototype (#17), then reworked through the build-component skill (#60).

This is the pre-build planning artifact — kept for the record. The published reference is
`packages/components/src/components/Button.mdx` (rendered in Storybook), which also links to the Figma frame below; treat
that page as canonical, not this one, per `docs/DESIGN_PROCESS.md` — "Documentation site."

## Figma

[Button component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=19-243) in the AlbertCSS Library file, built with `use_figma` (#60).
`Variant` (7) × `Size` (sm, base, lg) × `State` (default, hover, focus, disabled), plus `Label`
(text). Colours bind to `Color` (Light/Dark modes); border width to `border/width/base`, radius to
`radius/md` (`radius/lg` for lg) and the base font size to `font/size/base`. The focus ring's
colour binds to the variant's `focusRing`. The em-based padding, the sm and lg font sizes, the
`0.2rem` ring spread and the disabled opacity stay literal, as they are in `Button.css`, and so
does the label's 120% line height (`font.lineHeight.control`; a unitless line height can't be a
variable). Code
Connect: `Button.figma.ts` (`State=disabled` maps to `disabled`; hover and focus have no prop).

The earlier sandbox frame (`Albert-CSS-Design-System`, node 48-1527) came from the extractor and
binds by value; it's superseded and retires with #59.

## Variants

| Variant     | Figma variable(s)                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| `default`   | `semantic/button/default/*` (`Color` collection, Light and Dark modes)                                |
| `primary`   | `semantic/button/primary/*`                                                                           |
| `secondary` | `semantic/button/secondary/*`                                                                         |
| `danger`    | `semantic/button/danger/*`                                                                            |
| `info`      | `semantic/button/info/*`                                                                              |
| `success`   | `semantic/button/success/*` (aliases albertcss's `$green`, matching its `.button--success` CSS class) |
| `warning`   | `semantic/button/warning/*`                                                                           |

Each variant binds `text`/`border`/`hoverBg`/`hoverText`/`hoverBorder`/`focusRing` (plus `bg` for
`default`; the others are transparent) — see `packages/tokens/tokens/color.json`'s
`color.semantic.button` tree for the exact token names. The `danger`, `info`, `success` and `warning`
focus rings alias the shared `semantic.focusRing.*` tokens.

Sizes: `sm` (0.9em, padding 0.25em 0.5em), `base` (padding 0.5em 1em) and `lg` (1.25em, radius
`radius.lg`, padding 0.5em 1em, 1px less at the bottom, as albertcss has it). Line height is `font.lineHeight.control` (1.2), not the
1.5 albertcss buttons inherit from `body`, which made them look padded out (#97).

## States

| State    | Behavior / visual change                                                          | Notes                                                                                                                                       |
| -------- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Default  | Outline style: coloured border and text                                           | `default` has a surface background; the other variants are transparent until hover                                                          |
| Hover    | Filled: coloured bg, white text, darker border                                    | Matches albertcss (`background-color: $primary` etc.). Not applied to a disabled button                                                     |
| Focus    | Same as hover, plus a `0.2rem` box-shadow ring in the variant's `focusRing` token | `:focus-visible`, so keyboard focus only: a mouse click leaves no ring or sticky fill. albertcss uses `:focus`; this is a deliberate change |
| Active   | Same as hover (albertcss doesn't distinguish `:active` further)                   |                                                                                                                                             |
| Disabled | `opacity: 0.5`, `cursor: not-allowed`, no hover change                            | **New**: albertcss has no disabled state; added because it's an accessibility requirement, not a parity gap to preserve                     |
| Error    | N/A                                                                               | Buttons don't have an error state in albertcss; `danger` variant covers destructive actions                                                 |
| Loading  | Not implemented                                                                   | Out of scope for this pass — no loading-spinner token or pattern exists yet                                                                 |

## Responsive behavior

No change across breakpoints — matches albertcss (buttons aren't breakpoint-dependent).

## Accessibility

- **Focus order**: natural DOM order, no `tabIndex` override.
- **ARIA role**: native `<button>` element — no custom role needed. `type="button"` by default (won't
  accidentally submit a form).
- **Contrast requirements**: axe passes on every story in Light and Dark, including the focused
  state. Outline variants rely on the page background, so dark mode needs a dark surface behind
  them (Storybook's canvas uses `semantic.surface.default`). Disabled buttons are exempt (WCAG 1.4.3).
- **Keyboard interaction**: standard button semantics (Space/Enter activate) — no custom key
  handling. The `KeyboardFocus`, `Clicked` and `Disabled` stories have `play` tests for this.

## Using outside React

See `Button.mdx`'s "Using outside React" section (the published reference — this file just points
to it, per the note at the top).

## Out of scope for this pass

Deliberately not ported, to keep this milestone about proving the pipeline rather than full parity:

- `link` variant (#118)
- The `--dark` forced-dark-style variant (a distinct design concept from color-scheme dark mode —
  see the commit that added `color.semantic.button.*` for why)
- `:visited` state (this component targets `<button>` elements, not link-styled-as-button; #118)
- Loading state / spinner

Follow-up work for these belongs as new issues on the [project board](https://github.com/users/craigmcn/projects/19),
not silently folded into this contract later.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19) — issue #60.
