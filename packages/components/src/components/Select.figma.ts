// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=105-91
// source=packages/components/src/components/Select.tsx
// component=Select
import figma from "figma";
const instance = figma.selectedInstance;

const raw = instance.getString("Value text");
// Escaped, so a quote can't break the attribute, a brace or angle bracket the
// JSX child, or an entity change the text in either.
const attr = raw.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const child = raw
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
// A variant axis, not a boolean: Figma can't swap a text colour with one.
const placeholder = instance.getEnum("Placeholder", {
  true: true,
  false: false,
});

const props = `${size !== "base" ? ` size="${size}"` : ""}${placeholder ? ` placeholder="${attr}"` : ` defaultValue="${attr}"`}${invalid ? " invalid" : ""}${disabled ? " disabled" : ""}`;
// Figma shows one option, the chosen one; the rest are the app's to fill in.
const options = placeholder ? "{/* options */}" : `<option>${child}</option>`;

// Figma has no Label to pair it with, so id is a placeholder for the Label's
// htmlFor: without it the select has no accessible name.
export default {
  example: figma.code`<Select id="field-id"${props}>
  ${options}
</Select>`,
  imports: ['import { Select } from "@albertcss/components"'],
  id: "select",
  metadata: { nestable: true },
};
