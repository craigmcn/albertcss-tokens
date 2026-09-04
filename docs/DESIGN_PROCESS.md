# Design–Development Process

How tokens, Figma, and Storybook fit together, and who's responsible for what at each
handoff point. This exists to fix a specific recurring problem from past projects: designers
producing fully-designed Figma files with magic numbers, colours, and detached rectangles that
developers then had to reverse-engineer by hand. The fix is enforcing token usage _in Figma_,
not cleaning it up after the fact in code.

## Token tiers

Three layers, each with a single owner and a clear direction of change:

| Tier          | Example                                | Owner                                                                              | Lives in                                  |
| ------------- | -------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------- |
| **Primitive** | `color.blue.500`, `spacing.4`          | This repo (code)                                                                   | `tokens/*.json`                           |
| **Semantic**  | `color.bg.surface`, `color.text.error` | This repo (code)                                                                   | `tokens/*.json` (aliases onto primitives) |
| **Component** | `button.primary.bg`                    | This repo (code), added only when a component's needs diverge from semantic tokens | `tokens/*.json`                           |

Primitives are raw values ported from albertcss. Semantic tokens name a _role_, not a value, and
are what makes re-theming (e.g. dark mode) possible without touching components. **Figma
components and screens must never bind directly to a primitive** — always semantic (or
component) tokens — and must never leave a raw hex/px value unbound. This is the rule that
actually prevents magic numbers; it's enforced by what's available to bind to in Figma, not by
review after the fact.

The semantic tier is being built incrementally, scoped to what each component actually needs —
not a full port of albertcss's entire `_root.scss` theme-token map up front. `color.semantic.button.*`
(2026-09-04) is the first slice, built for the Button component contract. Extend it the same way for
each new component rather than pre-building semantic tokens speculatively.

### Changing a token

1. Need a new value or role? PR against `tokens/*.json` in this repo, reviewed like code.
2. Merge, then re-run the Figma plugin sync (`figma-plugin/`) to push the new/changed Variable.
3. Only after the Variable exists in Figma can a designer bind to it.

No token round-trips from Figma back to code (see CLAUDE.md — Tokens Studio's paid tier was
rejected). If a value is explored in Figma first, it gets ported back into `tokens/*.json` by
hand and the plugin re-run.

### Derived values aren't tokens

Not every consistent number is its own token. A grouped/connected control (e.g. Button Group)
collapses each shared border by offsetting the next item by `-border.width.base` instead of using
`gap` — that -1px is a _function of_ the border-width primitive, not an independent value, so it
doesn't get its own token. Giving it one would let it silently drift out of sync with
`border.width.base` if that value ever changed.

The rule: if a value can be stated as "= -X" or "= X × N" of an existing primitive, document the
relationship (here, and/or as a code comment where it's used) rather than adding a second token
for it. The one wrinkle is Figma itself — Variables can't bind to "the negative of another
variable," so a Button Group's Auto Layout item-spacing in Figma has to be set as the literal
value (currently -1, i.e. `-border.width.base` at 1px) rather than bound to a Variable. If
`border.width.base` ever changes, that literal needs updating by hand alongside it — call this out
in review rather than expecting the binding to catch it.

`tokens/border.json` has two related but distinct entries under `border.width`:

- **`base`** (1px) — the default border width, for `.border` and for components that just draw a
  plain 1px border (buttons, cards, etc.).
- **`{0,1,2,3,4}`** (0px–4px) — the explicit width scale backing the `.border-0`–`.border-4`
  utilities (`_borders.scss`).

`base` and `1` happen to share a value today, same as `radius.md` doubling as both a utility-scale
entry and the implicit component default — but they're kept as separate token entries here rather
than folded into one, since `.border` and `.border-1` are conceptually distinct utilities (default
vs. explicit width) that could diverge later even though they don't today.

None of this is wired back into albertcss's SCSS yet — same deferred status as the rest of the
token pipeline (see CLAUDE.md "Bridging into albertcss's real SCSS"). albertcss currently hardcodes
`1px`/`2px`/`3px`/`4px` directly in both `.border`/components and the `.border-1`–`.border-4`
utilities, with no `$border-width` variable tying them together (unlike `$border-radius`, which
already matches `radius.md` by explicit reference) — introducing that variable, and pointing it and
the utility scale at these tokens, is planned for when this repo and albertcss are synced.

## Atomic Design mapping

A shared vocabulary across Figma and code so "Button" and "primary" mean the same thing on both
sides. Templates and pages are Figma-only compositions — not componentized in code.

| Layer             | Figma                                                   | Code / Storybook                        |
| ----------------- | ------------------------------------------------------- | --------------------------------------- |
| Tokens            | Variables (Color / Color Dark / Primitives collections) | `tokens/*.json` → `dist/css/tokens.css` |
| Atoms             | Base components (Button, Input, Badge)                  | Leaf components                         |
| Molecules         | Composed components (Form Field, Card header)           | Composed components                     |
| Organisms         | Sections (Nav, Data table)                              | Composed components                     |
| Templates / Pages | Figma pages                                             | — (app-level, not built here)           |

Component and variant/prop names must match exactly between the Figma library and Storybook
(e.g. "Button / variant=primary / state=disabled" in both places).

## The component contract

Before a component is built, its spec is agreed in a short doc — either a Storybook doc page or
a markdown file alongside the component. This is what stops "designer ships 6 button states,
dev builds 3." Cheap to write, and it's the artifact that actually de-risks the handoff. Cover:

- **Variants** (primary/secondary/etc.)
- **States**: default, hover, focus, active, disabled, error, loading
- **Responsive behavior**: what changes across breakpoints, if anything
- **Accessibility**: focus order, ARIA role, contrast requirements

## Status taxonomy

Tracked on this repo's GitHub Project board (see `active_projects.md` for the project link
pattern used across Craig's repos) so "is this safe to use yet" is answerable without asking a
person:

```
Proposed → Tokens ready → Figma ready → Building → In Storybook → Documented
```

A component only reaches "Documented" once its Storybook doc page (contract above) is written
and its Figma library entry has all values bound to Variables.

## Source of truth by question

| Question                                         | Answer lives in                         |
| ------------------------------------------------ | --------------------------------------- |
| What's the current value of a token?             | `tokens/*.json` / `dist/css/tokens.css` |
| What does a component look like, in every state? | Storybook (once built)                  |
| Is this component ready to use?                  | GitHub Project board status             |
| How should I use this component?                 | Storybook doc page (component contract) |

## Open items

This process assumes pieces that don't exist yet in this repo:

- Semantic token tier (see "Token tiers" above)
- Storybook itself — no component layer yet (see CLAUDE.md "Not yet done")
- A Figma library file with published components — a Figma file with Variables exists (see
  `figma-plugin/`), but no components have been built/published in it yet

Tracked as GitHub issues on the [project board](https://github.com/users/craigmcn/projects/19) as of
2026-09-04 — see that board for current status rather than this list.

The component contract template is done: `docs/COMPONENT_CONTRACT_TEMPLATE.md`.
