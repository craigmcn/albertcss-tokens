// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=19-243
// source=packages/components/src/components/Button.tsx
// component=Button
import figma from "figma";
const instance = figma.selectedInstance;

const label = instance.getString("Label");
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
// Hover and focus are CSS states with no prop; only disabled maps to one.
const disabled = instance.getEnum("State", {
  default: false,
  hover: false,
  focus: false,
  disabled: true,
});

export default {
  example: figma.code`<Button${variant !== "default" ? ` variant="${variant}"` : ""}${size !== "base" ? ` size="${size}"` : ""}${disabled ? " disabled" : ""}>
  ${label}
</Button>`,
  imports: ['import { Button } from "@albertcss/components"'],
  id: "button",
  metadata: { nestable: true },
};
