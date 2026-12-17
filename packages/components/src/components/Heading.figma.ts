// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=50-83
// source=packages/components/src/components/Heading.tsx
// component=Heading
import figma from "figma";
const instance = figma.selectedInstance;

const level = instance.getEnum("Level", {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
});
// Escaped so a brace, angle bracket or entity can't break the JSX child.
const text = instance
  .getString("Heading text")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/{/g, "&#123;")
  .replace(/}/g, "&#125;");

export default {
  example: figma.code`<Heading${level !== "2" ? ` level={${level}}` : ""}>
  ${text}
</Heading>`,
  imports: ['import { Heading } from "@albertcss/components"'],
  id: "heading",
  metadata: { nestable: true },
};
