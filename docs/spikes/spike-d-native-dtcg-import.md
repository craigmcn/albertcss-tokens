# Spike D: Figma's native DTCG variable import

Run 2026-12-04 for #48. Sandbox file:
[Albert CSS Design System (Copy)](https://www.figma.com/design/yceNUSPpSwrjOupaECmMyS/Albert-CSS-Design-System--Copy-).
Compare with [Spike A](spike-a-use-figma-alert.md), [B](spike-b-generate-figma-design.md) and
[C](spike-c-code-connect.md). Feeds the Phase 0 ADR and #52.

**Result: native import can replace the plugin's variable sync, once our token JSON uses
2025.10 value shapes.** With the right shapes, it imported all 109 colour tokens as one collection
with Light and Dark modes. It kept aliases as aliases, and it kept a description, scopes and WEB
code syntax. Our files as they are today fail: hex colour strings and `rem` dimensions are rejected.

## What was tested

Import is in the Variables view only: no Plugin API or REST endpoint, so a person runs it. Create an
empty collection, then drop a file on it or right-click a mode and choose **Import mode**. Each
file becomes one mode, named after the file.

| Test | File                                                                  | Result                    |
| ---- | --------------------------------------------------------------------- | ------------------------- |
| 1    | `color.json` as it is (hex strings, `{color.x}` aliases, `dark-mode`) | Error, 0 variables        |
| 2    | Light/Dark files, hex strings, aliases rewritten to drop `color.`     | Error, 0 variables        |
| 3    | Same as 2, colours as 2025.10 objects (`colorSpace`, `components`)    | **109 / 109, both modes** |
| 4    | `spacing.json` as it is (`"0.5rem"`)                                  | 0 variables               |
| 5    | Spacing as 2025.10 objects in px (`{ "value": 8, "unit": "px" }`)     | **10 / 10**               |

Figma's message on failure was only "Encountered errors importing tokens", with no reason for
each token. The cause was found by changing one thing at a time (tests 2 → 3 and 4 → 5).

Pitfall: importing several files at once into a new collection makes one mode per file, and creates
only the variables present in _every_ file. The first attempt dropped all seven test files together
and got seven empty modes.

## Test 3 against the plugin's collections

| Property                         | Native import (test 3)                   | Our plugin (`Color` + `Color Dark`)        |
| -------------------------------- | ---------------------------------------- | ------------------------------------------ |
| Structure                        | One collection, `Light` and `Dark` modes | Two single-mode collections                |
| Variable names                   | Same 109 names                           | Same 109 names                             |
| Values (resolved)                | 212 / 218 match (see below)              | Reference                                  |
| Aliases                          | 148 kept as aliases, 0 broken            | None: Style Dictionary resolves them first |
| `$description`                   | Imported                                 | Not supported                              |
| `com.figma.scopes` extension     | Imported (`FRAME_FILL`, `SHAPE_FILL`)    | `ALL_SCOPES` always                        |
| `com.figma.codeSyntax` extension | Imported (`WEB: var(--color-white)`)     | Not set                                    |
| Tokens without extensions        | `ALL_SCOPES`, no code syntax             | Same                                       |

The description, scopes and code syntax were tested on one probe token. Figma's help page doesn't
mention them, but they work. That fixes the "variable hygiene" gap from Spike A at source, in the
token JSON.

The 6 value mismatches are the dark `semantic/button/*/hoverBg` tokens. In code they are the same
in both modes (`#005b99` for primary): the dark-mode tree doesn't override them, and Button.css uses
one variable. In the test's dark file they kept the light alias `{primary}`, and in a collection
with modes an alias follows the mode, so they resolved to dark primary. That came from how the test
file was built, not from a Figma bug, but #52 must allow for it. A token that must not change
between modes has to alias a variable in a single-mode collection (Primitives), or hold a fixed
value.

## What it means for the plugin and Phase 1

- **The variable sync can go.** Phase 1 already moves the token source to 2025.10 shapes for
  Style Dictionary v5. Add a custom Style Dictionary format with one file per Figma mode (`Light.json`, `Dark.json`, `Primitives.json`), with
  `com.figma.scopes` and `com.figma.codeSyntax` set from token metadata. A person imports those
  files. This replaces the plugin's colour/primitive sync and gives #52 its Light/Dark modes.
- **Dimensions go out as px.** Figma takes `px` only. The CSS keeps `rem`, so the Figma export
  converts at 16px, as the plugin does today.
- **Aliases across collections** (semantic → Primitives) need Figma's `com.figma.aliasData`
  extension, or one collection per file with matching names. Not tested here, and the next thing to
  check when the export is built.
- **Not covered:** typography, shadow and other composite tokens, which the help page doesn't list.
  Text and effect styles stay a `use_figma` job (Phase 1).
- **Cost:** one manual import per token change, against running the plugin today. Re-importing into
  an existing mode updates matching variables in place (per Figma's docs), so component bindings
  should survive. Not yet tested.

Test files were built by a scratch script from `packages/tokens/tokens/`. The five test
collections were deleted after review.

## Follow-up (#52, same day)

Figma's own export showed the cross-collection format: the resolved value as `$value`, plus
`com.figma.aliasData` with `targetVariableName`, `targetVariableSetName` and file-specific IDs. The
Style Dictionary export writes the names only, and importing it into the 1.0 library linked all 132
aliases to `Primitives`. Two scope gaps: an empty `com.figma.scopes` list imports as `ALL_SCOPES`,
and `STROKE_COLOR` is dropped. Both are reapplied after import (see "Importing variables" in
`docs/DESIGN_PROCESS.md`).
