// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=204-431
// source=packages/components/src/components/ButtonGroup.tsx
// component=ButtonGroup
import figma from "figma";
const instance = figma.selectedInstance;

const mode = instance.getEnum("Mode", {
  buttons: "buttons",
  segmented: "segmented",
});
const variant = instance.getEnum("Variant", {
  default: "default",
  primary: "primary",
  secondary: "secondary",
  danger: "danger",
  info: "info",
  success: "success",
  warning: "warning",
});
const size = instance.getEnum("Size", { sm: "sm", base: "base", lg: "lg" });
const shared = `${variant !== "default" ? ` variant="${variant}"` : ""}${size !== "base" ? ` size="${size}"` : ""}`;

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

// Buttons mode: each part is a Button, so its own template renders it.
const buttons = [1, 2, 3].map((i) => {
  const part = instance.findInstance(`Button ${i}`);
  return part.type === "INSTANCE" ? part.executeTemplate().example : "";
});

// Segmented: a checked segment is Button's hover State. The group name and
// the radio name are placeholders: Figma has neither.
const options = [1, 2, 3].map((i) => {
  const part = instance.findInstance(`Segment ${i}`);
  if (part.type !== "INSTANCE") return "";
  const label = part.getString("Label");
  const state = part.getEnum("State", {
    default: "",
    hover: " defaultChecked",
    focus: "",
    disabled: " disabled",
  });
  return `<ButtonGroupOption name="group-name" value="${attr(label.toLowerCase())}"${shared}${state}>${child(label)}</ButtonGroupOption>`;
});

export default {
  example:
    mode === "segmented"
      ? figma.code`<ButtonGroup type="radiogroup" aria-label="Group name">
  ${options.join("\n  ")}
</ButtonGroup>`
      : figma.code`<ButtonGroup aria-label="Group name">
  ${buttons[0]}
  ${buttons[1]}
  ${buttons[2]}
</ButtonGroup>`,
  imports: [
    mode === "segmented"
      ? 'import { ButtonGroup, ButtonGroupOption } from "@albertcss/components"'
      : 'import { Button, ButtonGroup } from "@albertcss/components"',
  ],
  id: "button-group",
  metadata: { nestable: true },
};
