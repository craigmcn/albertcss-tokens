// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=230-175
// source=packages/components/src/components/List.tsx
// component=DescriptionList
import figma from "figma";
const instance = figma.selectedInstance;

// Escaped for a JSX child.
const child = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/{/g, "&#123;")
    .replace(/}/g, "&#125;");

const pairs = [1, 2].map(
  (i) =>
    `<dt>${child(instance.getString(`Term ${i} text`))}</dt>\n  <dd>${child(instance.getString(`Description ${i} text`))}</dd>`,
);

export default {
  example: figma.code`<DescriptionList>
  ${pairs.join("\n  ")}
</DescriptionList>`,
  imports: ['import { DescriptionList } from "@albertcss/components"'],
  id: "description-list",
  metadata: { nestable: true },
};
