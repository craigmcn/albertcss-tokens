---
title: Using HTML
description: Use Albert CSS on any page, with two stylesheets and class names.
---

Every component's styles are plain CSS. If you don't use React, you can write the HTML yourself and add
the class names.

## Before you start

You need Git and Node 24 to build the tokens once. Your own page doesn't need either.

## 1. Build the tokens

```sh
git clone https://github.com/craigmcn/albertcss-tokens.git
cd albertcss-tokens
corepack enable
yarn install
yarn build
```

## 2. Copy the stylesheets

From the `albertcss-tokens` folder, copy the tokens and the components you want. This copies Button:

```sh
mkdir -p ../my-site/css
cp packages/tokens/dist/css/tokens.css ../my-site/css/
cp packages/components/src/components/Button.css ../my-site/css/
```

## 3. Add them to a page

Load `tokens.css` first, because the component styles use the values it sets.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <title>My page</title>
    <link rel="stylesheet" href="css/tokens.css" />
    <link rel="stylesheet" href="css/Button.css" />
    <style>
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
    </style>
  </head>
  <body>
    <h1>My page</h1>
    <button type="button" class="button button--primary">Save changes</button>
  </body>
</html>
```

## 4. Load the heading font

The heading font is [Outfit](https://fonts.google.com/specimen/Outfit). The tokens name it but don't load
it, so without this step headings fall back to a similar font. Add it to your page's `<head>`:

```html
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Outfit:wght@100..900&display=swap"
/>
```

## Other components

To see the markup for another component, open its page in [Storybook](/storybook/) and read "Using
outside React".

## Behaviour you add yourself

The class names only bring the styles. The React components also set some attributes for you, such as
linking an error message to its field. In your own HTML, add those yourself.

## Browser support

Albert CSS needs Chrome or Edge 123, Firefox 120, or Safari 17.5, or later. Older browsers don't
understand `light-dark()`, so they lose most colours.

## Next

[Theming](/get-started/theming/) explains how light and dark work.
