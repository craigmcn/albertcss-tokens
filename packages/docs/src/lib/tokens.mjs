// Written by the token build, so run yarn build first (yarn docs does).
import tokens from "@albertcss/tokens/dist/docs/tokens.json" with { type: "json" };

// The tokens under a path such as "color.semantic.text", in source order.
// Throws when there are none, so a renamed token can't leave an empty table.
export function tokensIn(group, tier) {
  const found = tokens.filter(
    (token) =>
      `${token.path.join(".")}.`.startsWith(`${group}.`) &&
      (!tier || token.tier === tier),
  );
  if (!found.length)
    throw new Error(`No tokens in "${group}"${tier ? ` (${tier})` : ""}`);
  return found;
}

export function displayValue(value) {
  const rem = /^([\d.]+)rem$/.exec(value);
  return rem ? `${value} (${Number((rem[1] * 16).toFixed(2))}px)` : `${value}`;
}

// The CSS keywords' own control points (CSS Easing Functions, section 2.2.1).
const CURVES = {
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
};

// An SVG path in a 40×40 box: time runs left to right, progress upwards.
export function easingCurve(keyword) {
  if (!CURVES[keyword]) throw new Error(`No curve for easing "${keyword}"`);
  const [x1, y1, x2, y2] = CURVES[keyword].map((n) => n * 40);
  return `M0 40C${x1} ${40 - y1} ${x2} ${40 - y2} 40 0`;
}
