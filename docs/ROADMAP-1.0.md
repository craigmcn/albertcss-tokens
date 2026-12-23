# Albert CSS 1.0.0 — Roadmap

_Drafted 2026-12-04. Product owner / tech lead: Craig. Delivery team: Claude (acting as designer,
front-end engineer, QA, technical writer, release manager)._

## What 1.0.0 means

Albert CSS is at `0.18.0`, which in semver means "anything may change". 1.0.0 is a promise: the
**public API** below is stable, and any breaking change to it needs a major version bump, a
deprecation period, and a migration note.

Public API for 1.0:

| Surface                  | Example                                   | Source of truth                     |
| ------------------------ | ----------------------------------------- | ----------------------------------- |
| Token names              | `--color-semantic-button-primary-bg`      | `packages/tokens/tokens/*.json`     |
| CSS class names          | `.btn`, `.btn-primary`, `.alert-danger`   | `packages/css` (new, see Phase 4)   |
| Vanilla JS behaviour API | `data-` attributes, init functions        | `packages/behaviors` (new, if kept) |
| React component props    | `<Button variant="primary">`              | `packages/components`               |
| Figma library            | component names, variants, variable names | published Figma library             |

**Done for 1.0 means all of these are true:**

1. Every component and layout on today's [albertcss.craigmcn.com](https://albertcss.craigmcn.com/)
   demo page exists in the new system: tokens → CSS → React → Storybook docs → Figma component bound
   to Variables (or is explicitly cut, with a written reason).
2. Albert CSS's CSS is **built from** the token pipeline, not hand-maintained beside it.
3. Light and dark themes are Figma variable **modes** and CSS `light-dark()`/`prefers-color-scheme`
   output from the same tokens.
4. WCAG 2.2 AA: axe clean in every story, plus a manual keyboard/screen-reader pass per interactive
   component.
5. Tests: interaction tests for interactive components, visual regression in CI.
6. Versioned releases with a changelog, published to npm and to the CDN path existing sites use.
7. A migration guide from 0.x, tested by migrating at least two of Craig's apps.

## What has changed since the original plan (research, December 2026)

These findings reverse several earlier decisions that were made under free-plan limits.

### Figma: a Professional plan with one Full seat unlocks most of what we need

| Capability                            | Free (today)               | Professional, Full seat                                                             |
| ------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------- |
| Price                                 | $0                         | $16/mo listed (check monthly vs. annual billing at checkout)                        |
| Variable modes per collection         | 1 (so we split Light/Dark) | 10. Light/Dark become real modes of one collection                                  |
| Figma MCP server                      | 20 calls/month (unusable)  | 200 calls/day, 10/min                                                               |
| MCP **write to canvas** (`use_figma`) | No                         | Yes: frames, components, variants, variables, auto layout                           |
| Publish a team library                | No                         | Yes                                                                                 |
| Code Connect                          | No                         | Documented: 1 library, 1 framework. **Forum reports say it fails; we must test it** |
| Variables REST API                    | No                         | Unclear on the pricing page, probably Enterprise only. **Don't plan on it**         |
| Branching                             | No                         | No (Organization+). Not needed by one person                                        |

