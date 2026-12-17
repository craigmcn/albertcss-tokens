import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import landscape from "../story-assets/landscape.svg";
import square from "../story-assets/square.svg";
import { Image, type ImageRatio } from "./Image";

const ratios: ImageRatio[] = ["1x1", "4x3", "3x2", "16x9", "21x9", "9x16"];

const meta: Meta<typeof Image> = {
  title: "Components/Image",
  component: Image,
  argTypes: {
    shape: { control: "select", options: [undefined, "rounded", "round"] },
    ratio: { control: "select", options: [undefined, ...ratios] },
  },
  args: {
    src: landscape,
    alt: "Green hills under a blue sky",
    width: 640,
    height: 400,
  },
  // Narrower than the image, so every story also shows it scaling down;
  // a story's own decorators add to these, so the gallery opts out instead.
  decorators: [
    (Story, { parameters }) =>
      parameters.fullWidth ? (
        <Story />
      ) : (
        <div style={{ maxWidth: 320 }}>
          <Story />
        </div>
      ),
  ],
};

export default meta;
type Story = StoryObj<typeof Image>;

const css = (el: Element) => getComputedStyle(el);
const box = (el: Element) => el.getBoundingClientRect();
// The nearest data-theme (the toolbar's Theme), else the OS, as the CSS does.
const dark = (el: Element) => {
  const theme = el.closest("[data-theme]")?.getAttribute("data-theme");
  return theme
    ? theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
};
// semantic.image.border as the story resolves it, so a retuned grey needs no
// test change: a probe beside the image takes the same variable.
const borderColour = (el: Element) => {
  const probe = document.createElement("div");
  probe.style.color = "var(--color-semantic-image-border)";
  el.parentElement!.append(probe);
  const colour = css(probe).color;
  probe.remove();
  return colour;
};

export const Default: Story = {
  play: async ({ canvas }) => {
    const img = canvas.getByRole("img", {
      name: "Green hills under a blue sky",
    });
    await expect(img).toHaveClass("img");
    await expect(css(img).display).toBe("block");
    // 640 × 400 scaled into 320px, keeping its ratio.
    await expect(box(img).width).toBe(320);
    await expect(box(img).height).toBe(200);
    await expect(css(img).borderStyle).toBe("none");
    await expect(css(img).paddingTop).toBe("0px");
  },
};

export const Decorative: Story = {
  args: { alt: "" },
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector("img")!;
    await expect(img).toHaveAttribute("alt", "");
  },
};

// A logo sized by its height alone keeps that height (the width follows).
export const HeightOnly: Story = {
  args: { width: undefined, height: 48, dim: false },
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector("img")!;
    await expect(box(img).height).toBe(48);
    await expect(box(img).width).toBeCloseTo(48 * (640 / 400), 0);
  },
};

export const Thumbnail: Story = {
  args: { thumbnail: true },
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector("img")!;
    // The frame fits inside the 320px container, not around it.
    await expect(box(img).width).toBe(320);
    const s = css(img);
    await expect(s.borderTopWidth).toBe("1px");
    await expect(s.borderTopStyle).toBe("solid");
    await expect(s.borderTopColor).toBe(borderColour(img));
    await expect(s.paddingTop).toBe("4px");
    await expect(s.borderTopLeftRadius).toBe("2px");
    await expect(s.backgroundColor).toBe(css(document.body).backgroundColor);
  },
};

export const Padded: Story = {
  args: { padded: true },
  play: async ({ canvasElement }) => {
    const s = css(canvasElement.querySelector("img")!);
    await expect(s.paddingTop).toBe("4px");
    await expect(s.borderStyle).toBe("none");
    await expect(s.backgroundColor).toBe(css(document.body).backgroundColor);
  },
};

export const Bordered: Story = {
  args: { bordered: true },
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector("img")!;
    const s = css(img);
    await expect(s.borderTopWidth).toBe("1px");
    await expect(s.borderTopColor).toBe(borderColour(img));
    await expect(s.paddingTop).toBe("0px");
    await expect(s.borderTopLeftRadius).toBe("0px");
  },
};

