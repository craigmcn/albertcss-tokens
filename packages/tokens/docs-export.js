// Token data for the docs site's Foundations pages: dist/docs/tokens.json.
import { tierOf } from "./scripts/token-tier.js";

// Each token with its dark-mode twin, if it has one. The twins themselves are
// left out. tokens.css is built from this too, so the docs can't disagree.
export function themed(allTokens) {
  const byPath = new Map(allTokens.map((t) => [t.path.join("."), t]));
  return allTokens
    .filter((t) => tierOf(t.path) !== "dark")
    .map((token) => ({
      token,
      dark:
        token.path[1] === "semantic" && token.path[0] === "color"
          ? byPath.get(["color", "dark-mode", ...token.path.slice(1)].join("."))
          : undefined,
    }));
}

// "{color.fullBlack}" → "color-full-black", as in the CSS variable's name. A dark
// twin has no variable of its own: it's the dark side of its light token's.
function refName(token) {
  const alias = /^\{(.+)\}$/.exec(token?.original.$value);
  return alias?.[1]
    .replace("color.dark-mode.semantic.", "color.semantic.")
    .replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
    .replaceAll(".", "-");
}

export function docsTokens(allTokens) {
  return themed(allTokens).map(({ token, dark }) => {
    const lightRef = refName(token);
    const darkRef = refName(dark);
    return {
      name: token.name,
      path: token.path,
      tier: tierOf(token.path),
      type: token.$type,
      light: token.$value,
      ...(dark && { dark: dark.$value }),
      ...(lightRef && { lightRef }),
      ...(darkRef && { darkRef }),
      ...(token.$description && { description: token.$description }),
    };
  });
}
