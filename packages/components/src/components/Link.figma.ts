// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=129-91
// source=packages/components/src/components/Link.tsx
// component=Link
import figma from "figma";
const instance = figma.selectedInstance;

// Escaped so a brace, angle bracket or entity can't break the JSX child.
const label = instance
  .getString("Label text")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/{/g, "&#123;")
  .replace(/}/g, "&#125;");
const variant = instance.getEnum("Variant", {
  default: "default",
  inherit: "inherit",
});
// State (hover, visited, focus) is the browser's, not a prop, and permanent
// only changes visited, so neither is in Figma or mapped. Figma has no URL,
// so href is a placeholder to replace.
export default {
  example: figma.code`<Link href="/path"${variant !== "default" ? ` variant="${variant}"` : ""}>${label}</Link>`,
  imports: ['import { Link } from "@albertcss/components"'],
  id: "link",
  metadata: { nestable: true },
};
