import type { Meta, StoryObj } from "@storybook/react-vite";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import {
  faCheck,
  faEnvelope,
  faGear,
  faTriangleExclamation,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { expect } from "storybook/test";
import { Button } from "./Button";
import { Heading } from "./Heading";
import { Icon, type IconSize } from "./Icon";
import { Link } from "./Link";

// As the apps load it: Font Awesome's CSS from its stylesheet, not injected
// at runtime, so a strict CSP needs no 'unsafe-inline'.
config.autoAddCss = false;

const meta: Meta<typeof Icon> = {
  title: "Components/Icon",
  component: Icon,
  argTypes: {
    size: {
      control: "select",
      options: [undefined, "2xs", "xs", "sm", "lg", "xl", "2xl"],
    },
  },
  args: { children: <FontAwesomeIcon icon={faCheck} /> },
  render: (args) => (
    <p>
      <Icon {...args} /> Saved
    </p>
  ),
};

export default meta;
type Story = StoryObj<typeof Icon>;

const box = (el: Element) => el.getBoundingClientRect();
const px = (el: Element) => parseFloat(getComputedStyle(el).fontSize);

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector(".icon")!;
    await expect(icon).toHaveAttribute("aria-hidden", "true");
    await expect(icon).not.toHaveAttribute("role");
    await expect(box(icon).height).toBe(px(icon));
    await expect(parseFloat(getComputedStyle(icon).verticalAlign)).toBeCloseTo(
      px(icon) * -0.125,
      1,
    );
    // The glyph's own width (a check is 448/512 of its height), not Font
    // Awesome's 1.25em default.
    await expect(box(icon).width).toBeCloseTo(px(icon) * (448 / 512), 0);
  },
};

// A meaningful icon on its own is named; a decorative one is hidden.
export const Labelled: Story = {
  args: {
    label: "Warning",
    children: <FontAwesomeIcon icon={faTriangleExclamation} />,
  },
  render: (args) => (
    <>
      <p>
        <Icon {...args} /> Disk almost full
      </p>
      <p>
        <Icon aria-label="Account">
          <FontAwesomeIcon icon={faUser} />
        </Icon>{" "}
        aria-label works as label does
      </p>
    </>
  ),
  play: async ({ canvas }) => {
    const icon = canvas.getByRole("img", { name: "Warning" });
    await expect(icon).not.toHaveAttribute("aria-hidden");
    const viaAria = canvas.getByRole("img", { name: "Account" });
    await expect(viaAria).not.toHaveAttribute("aria-hidden");
  },
};

const column = [
  { icon: faEnvelope, label: "Messages" },
  { icon: faUser, label: "Profile" },
  { icon: faGear, label: "Settings" },
  { icon: faTriangleExclamation, label: "Alerts" },
];

// Glyphs of different widths line up in a 1.25em column.
export const FixedWidth: Story = {
  render: () => (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {column.map(({ icon, label }) => (
        <li key={label}>
          <Icon fixedWidth>
            <FontAwesomeIcon icon={icon} />
          </Icon>{" "}
          {label}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const icons = [...canvasElement.querySelectorAll(".icon--fw")];
    await expect(icons).toHaveLength(4);
    for (const icon of icons)
      await expect(box(icon).width).toBe(px(icon) * 1.25);
    // The glyph is centred in its box.
    const [envelope] = icons;
    const svg = envelope.querySelector("svg")!;
    const gap = box(svg).left - box(envelope).left;
    await expect(gap).toBeCloseTo(box(envelope).right - box(svg).right, 0);
  },
};

// Font Awesome's relative sizes: a share of the text's size, each nudged so
// it centres on the line. Unset is 1em.
const sizes: [IconSize, number, number][] = [
  ["2xs", 10 / 16, 0.1],
  ["xs", 12 / 16, 0],
  ["sm", 14 / 16, -0.0714],
  ["lg", 20 / 16, -0.2],
  ["xl", 24 / 16, -0.25],
  ["2xl", 32 / 16, -0.3125],
];

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      {sizes.map(([size]) => (
        <p key={size} style={{ margin: 0 }}>
          <Icon size={size} data-size={size}>
            <FontAwesomeIcon icon={faGear} />
          </Icon>{" "}
          {size}
        </p>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const [size, ratio, nudge] of sizes) {
      const icon = canvasElement.querySelector(`[data-size="${size}"]`)!;
      await expect(icon).toHaveClass(`icon--${size}`);
      const text = px(icon.parentElement!);
      await expect(box(icon).height).toBeCloseTo(text * ratio, 1);
      await expect(
        parseFloat(getComputedStyle(icon).verticalAlign),
      ).toBeCloseTo(text * ratio * nudge, 1);
    }
  },
};

// 1em of whatever it sits in.
export const InHeading: Story = {
  render: (args) => (
    <Heading level={2}>
      <Icon {...args}>
        <FontAwesomeIcon icon={faGear} />
      </Icon>{" "}
      Settings
    </Heading>
  ),
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector(".icon")!;
    await expect(box(icon).height).toBe(px(icon.parentElement!));
  },
};

// The icon takes its parent's colour through currentColor, hover included.
// Button is inline-flex, which drops the space after the icon, so it takes a
// margin until #115 gives Button a gap.
const gap = { marginInlineEnd: "0.5em" };

export const InButtonAndLink: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
      <Button variant="primary">
        <Icon style={gap}>
          <FontAwesomeIcon icon={faEnvelope} />
        </Icon>
        Send
      </Button>
      <Link href="/albertcss-never-visited">
        <Icon style={gap}>
          <FontAwesomeIcon icon={faUser} />
        </Icon>
        Profile
      </Link>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const el of [canvas.getByRole("button"), canvas.getByRole("link")]) {
      const svg = el.querySelector("svg")!;
      await expect(getComputedStyle(svg).color).toBe(
        getComputedStyle(el).color,
      );
    }
  },
};

