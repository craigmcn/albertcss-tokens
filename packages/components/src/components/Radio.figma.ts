// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=113-438
// source=packages/components/src/components/Radio.tsx
// component=Radio
import figma from "figma";
const instance = figma.selectedInstance;

// Escaped so a quote can't break value= or a brace or entity the JSX child.
const raw = instance.getString("Label text");
const label = raw
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/{/g, "&#123;")
  .replace(/}/g, "&#125;");
const value = raw.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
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
const checked = instance.getEnum("Checked", { false: false, true: true });

const props = `${size !== "base" ? ` size="${size}"` : ""}${checked ? " defaultChecked" : ""}${invalid ? " invalid" : ""}${disabled ? " disabled" : ""}`;

// Figma draws one radio, not its group, so name is a placeholder: radios
// only work as a set when they share it.
export default {
  example: figma.code`<Radio name="group-name" value="${value}"${props}>${label}</Radio>`,
  imports: ['import { Radio } from "@albertcss/components"'],
  id: "radio",
  metadata: { nestable: true },
};
