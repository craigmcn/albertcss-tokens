// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=33-166
// source=packages/components/src/components/Card.tsx
// component=Card
import figma from "figma";
const instance = figma.selectedInstance;

const variant = instance.getEnum("Variant", {
  default: "default",
  primary: "primary",
  secondary: "secondary",
  danger: "danger",
  info: "info",
  success: "success",
  warning: "warning",
});
const titleKind = instance.getEnum("Title", {
  text: "text",
  heading: "heading",
  none: "none",
});
// Escaped so a quote or entity can't break the title attribute, and a brace,
// angle bracket or entity can't break a JSX child.
const child = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/{/g, "&#123;")
    .replace(/}/g, "&#125;");
const titleRaw = instance.getString("Title text");
const titleAttr = titleRaw.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const body = child(instance.getString("Body text"));

// Card renders its title as given; the heading variant stands for a title
// wrapped in a heading, which picks up Card.css's larger title size.
const title =
  titleKind === "text"
    ? ` title="${titleAttr}"`
    : titleKind === "heading"
      ? ` title={<h2>${child(titleRaw)}</h2>}`
      : "";

export default {
  example: figma.code`<Card${variant !== "default" ? ` variant="${variant}"` : ""}${title}>
  ${body}
</Card>`,
  imports: ['import { Card } from "@albertcss/components"'],
  id: "card",
  metadata: { nestable: true },
};
