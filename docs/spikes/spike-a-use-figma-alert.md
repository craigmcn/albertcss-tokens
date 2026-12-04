# Spike A: build Alert in Figma with `use_figma`

Run 2026-12-04 for #45 (Alert pilot #41). Sandbox file:
[Albert CSS Design System (Copy)](https://www.figma.com/design/yceNUSPpSwrjOupaECmMyS/Albert-CSS-Design-System--Copy-?node-id=2003-62).
Feeds the Phase 0 ADR in `docs/DESIGN_PROCESS.md` (see `docs/ROADMAP-1.0.md`).

**Result: `use_figma` wins.** It built the full Alert component set with correct semantic bindings in
2 write calls and no errors. The extractor route produces frames, not components, and binds Alert
colours to the wrong (Button) variables.

## What was built

- Component set **Alert** (`2003:62`): `Variant` (default, info, success, danger, warning) ×
  `Size` (base, sm) = 10 variants, plus `Message` (text), `Dismissible` (boolean, shows the ×),
  `Show icon` (boolean) and `Icon` (slot, since the React `icon` prop takes any node).
- Review frame **Alert — review vs Storybook** (`2003:63`): instances matching the AllVariants and
  Small stories.

## MCP calls used

| Tool             | Calls | Purpose                                                                    |
| ---------------- | ----: | -------------------------------------------------------------------------- |
| `whoami`         |     1 | Plan check (#44)                                                           |
| `create_session` |     1 | Required before file tools                                                 |
| `use_figma`      |     4 | Read-only: inventory, variable lookup, baseline audit, extractor structure |
| `use_figma`      |     2 | Writes: component set (one call), review frame                             |
| `get_screenshot` |     1 | Visual check against Storybook                                             |
| `use_figma`      |     2 | Binding audit, then a binding-only fix (stroke width, item spacing)        |

11 tool calls in all, 0 errors, 0 retries. Plus 3 skill-resource reads (`figma-use`,
`figma-generate-library`, component patterns), since Figma's Claude Code plugin isn't installed:
the MCP server serves the same skills as resources, so this didn't block anything.

## Cleanup needed

None in Figma: no failed or orphaned nodes. The audit found two raw values in the first build
(stroke weight, item spacing), fixed in place by one binding-only call. The review frame is kept on
purpose as the visual check.

## Binding accuracy

| Property              | `use_figma` build                 | Extractor + import plugin                  |
| --------------------- | --------------------------------- | ------------------------------------------ |
| Output type           | Component set, 10 variants, props | Plain frames, one per demo instance        |
| Background            | `semantic/alert/default/bg`       | `semantic/button/default/bg` (wrong)       |
| Border colour         | `semantic/alert/<variant>/border` | `semantic/button/<variant>/border` (wrong) |
| Text and × colour     | `semantic/alert/<variant>/text`   | `semantic/button/<variant>/text` (wrong)   |
| Radius / border width | `radius/md` / `border/width/1`    | Same                                       |
| Horizontal padding    | `spacing/2`                       | Same                                       |
| Base vertical padding | Literal 8 (0.5em in `Alert.css`)  | `spacing/2` (coincidental match)           |
| Font size             | `font/size/base`                  | Same                                       |
| Line height           | 160% base, auto sm (matches CSS)  | Auto everywhere                            |
| Close button          | Present, `Dismissible` toggles it | Missing                                    |

Colour bindings: 100% bound and 100% correct for `use_figma`. The extractor is also 100% bound
but 0% correct: it matches variables by value, and the Alert and Button colours are identical.
A later change to a Button token would recolour the extractor's Alerts.

## Compared to Storybook

Sizes match within a pixel: base 52 vs 51.6, sm 29 vs 28, width 488. Colours, borders, radius and
the × all match. The differences come from the font only:

- `font/family/body` is `system-ui, sans-serif`, which Figma can't bind, so text uses Inter (as the
  extractor did). Inter reads a little smaller than SF Pro, and its × glyph is smaller and sits
  lower.

## Not covered, and why

- **Dark mode.** Light and Dark are still separate single-mode collections, so a component can't
  switch modes. The 1.0 library file fixes this with modes (#52); the build binds to `Color` (light)
  only.
- **Variable hygiene.** The sandbox variables still have `ALL_SCOPES` and no WEB code syntax. That
  belongs to the token sync (#50, #52), not the component build.
- **Focus ring** on the close button: Figma components have no focus state to bind.

## Lessons for the build-component skill (#56)

- Audit bindings by variable _name_, not just "is bound": value-matched bindings look complete
  but point at the wrong tokens.
- Look up every structural variable before building (`border/width/*`, `spacing/0`), not just
  colours. The first build missed two of them.
- Keep CSS em-based literals as literals, and say so in the component description, rather than
  binding them to a spacing token that happens to match at 16px.
