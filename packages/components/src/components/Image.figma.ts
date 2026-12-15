// url=https://www.figma.com/design/AFRRHGW4oCKhOFhPf3logt/AlbertCSS-Library?node-id=151-99
// source=packages/components/src/components/Image.tsx
// component=Image
import figma from "figma";
const instance = figma.selectedInstance;

// Figma's round crops to a circle, which in code is round with ratio 1x1;
// plain round would show a non-square image whole.
const shape = instance.getEnum("Shape", {
  square: "",
  rounded: ' shape="rounded"',
  round: ' shape="round" ratio="1x1"',
});
const frame = instance.getEnum("Frame", {
  none: "",
  padded: " padded",
  bordered: " bordered",
  thumbnail: " thumbnail",
});

// Figma's image fill has no URL or description, so src and alt are
// placeholders to replace; alt is required.
export default {
  example: figma.code`<Image src="/path/to/image.jpg" alt="Describe the image"${frame}${shape} />`,
  imports: ['import { Image } from "@albertcss/components"'],
  id: "image",
  metadata: { nestable: true },
};
