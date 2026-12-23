---
title: Using React
description: Copy an Albert CSS component into a React project.
---

The components aren't on npm yet, so you copy the files you need. They're written in TypeScript for
React 19 and need no other packages. Icon wraps an SVG you supply, so you can use any icon set.

## Before you start

You need Git, Node 24 and a React project that can import CSS files, such as one made with Vite.

## 1. Build the tokens

The components get their colours, spacing and type from one stylesheet, `tokens.css`. Build it from the
repository:

```sh
git clone https://github.com/craigmcn/albertcss-tokens.git
cd albertcss-tokens
corepack enable
yarn install
yarn build
```

This creates `packages/tokens/dist/css/tokens.css`.

## 2. Copy the files

From the `albertcss-tokens` folder, copy the tokens and a component into your project. This copies
Button:

```sh
mkdir -p ../my-app/src/albert
cp packages/tokens/dist/css/tokens.css ../my-app/src/albert/
cp packages/components/src/components/Button.{tsx,css} ../my-app/src/albert/
```

Some components use others. If your editor reports a missing import, such as `./Label`, copy that
component's files too.

## 3. Use it

Import the tokens once, where your app starts. Each component imports its own styles.

```tsx
// src/main.tsx
import "./albert/tokens.css";
```

```tsx
// src/App.tsx
import { Button } from "./albert/Button";

export default function App() {
  return <Button variant="primary">Save changes</Button>;
}
```

## 4. Set the page styles

The tokens don't style the page itself. These rules make its text, background and headings follow the
theme.

In a new Vite project, replace everything in `src/index.css` with them. Vite's starter styles set their own
heading colours, which can be unreadable in a dark theme. In an existing project, add them to your CSS, and
check that your own heading styles don't set a fixed colour.

```css
body {
  background-color: var(--color-semantic-surface-default);
  color: var(--color-semantic-text-default);
  font-family: var(--font-family-body);
  line-height: var(--font-line-height-base);
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--font-family-heading);
}
```

## 5. Set your build target

The colours use the CSS `light-dark()` function. Vite rewrites it for older browsers, and then a theme
set on part of a page stops working. Tell Vite to leave it alone:

```ts
// vite.config.ts
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
});
```

If your config already has other settings, add only the `build` part.

Those are also the oldest browsers Albert CSS supports.

## 6. Load the heading font

The heading font is [Outfit](https://fonts.google.com/specimen/Outfit). The tokens name it but don't load
it, so without this step headings fall back to a similar font. Add it to the `<head>` of your `index.html`:

```html
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap"
/>
```

## Next

[Theming](/get-started/theming/) explains how light and dark work.
