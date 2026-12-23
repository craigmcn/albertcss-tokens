# Docs site: design

_Drafted 2026-12-23. Status: awaiting approval._

A public documentation site for people building with Albert CSS, made with Starlight, with Storybook
published beside it.

## Why

- **For readers:** the component pages live in Storybook, where usage advice is mixed with issue
  numbers and porting notes. The 325 tokens have no reference page and no descriptions.
- **For Craig:** evidence of documentation-platform and design-system work, to sit beside
  stimulus-snippets.dev in job applications.

## Readers

1. **Someone building with the system.** They want to know which component to use, how to use it, and
   what each token is for. Every page is written for them, with one exception:
2. **Someone judging how it was made.** They get one page, "How it's made".

## Goals

- A reader can choose between similar components (a button or a link?) without opening Storybook.
- Token values, props and example code are generated, so they can't disagree with the code.
- Every component has a React example and a plain HTML one, since the CSS works without React.
- AI agents can read every page as Markdown.
- Authors hear about broken links, missing descriptions and accessibility failures on the pull request.

## Not goals

- **Publishing to npm** (#78), the CDN (#77), or versioned docs. "Get started" says plainly that this
  is pre-1.0 and not on npm yet, and shows how to try it from a clone.
- **The portfolio case study** (#81). "How it's made" is one page and can link to it later.
- **Live prop controls.** Storybook has those, and the site links to it.
- **All 19 components at launch.**

**It fails if** a visitor can't tell what state the system is in, or if the site and Storybook give
different advice.

## Approaches

| Approach                             | For                                                     | Against                                                             |
| ------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------- |
| Rewrite the pages inside Storybook   | Least work, one place for docs                          | Built for component authors; little control over layout or Markdown |
| **Starlight, with Storybook beside** | Built for reading; search included; same bundler (Vite) | Two sites to keep in step                                           |
| Docusaurus                           | React throughout; versioning built in                   | Second build tool and CSS framework; versioning isn't needed yet    |

Craig chose Starlight. It replaces the September decision in `DESIGN_PROCESS.md` ("Documentation
site: MDX in Storybook"), and it delivers #75, whose Storybook now sits beside the site.

## What goes where

| Content                                | Home                                    | Rule                                |
| -------------------------------------- | --------------------------------------- | ----------------------------------- |
| When and how to use a component        | Docs site                               | The only place for usage advice     |
| Every state and variant, with controls | Storybook                               | Its page links to the docs page     |
| Design decisions, scope, porting notes | `docs/components/*.md` (contracts)      | Not published on the site           |
| What a prop or token means             | The source: a comment or `$description` | The site and Storybook both read it |

When a component gets a docs page, its Storybook MDX page loses the usage sections in the same pull
request. Until then its Storybook page stays as it is, and the site links to it.

## Pages at launch

- **Get started:** what it is, its status, trying it from a clone with React or plain HTML, and theming.
- **Foundations:** colour, typography, spacing and layout, shape and depth (border, radius, elevation),
  and motion. Each explains the choices, then lists its tokens from the token JSON: a visual sample,
  the CSS variable to copy, the light and dark values, and what it's for.
- **Components:** an overview of all 19, plus full pages for **Button, Link, Alert, Card and Form
  field**. Button and Link show how to choose between lookalikes, and Form field covers labels, help
  and errors.
- **How it's made:** one token followed from JSON to CSS to Figma to a component, then testing and
  review. It says how AI was used.

A component page has: when to use it and when not to, examples (React and HTML), props, accessibility
(what's built in, and what's left to the reader), its tokens, and links to Storybook, Figma and source.

## How it works

- **Location:** `packages/docs`, a third workspace, port 3230. It imports the real components and
  the built `tokens.css`.
- **Examples:** each is one `.tsx` file. The page renders it, shows its source as the React code, and
  shows the HTML it renders to. Examples ship no JavaScript unless they need it.
- **Props:** read from the TypeScript types at build time. Only the component's own props are listed,
  not every HTML attribute. A listed prop with no comment fails the build.
- **Token descriptions:** about 90 are needed, for the shared semantic colours and every non-colour
  scale. The 107 component colour tokens are named by a pattern the page explains, and the raw
  palette is marked "don't use directly". A missing description fails token validation.
- **Themes:** Starlight and the tokens both use `data-theme` on `<html>`, so its theme switch should
  drive the examples too. Vite's CSS minifier rewrites `light-dark()` in a way that breaks a theme set
  lower on the page, so `build.target` needs Chrome and Edge 123, Firefox 120 and Safari 17.5 or later.
- **Markdown for agents:** a `.md` version of every page, `llms.txt`, and a real 404 page. Generated
  tables and examples must appear in the Markdown as text.

**Biggest risk:** Starlight's content styles leaking into the examples, or ours into Starlight (both
use a `.card` class). The first task is a throwaway page with all five components, compared with
Storybook in both themes. If they can't share a page cleanly, examples become Storybook iframes.

## Checks

These block a merge, in a `docs` job added to the ruleset as soon as it first passes:

- Links and heading anchors within the site.
- axe on every docs page, in light and dark, at phone and desktop widths.
- A theme set below `<html>` still works in the built site.
- Every page has its Markdown version.

These only warn: dead links to other sites, and the Vale writing rules from stimulus-snippets.

## Hosting

Netlify, as one deploy: the docs at the root and Storybook at `/storybook/`. The GitHub Pages copy in
#75 is dropped, as in Craig's other repos. The address and licence are open questions, below.

## Delivery

Four pull requests, each leaving the site working:

1. **Site and hosting:** the style test, the Starlight shell, "Get started", Storybook at
   `/storybook/`, and the blocking `docs` job. The site asks search engines not to index it yet.
2. **Foundations:** the token reference and descriptions.
3. **Components:** the example and props machinery, five pages, and the overview.
4. **Launch:** "How it's made", Markdown for agents, warning-only checks, and indexing turned on.

The other 14 components follow in batches, each an issue on the project board. From then on, a docs
page is part of the build-component skill and a component's definition of done.

## Calls made here, for Craig to correct

- The five launch components.
- A missing prop or token description fails the build instead of warning, since an empty cell in a
  reference table is a fact, not a matter of style.
- Security headers follow the standard `netlify.toml`, but without a Content-Security-Policy at launch:
  Storybook and Starlight both rely on inline scripts. A policy for the docs pages is a follow-up.
- Starlight is still at 0.x, so its version is pinned and upgraded on purpose.

## Open questions for Craig

1. **Licence.** The repo has none, so legally nobody may use the code a "Get started" page invites them
   to use. Suggested: MIT, as in stimulus-snippets, before launch.
2. **Address.** Suggested: `albertcss-docs.craigmcn.com`. It keeps working when this repo is renamed
   (#80), and gives `llms.txt` and the 404 page a root of their own. `www.craigmcn.com/<repo>/` would
   match the other apps, but `/albertcss/` there is already the frozen 0.x site.

## Left to the builder

The props parser, the search and sidebar details, how Markdown is generated, file layout inside
`packages/docs`, and the visual design beyond using Albert CSS's own colours and heading font.
