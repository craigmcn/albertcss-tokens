# Spike B: capture Storybook and the albertcss demo with `generate_figma_design`

Run 2026-12-04 for #46. Sandbox file:
[Albert CSS Design System (Copy)](https://www.figma.com/design/yceNUSPpSwrjOupaECmMyS/Albert-CSS-Design-System--Copy-?node-id=2006-28).
Compare with [Spike A](spike-a-use-figma-alert.md). Feeds the Phase 0 ADR.

**Result: good for layout references, not for building components.** The captures are pixel-close
and fast. But they are raw frames, not components. Only colours bind to variables, and those
bindings are matched by value, so most of them point at the wrong tokens.

## What was captured

| Capture                                   | Node      | Size         | Nodes | Max depth |
| ----------------------------------------- | --------- | ------------ | ----: | --------: |
| Storybook `Molecules/Alert` → AllVariants | `2006:28` | 1280 × 800   |    22 |         5 |
| albertcss demo (`albertcss.craigmcn.com`) | `2007:28` | 1280 × 24051 | 3,235 |        15 |

Both landed on Page 1 next to the Spike A component set. No new variables or styles were created.

## MCP calls used

| Tool                    | Calls | Purpose                                              |
| ----------------------- | ----: | ---------------------------------------------------- |
| `create_session`        |     1 | New session for this spike                           |
| `generate_figma_design` |     4 | 2 capture IDs, 2 polls (both done on the first poll) |
| `use_figma`             |     2 | Read-only: locate captures, binding audit            |
| `get_screenshot`        |     1 | Visual check                                         |

8 tool calls, 0 errors. The capture runs in a browser, not in the MCP server. Storybook (local)
used a script tag added to a scratch copy of the static build. albertcss (external) used
script injection, with the CSP stripped through a route handler. Both ran in a local headless
Playwright, not the Playwright MCP server the tool asks for.

## Binding accuracy

Coverage (bound / total) in each capture:

| Property    | Storybook Alert | albertcss demo |
| ----------- | --------------- | -------------- |
| Fill colour | 13 / 13         | 1,777 / 1,787  |
| Stroke      | 5 / 5           | 525 / 562      |
| Radius      | 0 / 5           | 0 / 216        |
| Padding     | 0 / 7           | 0 / 956        |
| Gap         | 0 / 1           | 0 / 10         |
| Font size   | 0 / 7           | 0 / 1,337      |

Colours only, matched by value. Correctness on the five Storybook Alerts:

| Layer      | Bound to                                                       | Correct? |
| ---------- | -------------------------------------------------------------- | -------- |
| Background | `semantic/card/bg`                                             | 0 / 5    |
| Border     | `semantic/alert/*/border` (default: `semantic/border/default`) | 4 / 5    |
| Text       | Primitives: `grey/800`, `info`, `green`, `red`, `warning`      | 0 / 5    |

4 of 15 colour bindings are right (27%). On the albertcss page the Alerts bind only to
primitives (`white`, `grey/400`, `info`), with 0% correct. Across the page, `black` (833) and
`pink` (355) are the most-used bindings, which is value-matching at work, not intent.

Compared with the other routes:

| Route                   | Output                     | Colour bound | Colour correct | Spacing/radius/type bound |
| ----------------------- | -------------------------- | ------------ | -------------- | ------------------------- |
| `use_figma` (Spike A)   | Component set, 10 variants | 100%         | 100%           | Yes                       |
| Extractor + import      | Frames                     | 100%         | 0%             | Yes (value-matched)       |
| `generate_figma_design` | Frames                     | ~99%         | 27%            | No                        |

## Visual fidelity

Very high. Heights match the browser (51.6 vs 51.6), line height is kept as 25.6px, and the close ×
is captured, which the extractor dropped. The font is still Inter for `system-ui`. Auto layout is
inferred on most frames (13 of 15 in the Alert story).

## Cleanup needed

Nothing broke. To be useful beyond a reference, a capture would need its colours rebound to semantic
tokens, and radius, padding, gap and font size bound from scratch. It would also need to become
components. That is more work than building with `use_figma`. The tool's own output recommends
deleting a capture once it has served as a layout reference.

## Where it fits

- **Yes:** whole-page and layout references (the albertcss demo in one call), and a visual target
  to check a `use_figma` build against.
- **No:** component construction or token binding. Spike A's route stays the build path.
- **Retire the extractor anyway:** for reference captures, `generate_figma_design` beats it on
  fidelity (close button, line height) and needs no custom code.