// Any SVG works, not just Font Awesome's: this one is written by hand, with
// a stroke and no fill, which Icon leaves alone.
export const HandWrittenSvg: Story = {
  args: {
    children: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>
    ),
  },
  render: (args) => (
    <p>
      <Icon {...args} /> Pending
    </p>
  ),
  play: async ({ canvasElement }) => {
    const icon = canvasElement.querySelector(".icon")!;
    await expect(box(icon).width).toBe(px(icon));
    const svg = icon.querySelector("svg")!;
    await expect(getComputedStyle(svg).fill).toBe("none");
  },
};

// Outside React, albertcss's markup puts the class on the <svg> itself.
export const ClassOnSvg: Story = {
  render: () => (
    <p>
      <svg
        className="icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 3" />
      </svg>{" "}
      Pending
      <br />
      <FontAwesomeIcon icon={faCheck} className="icon" /> On a Font Awesome svg
    </p>
  ),
  play: async ({ canvasElement }) => {
    const [icon, fa] = canvasElement.querySelectorAll("svg.icon");
    await expect(box(icon).height).toBe(px(icon));
    await expect(box(icon).width).toBe(px(icon));
    // Font Awesome's width rule loaded after Icon.css must still lose.
    const late = document.createElement("style");
    late.textContent = ".svg-inline--fa { width: 1.25em; }";
    document.head.append(late);
    try {
      await expect(box(fa).width).toBeCloseTo(px(fa) * (448 / 512), 0);
    } finally {
      late.remove();
    }
  },
};

// Two ways to name an icon-only button: label the icon, or label the
// button and leave the icon decorative.
export const IconOnlyButton: Story = {
  render: () => (
    <p style={{ display: "flex", gap: "0.5rem" }}>
      <Button>
        <Icon label="Settings">
          <FontAwesomeIcon icon={faGear} />
        </Icon>
      </Button>
      <Button aria-label="Messages">
        <Icon>
          <FontAwesomeIcon icon={faEnvelope} />
        </Icon>
      </Button>
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Settings" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Messages" }),
    ).toBeVisible();
  },
};

export const AllExamples: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <p style={{ margin: 0 }}>
        <Icon>
          <FontAwesomeIcon icon={faCheck} />
        </Icon>{" "}
        Decorative, beside its words
      </p>
      <p style={{ margin: 0 }}>
        <Icon label="Warning">
          <FontAwesomeIcon icon={faTriangleExclamation} />
        </Icon>{" "}
        Labelled
      </p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {column.map(({ icon, label }) => (
          <li key={label}>
            <Icon fixedWidth>
              <FontAwesomeIcon icon={icon} />
            </Icon>{" "}
            {label} (fixed width)
          </li>
        ))}
      </ul>
      <p style={{ margin: 0 }}>
        {sizes.map(([size]) => (
          <Icon key={size} size={size} style={{ marginInlineEnd: "0.5em" }}>
            <FontAwesomeIcon icon={faGear} />
          </Icon>
        ))}
        2xs to 2xl
      </p>
      <Heading level={3} style={{ margin: 0 }}>
        <Icon>
          <FontAwesomeIcon icon={faGear} />
        </Icon>{" "}
        In a heading
      </Heading>
    </div>
  ),
};
