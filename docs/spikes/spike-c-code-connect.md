# Spike C: Code Connect on the Professional plan

Run 2026-12-04 for #47. Sandbox file:
[Albert CSS Design System (Copy)](https://www.figma.com/design/yceNUSPpSwrjOupaECmMyS/Albert-CSS-Design-System--Copy-?node-id=2003-62).
Compare with [Spike A](spike-a-use-figma-alert.md) and [Spike B](spike-b-generate-figma-design.md).
Feeds the Phase 0 ADR.

**Result: works on Professional through the CLI. Only the MCP server can't create mappings.**
The CLI published a template for the Alert component set, and Dev Mode and the MCP server both read
it back with correct snippets for every variant. Figma's forum answer (2026-12-04) explains the
first attempt's rejection: "On the Professional plan, creating Code Connect connections with MCP is
not supported at this time. You can create connections through the Code Connect UI or the CLI for
Professional teams. Figma MCP can then use those active connections, but it currently doesn't
support creating them."

## First attempt: MCP (rejected)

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

## Second attempt: CLI (works)

1. Wrote a parserless template, `packages/components/src/components/Alert.figma.ts`, mapping all six
   Figma properties, plus `packages/components/figma.config.json`. `tsconfig.app.json` excludes
   `*.figma.ts`, since the `figma` module only exists in Figma's template runtime.
2. `npx @figma/code-connect connect parse` (CLI 2.1.1): valid, `isParserless: true`.
3. Published the sandbox file as a library, and created a personal access token.
4. `npx @figma/code-connect connect publish`: uploaded. The CLI also reported:

   > Code Connect active selection set. Library: Albert CSS Design System (Copy). Framework: React.
   > If this wasn't intentional, a plan admin can change the active library and framework in
   > Figma's Code Connect settings.

5. `get_code_connect_map` (MCP, read-only) returned a mapping for all 10 variants. Snippets were
   right, for example `<Alert variant="info" size="sm">`, and defaults were left out. For a wrapping
   dismissible instance it gave `<Alert variant="success" onClose={() => {}}>` with the instance's
   own message. `get_code_connect_suggestions` now reports everything connected.

So the documented Professional limit is real but different from what the forum thread feared: **one
active library and one framework per plan**, set by the first publish and changeable by a plan
admin. The sandbox copy is the active library now. Switch it to the 1.0 library file once that
exists, and stay with React as the one framework.

## What it means for 1.0 (proposed for the ADR)

- **Keep Code Connect.** The roadmap's fallback (drop it rather than pay for Organization) isn't
  needed.
- **Agents write the template, a person publishes it.** The build-component skill (#56) writes
  `Component.figma.ts` and runs `connect parse`. The publish runs with the token in a person's
  shell, or in CI with a repository secret, never through MCP.
- **The Button-and-Card rework and later components** each add a template next to their
  `.tsx` file. One `connect publish` uploads them all.
- **Switch the active library** to the 1.0 library file when it's created (Figma's Code Connect
  settings). The template `url=` comments then point at the new file's node IDs.
- Keep Figma property names matched to React props anyway (`Variant` → `variant`, `Message` →
  `children`, `Dismissible` → `onClose`). It keeps the templates simple.

## Follow-up

- No support ticket needed.
- Revoke the spike's personal access token, or use a short-lived one for each publish until a CI
  secret is set up.
