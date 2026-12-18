// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=190-255
// source=packages/components/src/components/Switch.tsx
// component=Switch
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
const size = instance.getEnum("Size", { sm: "sm", base: "base", lg: "lg" });
// Focus is a CSS state with no prop; error maps to invalid.
const invalid = instance.getEnum("State", {
  default: false,
  focus: false,
  error: true,
  "error focus": true,
  disabled: false,
});
const disabled = instance.getEnum("State", {
  default: false,
  focus: false,
  error: false,
  "error focus": false,
  disabled: true,
});
const checked = instance.getEnum("Checked", {
  false: "",
  true: " defaultChecked",
});

const props = `${size !== "base" ? ` size="${size}"` : ""}${checked}${invalid ? " invalid" : ""}${disabled ? " disabled" : ""}`;

export default {
  example: figma.code`<Switch${props}>${label}</Switch>`,
  imports: ['import { Switch } from "@albertcss/components"'],
  id: "switch",
  metadata: { nestable: true },
};
