import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Heading } from "./Heading";
import { Link } from "./Link";

// A path nobody has opened, so the link draws unvisited. The story's own URL
// is in history, so linking to it draws the visited colour.
const unvisited = "/albertcss-never-visited";
const visited = () => window.location.href;

const meta: Meta<typeof Link> = {
  title: "Components/Link",
  component: Link,
  argTypes: {
    variant: { control: "select", options: ["default", "inherit"] },
  },
  args: { children: "migration guide", href: unvisited },
  render: (args) => (
    <p>
      Read the <Link {...args} /> before you upgrade.
    </p>
  ),
};

export default meta;
type Story = StoryObj<typeof Link>;

const style = (el: Element) => getComputedStyle(el);

export const Default: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link");
    await expect(link.tagName).toBe("A");
    await expect(link).toHaveClass("link");
    await expect(link).not.toHaveClass("link--inherit");
    await expect(link).not.toHaveClass("link--permanent");
    // Colour alone is under 3:1 against body text, so the underline stays.
    await expect(style(link).textDecorationLine).toBe("underline");
    await expect(style(link).color).not.toBe(style(link.parentElement!).color);
  },
};

// The browser hides :visited from scripts, so the colour is checked by eye.
export const Visited: Story = {
  render: (args) => (
    <p>
      Read the <Link {...args} href={visited()} /> before you upgrade.
    </p>
  ),
};

// Visited, but keeps the unvisited colour.
export const Permanent: Story = {
  render: (args) => (
    <p>
      <Link {...args} href={visited()} permanent>
        Back to top
      </Link>
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link")).toHaveClass("link--permanent");
  },
};

// The whole heading is the link, so it takes the heading's colour and only
// shows an underline on hover.
export const Inherit: Story = {
  render: (args) => (
    <Heading level={3}>
      <Link {...args} variant="inherit">
        Release notes
      </Link>
    </Heading>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link");
    await expect(link).toHaveClass("link--inherit");
    await expect(style(link).textDecorationLine).toBe("none");
    await expect(style(link).color).toBe(style(link.parentElement!).color);
  },
};

// The ring is :focus-visible, so a mouse click shows none; that needs real
// input, so it's checked by hand. Enter follows the link natively.
export const KeyboardFocus: Story = {
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link");
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(style(link).boxShadow).not.toBe("none");
    await expect(style(link).outlineStyle).toBe("solid");
  },
};

// A link that wraps gets a whole ring on each line (box-decoration-break).
export const Wrapped: Story = {
  render: (args) => (
    <p style={{ maxWidth: "16rem" }}>
      See <Link {...args}>the full guide to moving from albertcss 0.18</Link>{" "}
      for details.
    </p>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link");
    await userEvent.tab();
    await expect(link.getClientRects().length).toBeGreaterThan(1);
    await expect(style(link).boxDecorationBreak).toBe("clone");
  },
};

// A bare `a` reset, as Tailwind's preflight and many others ship, mustn't
// take the underline or colour: Link sets both rather than relying on defaults.
export const WithReset: Story = {
  render: (args) => (
    <>
      <style>{"a { color: inherit; text-decoration: none; }"}</style>
      <p>
        Read the <Link {...args} /> before you upgrade.
      </p>
    </>
  ),
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link");
    await expect(style(link).textDecorationLine).toBe("underline");
    await expect(style(link).color).not.toBe(style(link.parentElement!).color);
  },
};

export const AllStates: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <p style={{ margin: 0 }}>
        Default: <Link {...args}>unvisited link</Link>
      </p>
      <p style={{ margin: 0 }}>
        Visited:{" "}
        <Link {...args} href={visited()}>
          visited link
        </Link>
      </p>
      <p style={{ margin: 0 }}>
        Permanent:{" "}
        <Link {...args} href={visited()} permanent>
          visited, permanent
        </Link>
      </p>
      <Heading level={3} style={{ margin: 0 }}>
        <Link {...args} variant="inherit">
          Heading link
        </Link>
      </Heading>
      <Heading level={3} style={{ margin: 0 }}>
        <Link {...args} href={visited()} variant="inherit">
          Visited heading link
        </Link>
      </Heading>
    </div>
  ),
};
