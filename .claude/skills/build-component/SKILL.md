---
name: build-component
description: Use when building a new AlbertCSS component or reworking an existing one (Button, Card, any atom or molecule from the 1.0 roadmap), when a component needs its Figma component set, Code Connect or contract doc, or when someone asks to take a component "through the process" or bring it to the 1.0 definition of done.
---

# Build a component

Takes one component from contract to "Documented" on the board, the way Alert went through the 1.0
pilot (#41). The steps run in this order because each one checks the one before it: the stories
are the reference the Figma build is measured against, and the Figma node is what Code Connect and
the MDX page link to.

**Definition of done** (`docs/ROADMAP-1.0.md`, Phase 3): every variant and state in Storybook, axe
clean, an interaction test if it's interactive, a Figma component set with every value bound by
name, Code Connect mapped, an MDX doc page, and the board at `Documented`.

Work on a branch named `feat/<component>-v1`. Everything below goes into one PR.

## Reworking an existing component

Button and Card were built as prototypes under the free-plan pipeline. For a rework, the steps are
the same, but steps 1–4 check and update what exists rather than writing it fresh:

- **Contract, tokens, CSS, React, stories:** read each against the definition of done and the
  current rules (semantic tokens only, 2025.10 values, `Components/<Name>` title, every variant
  and state in a story). Keep what passes; change only what doesn't, and list each change in the
  PR. Don't rewrite working code just to match Alert's style.
- **Figma:** build a new component set in the AlbertCSS Library with steps 6–7. The old frames
  in the sandbox file came from the extractor and bind by value, so use them only as a visual
  reference; never copy their bindings.
- **Changelog:** a rework usually changes something visible (story title, a fixed value). Record
  it; "no user-facing change" needs checking, not assuming.

A rework tests the Figma, Code Connect and docs steps. It doesn't show whether steps 1–4 work for
a component built from nothing; the first new component (Phase 3, batch 1) does that. Button's
rework still found a bug, missing tests and a Storybook canvas problem in steps 1–4, so check them.

Check dark mode with axe (`@storybook/addon-a11y` or a Playwright sweep), not just by eye: a
transparent component is only as readable as the canvas behind it. Check both the OS setting and
the toolbar's Theme (`&globals=theme:dark` in a story URL), which sets `data-theme`.

## Steps

| #   | Step                     | Done when                                                                                                                                          | Board stage    |
| --- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| 1   | Contract                 | `docs/components/<name>.md` filled in from the template and **agreed by the person**                                                               | `Proposed`     |
| 2   | Tokens                   | Semantic tokens exist for every value; `yarn build` passes                                                                                         | `Tokens ready` |
| 3   | CSS and React            | `<Name>.css` uses only `var(--…)` from tokens (or a documented literal); `.tsx` is thin                                                            | `Building`     |
| 4   | Stories and MDX          | A story per variant, size and state, title `Components/<Name>`; a11y panel clean; `play` test if interactive                                       | `Building`     |
| 5   | Variables in Figma       | Only if step 2 changed tokens: new variables created first (`figma-new-variables.js`), then **the person** imports `dist/figma/`; scopes reapplied |                |
| 6   | Figma component set      | Built with `use_figma`, rewired, N/N bindings checked by name                                                                                      |                |
| 7   | Visual check             | Review frame matches Storybook in Light and Dark; **the person** signs off on the design                                                           | `Figma ready`  |
| 8   | Code Connect             | `<Name>.figma.ts` written, `yarn typecheck` passes; **the person** runs `connect parse` and `connect publish`                                      |                |
| 9   | Docs, changelog, history | Contract and MDX link the Figma node; `CHANGELOG.md` `[Unreleased]`; `docs/HISTORY.md`                                                             |                |
| 10  | PR and merge             | CI green, PR merged by the person                                                                                                                  | `Documented`   |

Steps marked **the person** are hand-offs: stop, say exactly what to do, and wait. Don't work
around them. Variable import is UI-only. Code Connect publishing needs a personal access token,
which the person enters themselves (`read -s FIGMA_ACCESS_TOKEN && export FIGMA_ACCESS_TOKEN`):
never ask for it or print it. After the merge, `publish-code-connect.yml` publishes again from
`main`; nothing to hand over for that.

### 1. Contract

Copy `docs/COMPONENT_CONTRACT_TEMPLATE.md`. Port from albertcss's SCSS for values and behaviour
(read it; don't edit the `albertcss` repo) and say what's out of scope. For a rework, update the
existing contract instead. `docs/components/alert.md` is the model.

### 2. Tokens

Follow "Changing a token" in `docs/DESIGN_PROCESS.md`. Components bind to `color.semantic.<name>.*`,
never to a palette colour. Reuse a shared semantic token when the value and the meaning are the
same (Alert reused `semantic.focusRing.*`), and don't make a token for a derived value.
Add a new component's group to `COMPONENT_GROUPS` in `packages/tokens/scripts/token-tier.js`. A new
shared token needs a `$description` instead, and shows on the docs site.

### 3–4. Code and stories

Match the existing components' shape: `packages/components/src/components/Alert.*`. Colours are
`var(--color-semantic-…)`, which already holds both themes: never write `light-dark()` in a
component. Story titles use
the plain group names (`Components/`, `Patterns/`), never the Atomic level. Before step 6, run
`yarn storybook` and measure the main stories, so the Figma build has numbers to hit:

```sh
node .claude/skills/build-component/measure-story.mjs components-alert--small .alert
node .claude/skills/build-component/measure-story.mjs components-alert--small .alert 6007 --dark
```

Then `yarn test:visual:update` (Docker running) to write the new stories' baselines, and commit
the PNGs in `visual/__screenshots__/`. Rerun the update whenever a story's look changes on
purpose; CI fails on any changed pixel.

### 5. Variables

The import updates existing variables but fails on new ones, so first run the `use_figma` script
`node packages/tokens/scripts/figma-new-variables.js` prints. Then the person imports, Primitives
first and Light before Dark, and should see 0 errors. Then run the `use_figma` script
`node packages/tokens/scripts/figma-scopes.js` prints to reapply the scopes the import drops; it
should return `changed` with the dropped ones, and nothing `missing` or `extra`. Rerun
`figma-styles.js` if text styles changed.

### 6–7. Figma

Read [figma-build.md](figma-build.md) before the first `use_figma` call. It has the working Alert
scripts for each part:

1. Read the page and the variable names first, all of them, not just the colours.
2. Build one variant completely, combine it into a set, and clone it for the rest.
3. Rewire every variant's property references and set hug height again: `clone()` drops both.
4. Audit every binding against the variable name you expected.
5. Build a review frame with a Light column and a Dark column, `get_screenshot` it, and compare it
   with the `measure-story.mjs` numbers from steps 3–4.

Library file: [AlbertCSS Library](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library),
one page per component, named like the story group. Pages are in A–Z order, as Storybook's sidebar
is (`storySorts` in `.storybook/main.ts`): insert a new page at its place. Call `create_session` first.

Apply the library's text styles (`Body/*`) and effect styles (`Elevation/*`) to a layer when the
CSS uses exactly those values; when it doesn't (Alert's 160% line height), set the values on the
layer and bind the font size to its variable instead.

Values that stay literal in Figma, because they are in the CSS: em-based sizes, opacities, and
anything Figma can't bind (font family: Figma uses Inter for `system-ui`, so text runs a little
small). Write each one into the component set's description.

