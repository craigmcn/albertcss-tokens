// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=7-21
// source=packages/components/src/components/Alert.tsx
// component=Alert
import figma from "figma";
const instance = figma.selectedInstance;

// Escaped so a brace, angle bracket or entity can't break the JSX child.
const message = instance
  .getString("Message")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/{/g, "&#123;")
  .replace(/}/g, "&#125;");
const variant = instance.getEnum("Variant", {
  default: "default",
  info: "info",
  success: "success",
  danger: "danger",
  warning: "warning",
});
const size = instance.getEnum("Size", { base: "base", sm: "sm" });
const dismissible = instance.getBoolean("Dismissible");
const showIcon = instance.getBoolean("Show icon");
const icon = showIcon ? instance.getSlot("Icon") : undefined;

// Defaults (variant="default", size="base") are left out, matching how the
// React props are written in the stories. "Show icon" has no prop of its own:
// it only decides whether the Icon slot is passed as `icon`.
export default {
  example: figma.code`<Alert${variant !== "default" ? ` variant="${variant}"` : ""}${size !== "base" ? ` size="${size}"` : ""}${icon ? figma.code` icon={<>${icon}</>}` : ""}${dismissible ? " onClose={() => {}}" : ""}>
  ${message}
</Alert>`,
  imports: ['import { Alert } from "@albertcss/components"'],
  id: "alert",
  metadata: { nestable: true },
};
