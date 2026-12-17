# Component Contract: Link

An inline text link (Phase 3, batch 1; #117). Ported from albertcss's `a` rules in `_base.scss`
(colour, hover, visited, focus ring, `.permanent`, and links inside headings). Atomic level: Atom.

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `Link.mdx` in `packages/components/src/components/`.

## Figma

Built with `use_figma` (#117), on its own page of the AlbertCSS Library:
[Link component set](https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=129-91).
`Variant` (default, inherit) × `State` (default, hover, visited, focus), so 8 variants, and a
`Label text` property. State isn't a prop in code (the browser applies it), but designers need to
see each one. Text fills bind `semantic/link/text`, `hoverText` and `visitedText` (`inherit` uses
`semantic/text/default`), corners `radius/md`, the font size `font/size/base`, and the focus ring
`semantic/focusRing/primary`.

The focus ring is a 3.2px outside stroke, not a shadow as in the CSS: Figma draws a shadow only
under a visible fill, and a link has none. The text is Inter 16/150% set on the layer, not the
Body/base style, which overrides the underline. Inter runs wider than `system-ui` (118 vs 112.9px
for "migration guide"), and the ring wraps the 24px line where the browser's hugs the 18px text
box. 108/108 checks by name, no stale paints; Light and Dark match Storybook.

## Tokens

Three colours with dark-mode pairs, `color.semantic.link.text`, `.hoverText` and
`.visitedText`: six new tokens. Values are albertcss's (`--primary`, `--primaryActive`,
`--primaryVisited`). Hover and visited are Sass `color.adjust` results with no palette entry, so
they are hex literals, as Button's hover borders are. The `Text` suffix, as in Button's
`hoverText`, gives them Figma's text-fill scope.

| Token         | Light              | Dark                        | Contrast on the page (light, dark) |
| ------------- | ------------------ | --------------------------- | ---------------------------------- |
| `text`        | `{color.primary}`  | `{color.dark-mode.primary}` | 7.10, 7.04                         |
| `hoverText`   | `#00375c` (−12% L) | `#109cf8` (−12% L)          | 12.35, 5.40                        |
| `visitedText` | `#0073c2` (+8% L)  | `#74c5fb` (+8% L)           | 4.96, 8.43                         |

The page is `semantic.surface.default` (white, or #222 in dark mode). Everything else reuses an
existing token:

| Value             | Token or literal                                                | albertcss                   |
| ----------------- | --------------------------------------------------------------- | --------------------------- |
| Focus ring colour | `semantic.focusRing.primary` (50%)                              | `--focusShadow`, same value |
| Focus ring width  | `0.2rem` (literal, as in Button)                                | `0.2rem`                    |
| Focus ring radius | `radius.md`                                                     | `$border-radius`            |
| Underline         | `text-decoration-line: underline`, set so a reset can't drop it | the browser's default       |
| Font              | inherited                                                       | inherited                   |

## Variants

`<Link>` renders `<a class="link …">`. `href` is required (an anchor without one isn't focusable
and has no link role); every other prop goes to the anchor.

| Prop        | Values               | Default   | CSS               |
| ----------- | -------------------- | --------- | ----------------- |
| `variant`   | `default`, `inherit` | `default` | `link--inherit`   |
| `permanent` | boolean              | `false`   | `link--permanent` |

- **`inherit`** is albertcss's link-in-a-heading style (`h1 > a` … `h6 > a`): the parent's colour,
  no underline, then the hover colour and an underline on hover. albertcss applies it by selector;
  here it's a prop, so a heading that wraps a Link asks for it. Text.md already hands this to the
  Link atom.
- **`permanent`** is albertcss's `.permanent`: the colour doesn't change once visited (navigation,
  "back to top"). The modifier is renamed to the BEM form; the meaning is the same.

## States

| State    | Behavior / visual change                             | Notes                                                                  |
| -------- | ---------------------------------------------------- | ---------------------------------------------------------------------- |
| Default  | `link.text`, underlined                              |                                                                        |
| Hover    | `link.hoverText`                                     | `inherit`: `link.hoverText` and an underline                           |
| Focus    | 0.2rem `focusRing.primary` ring, `radius.md` corners | `:focus-visible`, so a click leaves no ring; outline in forced colours |
| Active   | Same as hover                                        | As in albertcss                                                        |
| Visited  | `link.visitedText`                                   | Not with `permanent` or `inherit` (those keep their colour)            |
| Disabled | N/A                                                  | A link with no `href` isn't a link; render text or a disabled Button   |
| Error    | N/A                                                  |                                                                        |
| Loading  | N/A                                                  |                                                                        |

Three departures from albertcss to agree:

1. **Hover on a visited link.** albertcss declares `:visited` after `:hover`, so a visited link
   doesn't change on hover. Ordering them link, visited, hover, active fixes that.
2. **Hover on `permanent`.** albertcss keeps a permanent link at `--primary` on hover too, so it
   gives no hover feedback. Here it darkens like any other link; only visited is suppressed.
3. **Focus.** albertcss uses `:focus` and `outline: none`. This uses `:focus-visible`, as Button
   does, adds a transparent outline so forced-colours mode still shows focus, and sets
   `box-decoration-break: clone` so a link that wraps gets a whole ring on each line.

## Responsive behavior

No change across breakpoints, as in albertcss.

## Accessibility

- **Focus order**: in document order, like any `<a href>`.
- **ARIA role**: none needed: a native `<a href>`. Link text should say where it goes ("Read the
  migration guide", not "click here").
- **Contrast requirements**: every link colour is at least 4.5:1 on the page (the lowest is
  visited in light mode, 4.96:1). Against body text the link colour is only 2.24:1 (light) and
  2.26:1 (dark), under the 3:1 that WCAG 1.4.1 needs to tell links apart by colour alone. So the
  underline stays in running text. `inherit` drops it only where the whole line is the link (a
  heading), which is albertcss's use. Checked with axe in Light and Dark once built.
- **Keyboard interaction**: Enter follows the link (native).

## Using outside React

`Link.tsx` is a thin wrapper. All styling lives in plain `Link.css`, loaded after `tokens.css`:

- `link` always; the default variant has no class of its own.
- `link--inherit` and `link--permanent`. albertcss styles bare `a` elements and uses `.permanent`.
- Hover, visited, active and focus are pseudo-classes, not classes.
- A router's own link component takes the same classes, so it needs no wrapper (React Router's
  `<Link className="link">`).
- `tokens.css` follows the OS colour scheme; `data-theme` on an ancestor forces one.

## Out of scope for this pass

- Styling bare `a` elements globally: that's the global stylesheet's job (#68), which can reuse
  these rules.
- A link that looks like a button: Button's job, now #118.
- An external-link icon and a new-tab warning for `target="_blank"`: #119, once the Icon
  wrapper exists. Browsers already imply `rel="noopener"` for `target="_blank"`.
- A polymorphic `as` prop for router links: the class names cover it (above).
- Alert's links (inherit colour, bold): Alert styles a plain `<a>` itself (`.alert a`). A `<Link>`
  inside an Alert takes Alert's colour until it is visited or hovered, then the link colours,
  whose contrast on alert backgrounds isn't checked. Use a plain `<a>` there until Alert adopts
  Link (#121).
- Nav, tab and dropdown links: their own components in later batches.

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #117.
