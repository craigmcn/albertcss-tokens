// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=134-355
// source=packages/components/src/components/Icon.tsx
// component=Icon
import figma from "figma";
const instance = figma.selectedInstance;

const size = instance.getEnum("Size", {
  "2xs": "2xs",
  xs: "xs",
  sm: "sm",
  base: "base",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
});
const fixedWidth = instance.getEnum("Width", { auto: false, fixed: true });
const glyph = instance.getSlot("Glyph");

// Icon ships no glyphs, and a drawn glyph in the slot has no code of its own,
// so an empty result becomes a comment to replace with the real SVG. base is
// no prop (the icon follows its text), so it's left out, as are defaults.
export default {
  example: figma.code`<Icon${size !== "base" ? ` size="${size}"` : ""}${fixedWidth ? " fixedWidth" : ""}>
  ${glyph && glyph.length ? glyph : "{/* your icon's SVG */}"}
</Icon>`,
  imports: ['import { Icon } from "@albertcss/components"'],
  id: "icon",
  metadata: { nestable: true },
};