Sources: Figma's [pricing page](https://www.figma.com/pricing/),
[MCP rate limits](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/),
[write to canvas](https://developers.figma.com/docs/figma-mcp-server/write-to-canvas),
[Code Connect](https://help.figma.com/hc/en-us/articles/23920389749655),
[forum: Code Connect rejected on Professional](https://forum.figma.com/ask-the-community-7/code-connect-on-the-professional-plan-docs-say-it-s-supported-but-there-s-no-code-connect-token-scope-and-mappings-are-rejected-59258).

**Recommendation: buy Figma Professional with one Full seat.** Organization ($55/mo per Full seat, billed
annually) adds nothing a solo team needs, except Code Connect if it really fails on Professional. If
that happens, we drop Code Connect rather than pay for Organization (see Phase 0).

### The Figma MCP server gives us three ways to get HTML into Figma

| Tool                    | What it produces                                                                                                                                             | Use it for                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------- |
| `generate_figma_design` | A capture of live UI as **flat layers**. Colours, numbers and strings that match library variables are bound automatically. Doesn't count toward rate limits | Page-level and template references (the demo page, layouts). Quick visual baselines |
| `use_figma`             | Real **components, variants, variables and auto layout**, created by running Plugin API code                                                                 | Building the component library itself                                               |
| `html_to_figma`         | An HTML document converted into design layers                                                                                                                | A fallback to compare against `generate_figma_design`                               |

Other tools we'll use: `search_design_system`, `get_variable_defs`, `get_screenshot`,
`get_design_context`, `add_code_connect_map`, plus the `create_design_system_rules` prompt.
[Full tool list](https://developers.figma.com/docs/figma-mcp-server/tools-and-prompts/).

Limits to plan around:

- Writes need edit access to the file and a remote-server connection (`https://mcp.figma.com/mcp`).
- Each response is capped at 48 KB.
- Fonts must be uploaded to the Figma account. Our "system fonts show as Inter" issue becomes a
  decision we make on purpose.
- Components must be published before Code Connect mappings can be completed.
- Figma says output "may need manual review and cleanup". **Every MCP-built component gets a visual
  check against Storybook before it counts as "Figma ready".**
- The docs don't say whether `use_figma` calls count toward the 200/day limit. Assume they do and
  build in batches.

**What this replaces:** our `scripts/extract-component.mjs` and the plugin's "Import component"
panel were built to get around having no write access. Phase 2 tests `use_figma` against them on
the Alert component. If `use_figma` wins, the extractor is retired. It already has known gaps: no grid
layouts, no pseudo-states, no dark mode.

### Tokens: the DTCG spec is stable

- **DTCG 2025.10** was released as the first stable version on 2025-10-28
  ([announcement](https://w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/)).
  It formalises structured values (for example dimensions as `{ "value": 16, "unit": "px" }`, and
  colours with a colour space) and adds a **Resolver module** for themes and modes.
- **Style Dictionary v5** uses 2025.10 as its base format. We're on `^4.4.0`, so this is an upgrade to
  do early (Phase 1). Generated names may change, which is fine before 1.0 and not after.
- **Figma's native variable import/export** follows DTCG, but reports say it leaves out descriptions
  and composite tokens (typography, shadow). That's not enough to replace our sync plugin, but it's
  worth one test in Phase 0. If it handles our colour and dimension files, the custom plugin gets much
  smaller.

### Storybook: built for AI agents

We're on Storybook 10.6. `@storybook/addon-mcp` and the **components manifest** (React only) give
agents, and so other developers' agents, a structured, queryable description of our components:
props, descriptions, examples ([docs](https://storybook.js.org/docs/ai/mcp/overview)). For an
"org-wide design system" portfolio piece this matters: the system is usable by people in Figma and
Storybook, and by their AI tools through Figma MCP and Storybook MCP.

## Product owner decisions (2026-12-04)

1. **Figma: done.** Professional plan, one Full seat.
2. **Repo shape: this repo becomes Albert CSS.** Add `packages/css`, a framework-agnostic CSS build
   generated from tokens. Publish it as `albertcss@1.0.0` on npm. 0.x was only ever released through
   the CDN, so its version history lives in git tags and `versions.json`, not on npm. **npm names
   claimed (2026-12-04):** `albertcss@0.0.1` is a placeholder pointing to the CDN site (deprecate it
   at 1.0, never unpublish it), and the free `@albertcss` org reserves the scope. Archive the old `albertcss` repo with a pointer here, and rename this
   repo to `albertcss` at release.
3. **CDN: pin to major, minor or exact version, and patches never break.** This builds on what
   albertcss's release workflow already does on `albertcss.craigmcn.com` (gh-pages): an immutable
   `/vX.Y.Z/` path for each release, SRI hashes, and a `versions.json` index. 1.0 adds two moving
   aliases:

   | URL                          | Moves when                | SRI | Use it for                          |
   | ---------------------------- | ------------------------- | --- | ----------------------------------- |
   | `/v1/css/albert.min.css`     | any 1.x release           | No  | Apps that want features and fixes   |
   | `/v1.2/css/albert.min.css`   | 1.2.x patch releases only | No  | Apps that want fixes only (default) |
   | `/v1.2.3/css/albert.min.css` | never                     | Yes | Apps that need byte-for-byte stable |
   - SRI can only go on exact-version URLs, because the files behind an alias change.
   - The root URL (`/css/albert.min.css`) and the legacy `www.craigmcn.com/albertcss/` stay
     **frozen at the last 0.x release.** Otherwise 1.0 would reach every app that uses them, all at once.
   - **How patch and minor releases are kept non-breaking** (Phase 5 and Phase 6). The release is
     blocked if any of these fail:
     - **Public API diff.** CI extracts token names, class names, `data-` attributes and React props,
       and diffs them against the last release. Removing or renaming anything needs a major
       changeset. Additions need at least a minor one.
     - **Visual regression.** Every story is screenshotted. Any pixel change in a patch release fails
       unless it's the bug being fixed.
     - **Changesets bump type** must match what the two checks above found.

4. **JS: native HTML first.** Use `<dialog>`, `<details name="…">`, the Popover API, and CSS anchor
   positioning if it's Baseline by then. Keep a small `packages/behaviors` for the rest (tabs'
   arrow-key roving focus, dark-mode toggle).
5. **Go public once Alert, Button and Card are cleaned up.** Scan history for secrets first. This
   also unlocks branch rulesets.
6. **Fonts: Inter in Figma for now.** CSS keeps the system font stack, and Figma shows Inter. The
   difference is accepted and noted on each component's Figma page. May change later.
7. **Utilities: keep only those that map 1:1 to tokens** (spacing, colour, text, display/flex/grid
   basics). Cut the rest.

## Phases

Each phase ends with a PO review and a demo. Status for each component stays on the
[project board](https://github.com/users/craigmcn/projects/19) using the existing taxonomy
(`Proposed → Tokens ready → Building → Figma ready → Documented`, code first; see "Status
taxonomy" in `docs/DESIGN_PROCESS.md`).

### Delivery order (PO decision, 2026-12-04)

1. **Alert, through the new process.** Alert becomes the pilot: Phase 0's spikes are run on it, and
   it gets the Phase 1 foundations it depends on (Style Dictionary v5 value shapes, Light/Dark modes,
   the `use_figma` component build). The lessons from it go into the `build-component` skill
   (Phase 2).
2. **Rework Button and Card** with that skill. They were built under free-plan limits (split colour
   collections, components imported by the extractor), so they don't meet the 1.0 definition of done
   yet.
3. **Move on to the other atoms and molecules** in the Phase 3 batch order.

### Naming: Atomic Design as the model, plain names in navigation

Atomic Design stays the mental model and is recorded on every component (board field, contract doc).
But the chemistry labels are widely questioned as navigation, Brad Frost included: they're ambiguous
at the edges, and people looking for a component don't think in "molecule vs. organism"
([Brad Frost, "Extending Atomic Design"](https://bradfrost.com/?p=12875);
[Nathan Curtis on classification](https://eightshapes.com/articles/on-classification-in-design-systems/)).
Large public systems (Material, Carbon, Polaris) group their documentation as Foundations /
Components / Patterns instead. We follow that in the **Storybook sidebar and Figma page names**:

| Atomic level | Storybook / Figma group | Example                  |
| ------------ | ----------------------- | ------------------------ |
| Tokens       | Foundations             | `Foundations/Color`      |
| Atoms        | Components              | `Components/Button`      |
| Molecules    | Components              | `Components/Alert`       |
| Organisms    | Patterns                | `Patterns/Navigation`    |
| Templates    | Layouts                 | `Layouts/Sidebar layout` |
| Pages        | Examples                | `Examples/Kitchen sink`  |

Components stay a flat, alphabetical list. Whether something is an atom or a molecule is metadata,
not where it lives. Existing story titles (`Atoms/Button`, `Molecules/Alert`, `Molecules/Card`) get
renamed during the Alert pilot and the Button/Card rework. They aren't renamed in a separate PR.

### Phase 0: Spikes and setup (about 1 week)

Goal: replace assumptions with tested facts before committing to an approach.

- Set up the Figma Professional seat. Connect the remote Figma MCP server to Claude Code. Install
  Figma's official plugin and skills.
- **Spike A: `use_figma` builds Alert.** Build the Alert component set (5 variants, bound to existing
  Variables) with `use_figma` only, then compare it to Storybook with `get_screenshot`. Record calls
  used, cleanup needed, and binding accuracy. This also closes the last box on #41.
- **Spike B: `generate_figma_design`.** Capture the Storybook Alert story and the albertcss demo page.
  Check how many variables bind automatically.
- **Spike C: Code Connect on Professional.** Publish the library and map Button with the CLI. If it's
  rejected, record the error, raise it with Figma support, and move on without Code Connect.
- **Spike D: native DTCG import.** Import `color.json` with Figma's native variable import and compare
  the result to our plugin's.
- Output: an ADR in `docs/DESIGN_PROCESS.md` that sets the Figma build path, plus the PO decisions above.

### Phase 1: Foundations (about 2 weeks)

- Upgrade to Style Dictionary v5 and DTCG 2025.10 value shapes, and add a token lint step that
  validates JSON against the spec schema in CI.
- Finish the **semantic tier from `_root.scss`** (body/text/border/link/focus light-dark pairs). Today
  semantic tokens are only added when a component needs them. 1.0 needs the whole set.
- Collapse `Color` and `Color Dark` into **one `Color` collection with Light and Dark modes**. Update
  the plugin, or use native import if Spike D worked. Write down the collection architecture
  (Primitives → Semantic → Component).
- Typography and elevation as Figma **text styles and effect styles** bound to variables. The plugin
  can't do these today.
- CSS output: `light-dark()`-based theming plus a `[data-theme]` override, generated by Style
  Dictionary.
- Figma "Foundations" pages: colour, type scale, spacing, radius, elevation, motion. Built with
  `use_figma` from token JSON, so the documentation pages can't drift either.

### Phase 2: The design-to-code workflow (about 1 week, overlaps Phase 1)

- Write a project skill, `.claude/skills/build-component`, that runs the whole pipeline for one
  component: tokens → CSS → React → stories/MDX → `use_figma` component set → screenshot check →
  Code Connect → contract doc → board status. It encodes the lessons from Button, Card and Alert so
  every later component goes through the same steps.
- Run `create_design_system_rules` and commit the output, so design-to-code generation respects our
  tokens.
- Add `@storybook/addon-mcp` with the components manifest, and `@storybook/addon-designs` to embed each
  component's Figma frame in its Storybook page.
- Retire the extractor and import panel if Spike A won. Otherwise keep them for anything `use_figma`
  can't do.

### Phase 3: Component port (about 6 to 8 weeks, done in batches)

Atomic Design inventory from the albertcss demo page. ✅ means it already exists in code (Button and
Card have been reworked: #60, #61). Atoms and Molecules both appear under "Components" in navigation.

| Level     | Components                                                                                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Atoms     | Button ✅, Badge ✅, Link ✅, Icon wrapper ✅, Image ✅, Heading/Text ✅, Label ✅, Input ✅, Textarea ✅, Select ✅, Checkbox ✅, Radio ✅, Switch (new, #111) |
| Molecules | Alert ✅, Card ✅, Button group, Form field (label, control, help text, error), Tooltip, Popover, Dropdown, Tab list, Accordion item, List variants             |
| Organisms | Navigation/header, Toolbar, Menu toggle, Modal, Table, Tabs, Accordion, Form layouts                                                                            |
| Templates | Container, Main, Sections, Sidebar layout, Header layout                                                                                                        |
| Pages     | The albertcss demo page, rebuilt from the components as a "kitchen sink" Storybook page and Figma page                                                          |

Batches, ordered so dependencies come first:

1. Atoms: form controls, badge, text
2. Static molecules: button group, form field, lists; and Switch (#111), built on Checkbox
3. Overlay molecules: tooltip, popover, dropdown (native Popover API, decision 4)
4. Organisms: modal, tabs, accordion, table, navigation
5. Templates and the kitchen-sink page

Each component's definition of done is the existing component contract: every variant and state in
Storybook, axe clean, interaction test if it's interactive, a Figma component set with all values
bound, Code Connect mapped (if available), and an MDX doc page.

### Phase 4: The CSS package and parity (about 2 weeks, overlaps late Phase 3)

- Create `packages/css`, a single framework-agnostic stylesheet built from component CSS, layouts and
  the surviving utilities, all on tokens. React components import the same CSS, so there's one source.
- Create `packages/behaviors` for whatever JS is left after decision 4.
- **Parity harness:** render albertcss's own demo `index.html` against the new CSS and compare it to
  the current site with Playwright screenshots. Every difference is either fixed or recorded as an
  intentional 1.0 change in the migration guide.

### Phase 5: Quality gates (about 2 weeks, partly in parallel)

- #19: Storybook interaction tests (`@storybook/test`) run in CI through the Vitest addon.
- Visual regression: Playwright screenshots of every story in CI, the order already decided in
  `DESIGN_PROCESS.md`.
- A11y: axe in CI as a failing check, not just the addon panel, plus a manual keyboard and VoiceOver
  pass for each organism.
- A public docs site on Netlify, with Storybook beside it (#75, `docs/planning/docs-site-design.md`).

### Phase 6: Release (about 2 weeks)

- #20 versioning: **Changesets** for per-package versions and changelogs. Tokens, CSS and components
  version independently, which was the reason for choosing workspaces.
- Pre-releases: `1.0.0-beta.n`, then migrate 2 apps (suggested: colours and unixtime, which are well
  tested), then `1.0.0-rc`, then `1.0.0`.
- Publish to npm and to the versioned CDN path. Tag the Figma library version to match.
- Migration guide (0.18 → 1.0), archive or rename repos per decision 2, update `active_projects.md`.
- Portfolio case study: a write-up of the token → Figma → Storybook → release lifecycle, linking to
  the public repo, Storybook and the Figma community file.

## Carried over from storybook-lab (retired 2026-12-04)

`storybook-lab` was a Storybook feature testbed. It was deleted once this repo covered its purpose.
What it had that this plan didn't:

| Item                                                                                | Where it went                             |
| ----------------------------------------------------------------------------------- | ----------------------------------------- |
| Theme toolbar global + `data-theme` decorator, mirrored onto `body`                 | #83 (new, pairs with #54)                 |
| `@storybook/addon-vitest` running every story as a test (`test.projects` split)     | #19 comment                               |
| `a11y.test: "error"` to fail CI on axe violations; `eslint-plugin-jsx-a11y`         | #73 comment                               |
| Hand-written Introduction MDX page and contributor onboarding doc                   | #75 comment                               |
| Generic `Table<T>` story typing, mobile-viewport stories, Modal focus/Escape `play` | #66 comment                               |
| Toast with a `role="status"` live region and enter animation                        | Post-1.0 candidate (not on the demo page) |

## Rough timeline and cost

About 14 to 18 weeks of part-time work if PO reviews happen within a few days. The component port is
most of it. Figma Professional at $16/mo for 4 to 5 months comes to about $65 to $80. MCP write to
canvas may move to usage-based pricing after its beta; we'll check monthly.

## Risks

| Risk                                       | Mitigation                                                                                    |
| ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `use_figma` output needs a lot of cleanup  | Spike A measures it. The extractor stays as a fallback until it's beaten                      |
| 200 calls/day MCP limit                    | Build in batches. `generate_figma_design` is exempt from the limit                            |
| Code Connect blocked on Professional       | Treat it as optional for 1.0. The Inspect panel's variable names already give a handoff route |
| Write to canvas becomes paid (usage-based) | Most components will be built by then. Watch Figma's announcements                            |
| 1.0 breaks the apps that use the CDN       | Root URL frozen at 0.x, pinned 1.x paths, staged migration (decision 3)                       |
| Scope creep from "best practice" tooling   | Anything not in "Done for 1.0" goes to a post-1.0 milestone on the board                      |
