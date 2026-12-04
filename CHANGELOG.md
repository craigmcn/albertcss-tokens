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
- Figma variable files in `dist/figma/` (`Primitives/Value`, `Color/Light`, `Color/Dark`) for
  Figma's native variable import, with scopes and WEB code syntax.
- Token validation before every build: a wrong value shape, a hex that doesn't match its colour
  components, or an alias to a missing token or one of another type fails the build.

### Changed

- Token values use DTCG 2025.10 shapes: colours are `{ colorSpace, components, alpha?, hex }`
  objects and dimensions and durations are `{ value, unit }`. Built on Style Dictionary 5.
- `tokens.css`: zero dimensions are written as `0px` (was `0`), durations in seconds (`0.15s`, was
  `150ms`), and the 50% focus-ring colours use an alpha of exactly `0.5` (was `0.502`).
- `radius.circle` (`50%`) is typed `string`, since a DTCG dimension can't hold a percentage.
- The Alert story moved from `Molecules/Alert` to `Components/Alert`.

### Fixed

- Alert's close button is centred on the first line of text, so it no longer sits high and stays
  level with line one when the message wraps.
