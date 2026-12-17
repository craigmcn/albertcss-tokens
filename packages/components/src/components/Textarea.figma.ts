// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=99-75
// source=packages/components/src/components/Textarea.tsx
// component=Textarea
import figma from "figma";
const instance = figma.selectedInstance;

// Escaped, so a quote can't break the attribute or an entity change the text.
const text = instance
  .getString("Value text")
  .replace(/&/g, "&amp;")
  .replace(/"/g, "&quot;");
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
// A variant axis, not a boolean: Figma can't swap a text colour with one.
const placeholder = instance.getEnum("Placeholder", {
  true: true,
  false: false,
});

// Figma has no Label to pair it with, so id is a placeholder for the Label's
// htmlFor: without it the textarea has no accessible name.
export default {
  example: figma.code`<Textarea id="field-id"${size !== "base" ? ` size="${size}"` : ""}${placeholder ? ` placeholder="${text}"` : ` defaultValue="${text}"`}${invalid ? " invalid" : ""}${disabled ? " disabled" : ""} />`,
  imports: ['import { Textarea } from "@albertcss/components"'],
  id: "textarea",
  metadata: { nestable: true },
};
