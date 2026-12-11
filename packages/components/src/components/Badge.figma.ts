// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=122-179
// source=packages/components/src/components/Badge.tsx
// component=Badge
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
  primary: "primary",
  secondary: "secondary",
  success: "success",
  danger: "danger",
  warning: "warning",
  info: "info",
  light: "light",
  dark: "dark",
});
const pill = instance.getEnum("Shape", { default: false, pill: true });

export default {
  example: figma.code`<Badge${variant !== "default" ? ` variant="${variant}"` : ""}${pill ? " pill" : ""}>${label}</Badge>`,
  imports: ['import { Badge } from "@albertcss/components"'],
  id: "badge",
  metadata: { nestable: true },
};
