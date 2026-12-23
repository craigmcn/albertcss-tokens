// Groups under color.semantic that belong to one component. A group not listed
// counts as shared, so forgetting to add one fails the build, not the docs.
const COMPONENT_GROUPS = new Set([
  "alert",
  "badge",
  "button",
  "card",
  "image",
  "input",
  "link",
]);

// path → "shared" | "scale" | "component" | "palette" | "dark"
export function tierOf(path) {
  if (path[0] !== "color") return "scale";
  if (path[1] === "dark-mode" && path[2] === "semantic") return "dark";
  if (path[1] !== "semantic") return "palette";
  return COMPONENT_GROUPS.has(path[2]) ? "component" : "shared";
}

export const needsDescription = (path) =>
  ["shared", "scale"].includes(tierOf(path));
