// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=230-174
// source=packages/components/src/components/List.tsx
// component=List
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

const kind = instance.getEnum("Kind", {
  bulleted: "bulleted",
  numbered: "numbered",
  none: "none",
  inline: "inline",
  divided: "divided",
});
// The element's own marker (disc for ul, decimal for ol) is left out, as in the stories.
const marker = instance.getEnum("Marker", {
  disc: "",
  circle: ' marker="circle"',
  square: ' marker="square"',
  decimal: "",
  alpha: ' marker="alpha"',
  roman: ' marker="roman"',
  none: "",
});
const props =
  kind === "numbered"
    ? ` as="ol"${marker}`
    : kind === "none"
      ? ' marker="none"'
      : kind === "inline" || kind === "divided"
        ? ` variant="${kind}"`
        : marker;

const items = [1, 2, 3].map(
  (i) => `<li>${child(instance.getString(`Item ${i} text`))}</li>`,
);

export default {
  example: figma.code`<List${props}>
  ${items.join("\n  ")}
</List>`,
  imports: ['import { List } from "@albertcss/components"'],
  id: "list",
  metadata: { nestable: true },
};
