# Spike C: Code Connect on the Professional plan

Run 2026-12-04 for #47. Sandbox file:
[Albert CSS Design System (Copy)](https://www.figma.com/design/yceNUSPpSwrjOupaECmMyS/Albert-CSS-Design-System--Copy-?node-id=2003-62).
Compare with [Spike A](spike-a-use-figma-alert.md) and [Spike B](spike-b-generate-figma-design.md).
Feeds the Phase 0 ADR.

**Result so far: the MCP route is rejected, and the UI and CLI routes are still to test.** Figma
answered on the forum (2026-12-04): "On the Professional plan, creating Code Connect connections
with MCP is not supported at this time. You can create connections through the Code Connect UI or
the CLI for Professional teams. Figma MCP can then use those active connections, but it currently
doesn't support creating them." So the rejection below applies to `add_code_connect_map` only.

## What was tried

The mapping target was the Alert component set from Spike A (`2003:62`). Button has no component
in the sandbox, only frames made by the extractor, so it couldn't be mapped. Alert has the same
plan check and is the pilot component anyway.

| Step | Tool                                        | Result                                                                   |
| ---: | ------------------------------------------- | ------------------------------------------------------------------------ |
|    1 | `create_session`                            | OK                                                                       |
|    2 | `get_code_connect_suggestions`              | "None of the unmapped components … can be connected to code"             |
|    3 | `get_libraries`                             | The file uses the team library and community kits; Alert isn't published |
|    4 | `add_code_connect_map` (React, `Alert.tsx`) | **Rejected** (error below)                                               |

Error from step 4:

> Code connections can only be made in libraries that are in Organization or Enterprise plans.
> Figma Debug UUID: `97554c9c-24e6-4978-a872-7fa11225299c`

4 tool calls, no changes to the Figma file.

## Next: the CLI and UI routes

Both need the Alert component published to a team library first. The template is ready:
`packages/components/src/components/Alert.figma.ts` (parserless, maps all six Figma properties)
with `packages/components/figma.config.json`. The CLI needs a personal access token with the
Code Connect write scope; the forum thread said that scope was missing on Professional, so check
for it when creating the token.

## Fallback if the CLI and UI also fail (proposed for the ADR)

The roadmap already decided to drop Code Connect rather than pay for Organization.

- **The Figma component description links to the code.** Each component's description names the
  React component, its source path and its Storybook story. That's free and needs no Dev Mode
  feature.
- **Storybook stays the reference for code.** It already shows each prop with live controls.
- **Matching names and properties.** The Figma properties (`Variant`, `Size`, `Message`,
  `Dismissible`) map one to one onto the React props (`variant`, `size`, `children`, `onClose`),
  so a developer can read them across without a mapping file. The build-component skill (#56)
  should keep that rule.

## Follow-up

- No support ticket needed: Figma's forum answer explains the rejection.
- Agents can still read connections through MCP once they exist, so a CLI-published mapping
  serves both Dev Mode and agent workflows.
