// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=50-177
// source=packages/components/src/components/Text.tsx
// component=Text
import figma from "figma";
const instance = figma.selectedInstance;

const variant = instance.getEnum("Variant", { body: "body", lede: "lede" });
// In code, size and weight inherit when left out; Figma's base and normal
// stand for that inherited value, so they write no prop.
const size = instance.getEnum("Size", { sm: "sm", base: "", lg: "lg" });
const weight = instance.getEnum("Weight", {
  light: "light",
  normal: "",
  semibold: "semibold",
});
const tone = instance.getEnum("Tone", { default: "", muted: "muted" });
// Escaped so a brace, angle bracket or entity can't break the JSX child.
const text = instance
  .getString("Text")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/{/g, "&#123;")
  .replace(/}/g, "&#125;");

// The lede sets its own size and weight, so Text ignores those props on it.
const props =
  variant === "lede"
    ? ` variant="lede"`
    : `${size ? ` size="${size}"` : ""}${weight ? ` weight="${weight}"` : ""}`;

export default {
  example: figma.code`<Text${props}${tone ? ` tone="${tone}"` : ""}>
  ${text}
</Text>`,
  imports: ['import { Text } from "@albertcss/components"'],
  id: "text",
  metadata: { nestable: true },
};
