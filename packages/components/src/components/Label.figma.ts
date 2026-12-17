// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=67-81
// source=packages/components/src/components/Label.tsx
// component=Label
import figma from "figma";
const instance = figma.selectedInstance;

// In code, size inherits when left out; Figma's base stands for that, as in
// Text, so it writes no prop.
const size = instance.getEnum("Size", { sm: "sm", base: "", lg: "lg" });
// Escaped so a brace, angle bracket or entity can't break the JSX child.
const text = instance
  .getString("Label text")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/{/g, "&#123;")
  .replace(/}/g, "&#125;");

// Figma has no control to point at, so htmlFor is a placeholder: without the
// control's real id, the control has no accessible name.
export default {
  example: figma.code`<Label${size ? ` size="${size}"` : ""} htmlFor="field-id">
  ${text}
</Label>`,
  imports: ['import { Label } from "@albertcss/components"'],
  id: "label",
  metadata: { nestable: true },
};