### 8. Code Connect

Load the `figma:figma-code-connect` skill. Write a parserless `<Name>.figma.ts` next to the `.tsx`
(`Alert.figma.ts` is the model), mapping every Figma property to a real prop and leaving out
defaults, as the stories do. Escape every `getString` value: in a JSX child replace `&` first,
then `<`, `>`, `{` and `}` (`Link.figma.ts`); in a string attribute `&` then `"`
(`Radio.figma.ts`). Run `yarn typecheck` from the root: it checks the templates against Code
Connect's API (`tsconfig.figma.json`), which `connect parse` doesn't. It can't check Figma property
names or enum keys, so check those against the component set. Then hand over these commands, run
from `packages/components`:

```sh
npx @figma/code-connect connect parse
npx @figma/code-connect connect publish
```

The Figma MCP server can't create mappings on Professional, so don't call `add_code_connect_map`.

### 9. Docs

- The contract's Figma section: the node link, the properties, and which values bind to what.
- The MDX page links the Figma component set.
- `CHANGELOG.md` `[Unreleased]`: what changed for someone using the component (story renames,
  visual fixes, new props).
- `docs/HISTORY.md`: a dated entry, with anything the next component should do differently. Add
  Figma API surprises to [figma-build.md](figma-build.md) too.

### Board

Project 19. Find the component's issue item, then set its stage as each step finishes. Set the
Atomic level once.

The stages follow the code-first order in `DESIGN_PROCESS.md` ("Governance"), so `Figma ready`
comes after `Building`. `In Storybook` isn't used. If the project moves to Figma-first design (a designer
joins), this skill's step order needs reviewing with it.

```sh
ISSUE=<issue number>   # the component's own issue, e.g. 60 for Button
ITEM=$(gh project item-list 19 --owner craigmcn --limit 200 --format json \
  -q ".items[] | select(.content.number==$ISSUE) | .id")
gh project item-edit --project-id PVT_kwHOAH_6ps4Bieam --id "$ITEM" \
  --field-id PVTSSF_lAHOAH_6ps4BieamzhhWXQ0 --single-select-option-id <stage>
```

| Component Stage | Option ID  | Atomic level | Option ID  |
| --------------- | ---------- | ------------ | ---------- |
| Proposed        | `202378c3` | Atom         | `3909c5cd` |
| Tokens ready    | `d07e13b2` | Molecule     | `9e0b2c29` |
| Figma ready     | `02741886` | Organism     | `be30f851` |
| Building        | `aeb0c411` | Token        | `acb1f0af` |
| In Storybook    | `8ebb577e` | Template     | `d9a262ad` |
| Documented      | `a05c23d3` | Page         | `1c9e581a` |

Atomic level field ID: `PVTSSF_lAHOAH_6ps4BieamzhsrjTQ`.

## Common mistakes

| Mistake                                                               | What to do instead                                                   |
| --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Counting a property as done because it's bound                        | Check it's bound to the variable you meant, by name                  |
| Checking only the first variant after cloning                         | Check references and heights on every variant                        |
| Looking a slot up by `type === "SLOT"`                                | Look it up by name                                                   |
| Binding an em-based CSS value to a spacing token that's equal at 16px | Keep it a literal and say so in the description                      |
| Leaving out CSS opacities                                             | Copy every literal from the CSS, opacity included                    |
| Checking only Light                                                   | Review frame with both modes, measure Storybook with `--dark` too    |
| Calling `resize()` after setting hug sizing                           | `resize()` first: it resets both sizing modes to `FIXED`             |
| Comparing screenshots by eye only                                     | Compare heights and widths with `measure-story.mjs`                  |
| Story title `Atoms/…` or `Molecules/…`                                | `Components/<Name>`; the Atomic level goes on the board and contract |
