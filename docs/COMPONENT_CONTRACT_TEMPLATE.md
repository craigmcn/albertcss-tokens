# Component Contract: [Name]

Fill this in and agree it — with whoever's wearing the design hat, even if that's still just
Craig — before building the component. This is the artifact that stops "designer ships 6 button
states, dev builds 3." See `docs/DESIGN_PROCESS.md` for how this fits into the wider process.

Copy this file to `docs/components/[name].md` and fill in every section — an empty section means it
hasn't been decided yet, not that it doesn't apply. This contract is the pre-build planning
artifact; the published reference is the component's page on the docs site, or its
MDX page in Storybook until it has one (see `docs/DESIGN_PROCESS.md` — "Documentation site").

## Figma

Link to the component's Figma frame (right-click it in Figma → Copy link) once one exists — this
is what the published MDX page links back to, so leave a placeholder here if the Figma component
isn't built yet rather than skipping this section.

## Variants

List every variant (e.g. `primary`, `secondary`, `danger`). For each, name the semantic/component
tokens it binds to in Figma — never a primitive, never a raw value (see `docs/DESIGN_PROCESS.md`
— "Token tiers").

| Variant | Figma variable(s) |
| ------- | ----------------- |
|         |                   |

## States

Every interactive component needs all of these designed, not just "default" — this is where
accessibility gaps usually creep in silently.

| State    | Behavior / visual change | Notes                                                                     |
| -------- | ------------------------ | ------------------------------------------------------------------------- |
| Default  |                          |                                                                           |
| Hover    |                          |                                                                           |
| Focus    |                          | Must be visibly distinct from hover — this is what keyboard users rely on |
| Active   |                          |                                                                           |
| Disabled |                          |                                                                           |
| Error    |                          |                                                                           |
| Loading  |                          |                                                                           |

## Responsive behavior

What changes across breakpoints (`breakpoint.sm/md/lg/xl`), if anything. State "no change" explicitly
if that's the answer — don't leave this blank meaning "undecided."

## Accessibility

- **Focus order**: where does this land in tab order relative to surrounding content?
- **ARIA role**: native HTML element preferred; if a custom role is needed, name it and why.
- **Contrast requirements**: confirm text/background pairs meet WCAG AA (4.5:1 normal text, 3:1 large
  text/UI components) using the actual token values, not eyeballed.
- **Keyboard interaction**: what keys does this respond to beyond Tab/Enter/Space, if any?

## Using outside React

The CSS behind every component here is meant to work with zero React coupling — same portability
that makes albertcss itself usable anywhere (see `docs/DESIGN_PROCESS.md` — "Component framework
scope"). Fill this in once the component is built, mirroring `Button.mdx`'s "Using outside React"
section:

- The plain CSS class names (base class, variant modifiers, size modifiers) and any that are
  no-ops (e.g. a "default size" modifier with no actual CSS rule).
- Anything needed beyond the component's own stylesheet and `tokens.css` (which sets
  `color-scheme` and the `data-theme` override), e.g. any global rule the component silently
  depends on.
- Which states are classes vs. native HTML attributes/pseudo-classes (e.g. `disabled` is an
  attribute, not a class).

Don't skip this because "it's just React right now" — writing it down is what proves the CSS is
actually portable rather than assumed to be.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19) — this section
is just a pointer, don't duplicate status here.