export const Rounded: Story = {
  args: { shape: "rounded" },
  play: async ({ canvasElement }) => {
    const s = css(canvasElement.querySelector("img")!);
    await expect(s.borderTopLeftRadius).toBe("8px");
  },
};

export const Round: Story = {
  args: {
    shape: "round",
    src: square,
    alt: "A portrait silhouette",
    width: 200,
    height: 200,
  },
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector("img")!;
    await expect(css(img).borderTopLeftRadius).toBe("50%");
    await expect(css(img).objectFit).toBe("contain");
    await expect(box(img).width).toBe(box(img).height);
  },
};

// albertcss's demo pairs: a shape replaces the thumbnail's small radius.
export const RoundThumbnail: Story = {
  args: { ...Round.args, thumbnail: true },
  play: async ({ canvasElement }) => {
    const s = css(canvasElement.querySelector("img")!);
    await expect(s.borderTopLeftRadius).toBe("50%");
    await expect(s.borderTopWidth).toBe("1px");
    await expect(s.paddingTop).toBe("4px");
  },
};

export const RoundPadded: Story = {
  args: { ...Round.args, padded: true },
};

export const RoundedBordered: Story = {
  args: { shape: "rounded", bordered: true },
};

// Each ratio crops the same landscape image to fill its box.
export const Ratios: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {ratios.map((ratio) => (
        <Image
          key={ratio}
          {...args}
          ratio={ratio}
          alt={`Hills, ${ratio}`}
          style={ratio === "9x16" ? { width: 160 } : undefined}
        />
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const ratio of ratios) {
      const img = canvas.getByRole("img", { name: `Hills, ${ratio}` });
      const [w, h] = ratio.split("x").map(Number);
      await expect(css(img).objectFit).toBe("cover");
      await expect(box(img).width / box(img).height).toBeCloseTo(w / h, 1);
    }
  },
};

// Round with 1x1 crops a non-square image to a circle; on its own, round
// would show the whole image as an ellipse.
export const RoundCrop: Story = {
  args: { shape: "round", ratio: "1x1", style: { width: 200 } },
  play: async ({ canvasElement }) => {
    const img = canvasElement.querySelector("img")!;
    await expect(css(img).objectFit).toBe("cover");
    await expect(box(img).width).toBe(200);
    await expect(box(img).height).toBe(200);
  },
};

// Pick Dark in the toolbar's Theme (or set the OS to dark) to see the
// difference. The dim follows data-theme, else prefers-color-scheme.
export const DarkModeDim: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      <Image {...args} alt="Dimmed in dark mode" />
      <Image {...args} alt="Never dimmed" dim={false} />
    </div>
  ),
  play: async ({ canvas }) => {
    const dimmed = canvas.getByRole("img", { name: "Dimmed in dark mode" });
    const exact = canvas.getByRole("img", { name: "Never dimmed" });
    await expect(css(dimmed).filter).toBe(
      dark(dimmed) ? "brightness(0.8) contrast(1.2)" : "none",
    );
    await expect(css(exact).filter).toBe("none");
  },
};

export const AllExamples: Story = {
  parameters: { fullWidth: true },
  render: () => {
    const sq = { src: square, width: 120, height: 120 };
    const wide = { src: landscape, width: 192, height: 120 };
    return (
      <div
        style={{
          alignItems: "start",
          display: "flex",
          flexWrap: "wrap",
          gap: "1.5rem",
        }}
      >
        <Image {...wide} alt="Plain" />
        <Image {...wide} alt="Thumbnail" thumbnail />
        <Image {...wide} alt="Rounded" shape="rounded" />
        <Image {...wide} alt="Rounded and bordered" shape="rounded" bordered />
        <Image {...sq} alt="Round" shape="round" />
        <Image {...sq} alt="Round and padded" shape="round" padded />
        <Image {...sq} alt="Round thumbnail" shape="round" thumbnail />
        <Image
          {...wide}
          alt="Cropped to 1x1, round"
          shape="round"
          ratio="1x1"
          style={{ width: 120 }}
        />
        <Image {...wide} alt="Cropped to 16x9" ratio="16x9" />
      </div>
    );
  },
};
