# Spike C: Code Connect on the Professional plan

Run 2026-12-04 for #47. Sandbox file:
[Albert CSS Design System (Copy)](https://www.figma.com/design/yceNUSPpSwrjOupaECmMyS/Albert-CSS-Design-System--Copy-?node-id=2003-62).
Compare with [Spike A](spike-a-use-figma-alert.md) and [Spike B](spike-b-generate-figma-design.md).
Feeds the Phase 0 ADR.

**Result: rejected.** Figma refuses Code Connect mappings on the Professional plan. 1.0 goes ahead
without Code Connect.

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

## Why the CLI route wasn't run separately

The issue asked for the Code Connect CLI (`@figma/code-connect`, currently 2.1.1). The CLI publishes
through the same Figma server, and it needs a personal access token with Code Connect write scope.
No token is set up here, so I didn't make one just to hit the same plan check. Figma's own
Code Connect skill also lists "Organization or Enterprise plan required" as a prerequisite.
Figma's help page says Professional allows 1 library and 1 framework, but in practice the check is
on the plan, not on how many libraries or frameworks you use. This matches the forum report linked
in `docs/ROADMAP-1.0.md`, which also found no Code Connect token scope on Professional.

Publishing the library wouldn't change this. The error is about the plan, not about whether the
component is published.

## What 1.0 does instead (proposed for the ADR)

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

- Raise the gap between the docs and the plan check with Figma support, quoting the debug UUID above.
- Look at Code Connect again only if the plan moves to Organization, and then use parserless
  `.figma.ts` templates (the format the current Figma skill writes).
