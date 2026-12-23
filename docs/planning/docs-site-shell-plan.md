# Docs site shell and hosting: plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkboxes for tracking.

**Goal:** Put a small, checked Starlight site online at `albertcss-docs.craigmcn.com`, with Storybook at
`/storybook/`.

**Spec:** [docs-site-design.md](docs-site-design.md), delivery item 1 of 4.

**Architecture:** A new workspace, `packages/docs`, builds the site. A root `build:site` script builds
tokens, Storybook and docs, then copies Storybook into the docs output, so one folder is deployed and
checked.

## Global constraints

- Astro `7.5.3` and Starlight `0.43.4`, both pinned exactly. Node comes from `.node-version`.
- Dev server on port 3230. Preview for tests on port 3231.
- `vite.build.target` is `["chrome123", "edge123", "firefox120", "safari17.5"]`, as in
  `packages/components/vite.config.ts`.
- Comments are 2 or 3 lines at most and say why. Prose is plain, with British/Canadian spelling.
- Pages are for someone building with the system: no issue numbers or porting notes.
- Don't edit the `albertcss` repo.
- `yarn build-storybook`, `yarn lint`, `yarn typecheck` and `yarn format:check` keep passing.

## Review focus

1. A theme set below `<html>` works in dev but not in the built site.
2. A page links to a Storybook page whose id has changed, and it silently opens the wrong story.
3. The Get started steps don't work for someone starting from an empty project.
4. Someone with JavaScript off, or an OS theme that differs from their site choice, gets a mix of light
   and dark.
5. The Netlify build passes while a page is missing, because only the CI build was checked.

## Tasks

### Task 1: Licence

**Files:** create `LICENSE`; modify the root and both package `package.json` files, and `README.md`.

- [ ] Add the MIT text from stimulus-snippets, with "Copyright (c) 2026 Craig McNaughton".
- [ ] Add `"license": "MIT"` to all three `package.json` files, and a "Licence" line to the README.
- [ ] Commit: `docs: add the MIT licence`

### Task 2: Site shell with Storybook inside

**Files:** create `packages/docs/{package.json,astro.config.mjs,tsconfig.json}`,
`packages/docs/src/{content.config.ts,styles/theme.css}`, `packages/docs/src/content/docs/index.mdx`
and `scripts/copy-storybook.mjs`; modify root `package.json`, `tsconfig.json`, `eslint.config.js`,
`.gitignore`.

**Produces:** `yarn docs` (tokens, then the dev server) and `yarn build:site` (output in
`packages/docs/dist`, Storybook in `dist/storybook`).

- [ ] Add the workspace, private, named `@albertcss/docs`, depending on `@albertcss/tokens` and
      `@albertcss/components`.
- [ ] Configure Starlight: title "Albert CSS", `site` set to the public address, GitHub link, edit links
      to `main`, and a sidebar with "Get started" and an external "Storybook" link.
- [ ] `theme.css` imports `tokens.css`, sets Starlight's accent, text, background and border colours
      from semantic tokens, and uses the token heading font. Load Outfit from
      `@fontsource-variable/outfit`, as Storybook does.
- [ ] `copy-storybook.mjs` fails with a clear message if `storybook-static/index.html` is missing.
- [ ] Run `yarn build:site`. Expected: `dist/index.html`, `dist/404.html` and
      `dist/storybook/index.html` all exist.
- [ ] Open it in Chrome: Storybook loads at `/storybook/`, search finds the home page, and the theme
      switch changes the token colours.
- [ ] Commit: `feat: add the docs site shell`

### Task 3: Style clash test (throwaway)

Answers the design's biggest risk before anything depends on it. Nothing from this task is committed
except the result.

- [ ] On a temporary page, render Button, Link, Alert, Card and Form field from
      `@albertcss/components` inside a `not-content` wrapper.
- [ ] For each, compare computed styles with its Storybook story in light and dark: font, line height,
      margin, padding, border, colours. Take screenshots of both.
- [ ] Check the other direction: Starlight's header, sidebar and headings look the same with and without
      the component CSS on the page.
- [ ] Delete the page. Record in the design doc whether examples can share the page, or need Storybook
      iframes, and any wrapper rules required.
- [ ] Commit: `docs: record the style clash test`

### Task 4: Get started pages

**Files:** create `index.mdx` content and `get-started/{using-react,using-html,theming}.mdx` in
`packages/docs/src/content/docs/`; modify `packages/components/src/foundations/Theming.mdx`.

- [ ] **Home:** what Albert CSS is, who it's for, and its status in the first screen: pre-1.0, not on npm,
      may change. Links to Get started, Storybook, Figma and GitHub.
