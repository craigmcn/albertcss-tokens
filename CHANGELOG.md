# Changelog

All notable changes to `@albertcss/tokens` and `@albertcss/components` are recorded here. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions will follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). Nothing has been released yet: both
packages are private at `0.1.0`. Changesets (#76) may later move this into per-package changelogs.

## [Unreleased]

### Added

- Design tokens in DTCG format, ported from albertcss `_variables.scss`: colour palette with
  dark-mode pairs, spacing, radius, border width, typography, breakpoints, containers, grid, motion
  and elevation, built to CSS custom properties in `@albertcss/tokens` (`dist/css/tokens.css`).
- Semantic colour tokens for surface, text and border, the Button, Card and Alert components, and
  shared focus rings (`color.semantic.*`), with dark-mode values under `color.dark-mode.semantic.*`.
- `Button`, `Card` and `Alert` React components in `@albertcss/components`, with Storybook docs.
- `Alert` `MultiLine` story.
- `Button` `Clicked` and `KeyboardFocus` stories, with `play` tests for clicking, keyboard focus and
  activation, and a disabled button ignoring clicks.
- `Card` `HeadingTitle` and `MultipleParagraphs` stories: a heading inside the title, which gets
  the larger title size, and body children spaced `1em` apart.
- Figma variable files in `dist/figma/` (`Primitives/Value`, `Color/Light`, `Color/Dark`) for
  Figma's native variable import, with scopes and WEB code syntax.
- `dist/figma/styles.json`: text styles (`Body/sm`, `Body/base`, `Body/lg`) and elevation effect
  styles for the Figma library, built from the typography and shadow tokens.
- `Heading` (h1–h6) and `Text` (body copy: `lede` variant, `sm`/`base`/`lg` sizes,
  `light`/`normal`/`semibold` weights, `muted` tone, rendered as `p`, `span` or `div`) components,
  with Storybook docs, including `InCard` and `InAlert` stories. Their base rules sit in
  `:where()`, so a container's own rules win.
- `Label` component (`.label`, ported from albertcss's `.form__label`): `sm`/`base`/`lg` sizes, and
  `as="legend"` for checkbox and radio groups, with Storybook docs and a `play` test that clicking
  the label focuses its control.
- `Input` component (`.input`, ported from albertcss's `.form__control`): `sm`/`base`/`lg` sizes,
  an `invalid` state that sets `aria-invalid`, a focus ring on any focus, and a muted placeholder,
  with Storybook docs and `play` tests. It takes a `ref`. Plain HTML gets the error style from
  `aria-invalid="true"`.
- `Textarea` component: Input's look, tokens and `invalid` state on a `<textarea>` (`input textarea`
  classes), three rows by default, resizable vertically only, and an opt-in `autoGrow` that grows
  with its content using CSS `field-sizing: content`. It takes a `ref`.
- `Select` component: Input's look, tokens and `invalid` state on a `<select>` (`input select`
  classes), with its own caret in the text colour (`appearance: none`), Input's height at every
  size, and a `placeholder` prop that adds a disabled empty first option shown muted. It takes a
  `ref`; `multiple` gives a list box with no caret.
- `Checkbox` and `Radio` components (`.check`, drawn with `appearance: none`): a 1em box with a
  tick, an indeterminate bar (`indeterminate` prop) or a dot, `sm`/`base`/`lg` sizes, an `invalid`
  state that sets `aria-invalid`, a keyboard-only focus ring, and the native control back in
  forced-colours mode. The label wraps the input, so clicking the text toggles it. Both take a `ref`. A `check-group` class stacks a fieldset's controls (`check-group--inline` for a row).
- `Badge` component (`.badge`, ported from albertcss): nine colour variants (`default`, `primary`,
  `secondary`, `success`, `danger`, `warning`, `info`, `light`, `dark`) and a `pill` shape, on a
  `<span>`. Its size is `0.875em`, so it grows with a heading (albertcss's is `0.875rem`). An
  outline keeps its shape in forced-colours mode, and an empty badge isn't drawn.
- `color.semantic.badge.<variant>.bg` and `.text` for the nine Badge variants, with dark-mode
  pairs.
- `Link` component (`.link`, ported from albertcss's `a` rules): the link colour, underlined, an
  `inherit` variant for a link that is a whole heading (parent's colour, underline on hover), and
  `permanent` to keep the colour once visited. `href` is required, and the underline is set
  explicitly, so a reset can't remove it. Unlike albertcss, hover also changes a visited or
  permanent link, and the focus ring is keyboard-only, survives forced-colours mode and wraps each
  line of a wrapped link.
- `color.semantic.link.text`, `.hoverText` and `.visitedText`, with dark-mode pairs.
- `Icon` component (`.icon`, ported from albertcss): sizes any inline SVG to the text around it
  (`1em` tall, the glyph's own width, `-0.125em` below the baseline) and takes the text colour.
  `size` (`2xs`–`2xl`) scales it with Font Awesome's ratios, and `fixedWidth` gives a centred
  `1.25em` box (albertcss's is `0.875em`). Decorative by default (`aria-hidden`); `label` (or `aria-label`) makes it
  `role="img"`. Font Awesome 7's fixed `1.25em` width is undone inside it. No glyphs ship with it.
- `Image` component (`.img`, ported from albertcss's `_images.scss`): `thumbnail` (albertcss's
  `img--default`), `padded`, `bordered` (its `img--border`) and `shape` (`rounded`, `round`), which
  combine, and a `ratio` (`1x1`–`9x16`) that crops the image to fill its box. In dark mode it's
  dimmed with albertcss's filter (`dim={false}` keeps colours exact); only `.img` is dimmed, not
  every `<img>`. `alt` is required, and the image is `border-box`, so a frame stays inside
  `max-width: 100%`.
- `List` and `DescriptionList` components (`.list`, `.dlist`, ported from albertcss's
  `_lists.scss` and its `_base.scss` list rules): `ul` or `ol` with `disc`, `circle`, `square`,
  `decimal`, `alpha`, `roman` or `none` markers, and new `inline` (a wrapping row) and `divided`
  (a line between items) variants. The indent is logical, so markers move to the right in RTL text.
  Unmarked lists get `role="list"`, which Safari otherwise drops.
- `FormField` component (`.field`, ported from albertcss's `.form__group` and
  `.form__control-error`): a label, one control, an error message and help text, wired with
  `for`, `aria-describedby` (error first), `invalid` and `required`, plus a `*` marker. `group`
  renders a `fieldset.check-group` with a legend for checkboxes, radios or switches (`inline` for
  a row); unnamed radios share a name. The size, left out, follows the control. The label dims with a disabled control. `disabled` disables
  the control, or a group's fieldset and so every option, and a disabled group's legend dims with
  them (`DisabledProp`, `DisabledGroup`). Adds a
  `visually-hidden` class for the "Error:" prefix.
- `ButtonGroup` and `ButtonGroupOption` components (`.button-group`, ported from albertcss's
  `_button-group.scss`): buttons joined with shared borders, and a segmented mode of radios or
  checkboxes drawn as buttons, the chosen one in its variant's filled look (an unchecked segment hovers with a doubled border instead, so the
  fill always means chosen). The group needs an
  `aria-label` or `aria-labelledby`.
- `Switch` component (`<input type="checkbox" role="switch">` in Checkbox's label, class `switch`):
  a track and sliding thumb with a ✕ or ✓ on it, `sm`/`base`/`lg` sizes, `invalid` (a 2px red border, and a red off
  track) and `disabled`,
  drawn in system colours in forced-colours mode. New, not a port: albertcss has no switch.
- `color.semantic.image.border` (`grey.100`, `grey.800` in dark mode), albertcss's image border.
- `color.semantic.input.checked` (`primary`, `dark-mode.primary` in dark mode) and
  `color.semantic.input.checkedMark` (white, `black` in dark mode), the checked fill and the mark on it.
- `color.semantic.input.border` (`grey.600`, `grey.300` in dark mode: 3:1 against the page, which
  `semantic.border.default` isn't), `color.semantic.input.errorBorder` and the shared
  `color.semantic.focusRing.primary`.
- Typography tokens: `font.weight.*` (200–600), `font.size.heading.1`–`6` (the browser's heading
  sizes, in rem), and `font.lineHeight.heading` (1.25), `.paragraph` (1.4) and `.control` (1.2).
- `color.semantic.text.muted` (`grey.700`, `grey.200` in dark mode).
- `color.semantic.text.danger` (`red`, `dark-mode.red` in dark mode), for error messages and the
  required marker: 7.0:1 against the page in both themes.
- `dist/figma/`: font weights as `FONT_WEIGHT` number variables, `Heading/1`–`6` text styles, and
  aliases inside Primitives (`font/size/heading/4` → `font/size/base`).
- Token validation before every build: a wrong value shape, a hex that doesn't match its colour
  components, or an alias to a missing token or one of another type fails the build.
- `tokens.css` sets `color-scheme: light dark` on `:root`, so pages follow the OS colour scheme
  with no setup, and `data-theme="light"` or `"dark"` on any element forces that theme inside it.
- Storybook: a Theme toolbar (System, Light, Dark) and a Foundations/Theming page.
- A `$description` on every shared colour and non-colour token, saying when to use it, and
  `dist/docs/tokens.json`: each token's light and dark values, the tokens they come from, and its description.

### Changed

- `dist/figma/`: `semantic/input/border` and `semantic/input/errorBorder` are offered for fills as
  well as strokes, for Switch's off track and mark.
- **Breaking:** each semantic colour with a dark value is one variable,
  `--color-semantic-*: light-dark(light, dark)`. The `--color-dark-mode-semantic-*` variables are
  gone: use `var(--color-semantic-*)` where you paired the two. Palette dark-mode colours
  (`--color-dark-mode-primary` and the rest) are unchanged.
- Image's dark-mode dim follows the nearest `data-theme`, then `prefers-color-scheme`.
- Token values use DTCG 2025.10 shapes: colours are `{ colorSpace, components, alpha?, hex }`
  objects and dimensions and durations are `{ value, unit }`. Built on Style Dictionary 5.
- `tokens.css`: zero dimensions are written as `0px` (was `0`), and durations in seconds (`0.15s` and
  `0.2s`, were `150ms` and `200ms`).
- `radius.circle` (`50%`) is typed `string`, since a DTCG dimension can't hold a percentage.
- The Alert story moved from `Molecules/Alert` to `Components/Alert`.
- The Button story moved from `Atoms/Button` to `Components/Button` (story IDs
  `components-button--*`).
- The Card story moved from `Molecules/Card` to `Components/Card` (story IDs `components-card--*`).
- A Card's plain-text title is semibold (`font-weight: 600`) so it stands apart from the body. A
  title that holds an element, such as a heading, keeps that element's own weight.
- Button sets its own line height, `font.lineHeight.control` (1.2), instead of inheriting the
  page's: a base button is 37px tall, not 42px, under albertcss's 1.5 body line height.
- Card's plain-text title weight uses `font.weight.semibold` (same value, 600).
- Alert's content inherits the alert's line height, even an element that sets its own (a `Text`),
  so the close button stays aligned with the first line.
- Button's hover-style fill and focus ring use `:focus-visible`, so they appear for keyboard focus
  only: a mouse click no longer leaves a ring or a sticky fill.
- Label's `Legend` story uses real checkboxes in a `check-group` fieldset.
- Alert, Button, Card and Image borders use `--border-width-base` instead of a `1px` literal
  (Image used `--border-width-1`, the same value). It's `0.0625rem`, so the border now grows with
  the root font size; at the default 16px nothing changes. Their Figma sets bind
  `border/width/base`.

### Fixed

- `data-theme` on `<html>` now wins over a `color-scheme` the page sets on `:root`, as Vite's starter CSS
  does. Before, whichever stylesheet loaded last won.
- `Checkbox` `indeterminate` shows its dash on the first paint. It was set in an effect that ran
  after paint, so the box drew unchecked for a frame, and the Indeterminate story's play test
  failed in the built Storybook.
- Code Connect snippets escape Figma text in every template, so a quote in an attribute, or a
  brace or angle bracket in a child, no longer gives broken JSX in Dev Mode, and an entity such as
  `&amp;` stays as typed.
- Alert's close button is centred on the first line of text, so it no longer sits high and stays
  level with line one when the message wraps.
- A small Alert's text has an explicit 1.125 line height instead of `normal`, so its close button
  stays centred in fonts whose normal line height differs from system-ui's on macOS (Segoe UI's is
  about 1.33). No change on macOS; small alerts are slightly shorter in those fonts.
- A disabled Button no longer fills in on hover.
- Button's keyboard focus stays visible in forced-colors (high contrast) mode, where the box-shadow
  ring isn't drawn.
- Card's default title is readable in dark mode: its background
  (the dark value of `--color-semantic-card-default-title-bg`) is now `grey.900` (`#363640`, was `#ebebef`),
  as in albertcss. White text on the old value had a contrast of 1.18:1.
- A paragraph or other element at the top of a Card's body no longer keeps the browser's default top
  margin, so it sits at the body's padding, as in albertcss.
