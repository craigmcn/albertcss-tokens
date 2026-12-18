# Component Contract: List

Bulleted, numbered, unmarked, inline, divided and description lists (Phase 3, batch 2, #64).
Ported from albertcss's `_lists.scss` (`list--none`, `--alpha`, `--roman`, `--circle`, `--disc`,
`--square`) and the list rules in `_base.scss` (indent, spacing, nested lists, `dt` and `dd`). The
inline and divided lists are new. albertcss styles bare `ul`, `ol` and `dl`; here the styles are
on classes, as every component's are, and element defaults wait for `packages/css` (#68).
Atomic level: Atom (a list of plain items; it becomes a molecule only when its items are
components).

This is the pre-build planning artifact, kept for the record. Once built, the published reference
is `List.mdx` in `packages/components/src/components/`.

## Figma

To be built with `use_figma`: a `List` page with a `List` component set of `Kind` (bulleted,
numbered, none, inline, divided) with three items and a `Marker` property, and a
`Description list` component. Markers are text characters (Figma has no list markers on frames).
Link here once built.

## Tokens

None new.

| Value                | Token                                                       |
| -------------------- | ----------------------------------------------------------- |
| Text and markers     | Inherited (`text.default` from the page)                    |
| Divider              | `semantic.border.default` at `border.width.base`            |
| Divided item padding | `spacing.2`                                                 |
| Inline gap           | `spacing.4` between items, `spacing.1` between wrapped rows |
| Term weight (`dt`)   | `font.weight.semibold` (albertcss's `bold`; no bold token)  |

Literals, from albertcss, in em so they follow the text size: the 1.1em indent (2em nested), 1em
below a list (0.5em nested), 0.3em below each item, 0.25em below each `dd`, and the line heights
(1.3em per item, 1.5 for `dt` and `dd`). The divider is 2.8:1 in Light: decorative, since each item
is also a separate line of text, so 3:1 isn't required.

## Variants

```html
<ul class="list list--square">
  …
</ul>
<ol class="list list--alpha">
  …
</ol>
<ul class="list list--inline" role="list">
  …
</ul>
<dl class="dlist">
  <dt>Term</dt>
  <dd>Description</dd>
</dl>
```

`<List>`:

| Prop       | Values                                                          | Default                             | Class                                   |
| ---------- | --------------------------------------------------------------- | ----------------------------------- | --------------------------------------- |
| `as`       | `ul`, `ol`                                                      | `ul`                                | The element                             |
| `marker`   | `disc`, `circle`, `square`, `decimal`, `alpha`, `roman`, `none` | `disc` for `ul`, `decimal` for `ol` | `list--<marker>` (none for the default) |
| `variant`  | `default`, `inline`, `divided`                                  | `default`                           | `list--inline`, `list--divided`         |
| `children` | `<li>` elements                                                 |                                     |                                         |

`inline` and `divided` have no markers. `alpha` and `roman` are lower case, as albertcss's.
`start` and `reversed` pass through to an `ol`.

`<DescriptionList>` renders `dl.dlist`; its children are `<dt>` and `<dd>` elements.

## States

None: lists aren't interactive. Items holding links or buttons take those components' states.

## Responsive behavior

No change across breakpoints. An inline list wraps onto more lines.

## Accessibility

- **Role**: native `ul`, `ol` and `dl`. Safari drops list semantics when `list-style: none`, so
  `List` adds `role="list"` for `none`, `inline` and `divided`; in plain HTML, add it yourself.
- **Markers**: decorative, from CSS, so they aren't read as text. An `ol`'s numbers are announced.
- **Contrast**: text and markers inherit the page's text colour.

## Using outside React

- The markup above. Load `tokens.css`, then `List.css`.
- Classes: `list` plus one marker or variant modifier; `dlist`. `list--disc` and `list--decimal`
  exist for overriding an inherited marker but are the defaults.
- albertcss's `list--*` modifiers map one to one, plus the `list` base class.

## Out of scope for this pass

- Interactive lists (selectable rows, menus): batch 3 and 4.
- Icon markers and a horizontal description list.
- Element defaults for bare `ul`, `ol` and `dl`: `packages/css` (#68).

## Status

Track on the [GitHub Project board](https://github.com/users/craigmcn/projects/19), issue #137.