- [ ] **Using React** and **Using HTML:** clone, `yarn install`, `yarn build`, then copy `tokens.css` and a
      component's files into a project. Browser support, and the `build.target` setting Vite users need.
- [ ] **Theming:** following the OS, forcing a theme, and forcing one part of a page. Show the last with a
      live light panel and dark panel side by side, marked `data-theme-demo="light"` and `"dark"`.
- [ ] Follow both guides literally in empty projects outside the repo. Expected: a styled Button in light
      and dark. Fix the guide, not the project, if a step fails.
- [ ] Cut Storybook's Theming page to a short pointer to the new page, keeping its title and id.
- [ ] Commit: `docs: write the get started pages`

### Task 5: Link check

**Files:** create `packages/docs/scripts/check-site.mjs` and `check-site.test.mjs`.

**Produces:** `checkSite(dist: string): string[]`, a list of problems; the CLI exits 1 if there are any.
Tests use Node's built-in runner, since the repo has no unit test setup yet (#19).

- [ ] Write failing tests against small fixture sites, one per case:
      a complete site returns `[]`; `/nope/` gives `index.html: "/nope/" doesn't exist`; `#gone` gives
      `index.html: "#gone" has no matching heading`; `/storybook/?path=/docs/gone--docs` gives
      `index.html: "/storybook/?path=/docs/gone--docs" isn't in Storybook`; a missing `404.html` or
      `storybook/index.json` is reported; links in comments, scripts and code samples are ignored.
- [ ] Run `node --test packages/docs/scripts`. Expected: every test fails.
- [ ] Implement, porting tag and link parsing from `check-docs-build.mjs` in stimulus-snippets. Skip HTML
      files under `storybook/`, and check Storybook ids against `storybook/index.json`.
- [ ] Run the tests, then the check on the real build. Expected: all pass, no problems.
- [ ] Commit: `feat: check links on the built docs site`

### Task 6: Browser checks

**Files:** create `packages/docs/e2e/{playwright.config.ts,site.spec.ts}`; add `@axe-core/playwright`.

**Produces:** `yarn test:docs`, run against the built site.

- [ ] Every page listed in the built sitemap, plus `/404.html`: axe finds no violations in light and dark
      at 375px and 1200px. The page list isn't hardcoded, so new pages are covered.
- [ ] Theming page: the `light` and `dark` demo panels have different background colours, whichever theme
      the site is in, and each matches its token value.
- [ ] With JavaScript off, the body's text and background come from the same theme, for both OS settings.
- [ ] Prove the theme test works: remove `build.target`, rebuild, and watch it fail. Put it back.
- [ ] Fix what axe finds, in `theme.css` where it's ours. A Starlight fault that can't be fixed gets a
      narrow, commented exception.
- [ ] Commit: `test: check accessibility and theming on the docs site`

### Task 7: CI, hosting config and repo docs

**Files:** modify `.github/workflows/test.yml`, `.github/dependabot.yml`, `CLAUDE.md`, `README.md`,
`docs/DESIGN_PROCESS.md`, `docs/HISTORY.md`, `docs/ROADMAP-1.0.md`; create `netlify.toml`.

- [ ] Add a `docs` job in the same Playwright container: install, `build:site`, script tests,
      `check-site`, `test:docs`. Make the image version check cover both jobs.
- [ ] `netlify.toml`: command `yarn build:site && node packages/docs/scripts/check-site.mjs`, publish
      `packages/docs/dist`, the standard security headers without a CSP, and `X-Robots-Tag: noindex` until
      launch.
- [ ] Replace the "Documentation site" decision in `DESIGN_PROCESS.md`, saying what changed and why. Add
      the new commands and structure to `CLAUDE.md`, and `packages/docs` to Dependabot.
- [ ] Run every check locally, and `yarn test:visual`. Expected: all pass, no screenshot changes.
- [ ] Commit: `ci: build and check the docs site`

### Task 8: Go online

Each of these changes something outside the repo, so confirm with Craig first.

- [ ] Fresh review of the whole branch; list findings and fix them after Craig agrees.
- [ ] Push `feat/docs-site-shell` and open the pull request.
- [ ] Create the Netlify site from the repo, and check the deploy preview.
- [ ] Once `docs` passes on the pull request, add it to the "Protect main" ruleset (id 30346327), and
      compare the ruleset before and after.
- [ ] Add the custom domain in Netlify and a DNS-only CNAME in Cloudflare.
- [ ] After merge: check the pages, `/storybook/`, a real 404, headers, HTTPS and both themes on the live
      address. Then set the repo's website field, and update #75 and the port list.
