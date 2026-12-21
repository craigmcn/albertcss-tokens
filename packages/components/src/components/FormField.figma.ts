// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=225-345
// source=packages/components/src/components/FormField.tsx
// component=FormField
import figma from "figma";
const instance = figma.selectedInstance;

// Escaped for a JSX child, and for an attribute value.
const child = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/{/g, "&#123;")
    .replace(/}/g, "&#125;");
const attr = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

const group = instance.getEnum("Kind", { field: false, group: true });
const size = instance.getEnum("Size", { sm: "sm", base: "base", lg: "lg" });
// Error and invalid come from FormField's error prop, so only disabled
// reaches the control.
const state = instance.getEnum("State", {
  default: "default",
  error: "error",
  disabled: "disabled",
});
const required = instance.getBoolean("Required");
const showHelp = instance.getBoolean("Show help");

const labelPart = instance.findInstance("Label");
const label =
  labelPart.type === "INSTANCE" ? labelPart.getString("Label text") : "Label";

const props = [
  group && " group",
  ` label="${attr(label)}"`,
  size !== "base" && ` size="${size}"`,
  required && " required",
  state === "error" && ` error="${attr(instance.getString("Error text"))}"`,
  showHelp && ` help="${attr(instance.getString("Help text"))}"`,
]
  .filter(Boolean)
  .join("");

// FormField sets the control's id, size, invalid and required, so the nested
// templates (which add those themselves) aren't used: only the rest is read.
let control = "";
if (!group) {
  const input = instance.findInstance("Input");
  if (input.type === "INSTANCE") {
    const text = attr(input.getString("Value text"));
    const placeholder = input.getEnum("Placeholder", {
      true: true,
      false: false,
    });
    control = `<Input${placeholder ? ` placeholder="${text}"` : ` defaultValue="${text}"`}${state === "disabled" ? " disabled" : ""} />`;
  }
}

// Options are Checkbox by default; a swapped-in Radio or Switch keeps its name.
const tags: Record<string, string> = {
  checkbox: "Checkbox",
  radio: "Radio",
  switch: "Switch",
};
const used = new Set<string>();
const options = [1, 2]
  .map((i) => {
    const part = instance.findInstance(`Option ${i}`);
    if (part.type !== "INSTANCE") return "";
    const tag = tags[part.codeConnectId() ?? ""] ?? "Checkbox";
    used.add(tag);
    const checked = part.getEnum("Checked", {
      false: "",
      true: " defaultChecked",
      indeterminate: " indeterminate",
    });
    const disabled = state === "disabled" ? " disabled" : "";
    return `<${tag}${checked ?? ""}${disabled}>${child(part.getString("Label text"))}</${tag}>`;
  })
  .filter(Boolean);

const names = group ? ["FormField", ...used].sort() : ["FormField", "Input"];

export default {
  example: group
    ? figma.code`<FormField${props}>
  ${options.join("\n  ")}
</FormField>`
    : figma.code`<FormField${props}>
  ${control}
</FormField>`,
  imports: [`import { ${names.join(", ")} } from "@albertcss/components"`],
  id: "form-field",
  metadata: { nestable: true },
};
