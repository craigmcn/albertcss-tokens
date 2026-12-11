import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Badge, type BadgeVariant } from "./Badge";
import { Button } from "./Button";
import { Heading } from "./Heading";

const variants: BadgeVariant[] = [
  "default",
  "primary",
  "secondary",
  "success",
  "danger",
  "warning",
  "info",
  "light",
  "dark",
];

const meta: Meta<typeof Badge> = {
  title: "Components/Badge",
  component: Badge,
  argTypes: {
    variant: { control: "select", options: variants },
  },
  args: { children: "Badge" },
};

export default meta;
type Story = StoryObj<typeof Badge>;

const px = (el: Element) => parseFloat(getComputedStyle(el).fontSize);

export const Default: Story = {
  play: async ({ canvas }) => {
    const badge = canvas.getByText("Badge");
    await expect(badge.tagName).toBe("SPAN");
    await expect(badge).toHaveClass("badge", "badge--default");
    await expect(badge).not.toHaveClass("badge--pill");
  },
};

export const Primary: Story = { args: { variant: "primary" } };
export const Secondary: Story = { args: { variant: "secondary" } };
export const Success: Story = { args: { variant: "success" } };
export const Danger: Story = { args: { variant: "danger" } };
export const Warning: Story = { args: { variant: "warning" } };
export const Info: Story = { args: { variant: "info" } };
export const Light: Story = { args: { variant: "light" } };
export const Dark: Story = { args: { variant: "dark" } };

export const Pill: Story = {
  args: { variant: "primary", pill: true },
  play: async ({ canvas }) => {
    const badge = canvas.getByText("Badge");
    await expect(badge).toHaveClass("badge--pill");
    await expect(parseFloat(getComputedStyle(badge).borderTopLeftRadius)).toBe(
      800,
    );
    await expect(getComputedStyle(badge).paddingInlineStart).toBe("8.4px");
  },
};

// 0.875em of the parent, so the badge grows with a heading.
export const InHeading: Story = {
  render: (args) => (
    <>
      <Heading level={3}>
        In a heading <Badge {...args}>New</Badge>
      </Heading>
      <p>
        In body text <Badge {...args}>New</Badge>
      </p>
    </>
  ),
  args: { variant: "primary" },
  play: async ({ canvas }) => {
    const [inHeading, inText] = canvas.getAllByText("New");
    await expect(px(inText)).toBe(14);
    await expect(px(inHeading)).toBeCloseTo(
      px(inHeading.parentElement!) * 0.875,
    );
  },
};

// Nothing to show, so nothing is drawn: a count of zero rendered as "".
export const Empty: Story = {
  render: (args) => (
    <p>
      Unread messages <Badge {...args} data-testid="empty" />
    </p>
  ),
  args: { variant: "danger", pill: true, children: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByTestId("empty")).not.toBeVisible();
  },
};

// A bare count needs words beside it to say what it counts.
export const Count: Story = {
  render: (args) => (
    <p>
      Unread messages <Badge {...args}>4</Badge>
    </p>
  ),
  args: { variant: "danger", pill: true },
};

// Button is inline-flex, which drops the space before the badge, so the badge
// takes a margin, as albertcss's example does with its ms-1 utility.
const gap = { marginInlineStart: "0.5em" };

export const InButton: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "1rem" }}>
      <Button variant="primary">
        Notifications
        <Badge {...args} style={gap}>
          12
        </Badge>
      </Button>
      <Button>
        Alerts
        <Badge {...args} variant="danger" pill style={gap}>
          3
        </Badge>
      </Button>
    </div>
  ),
  args: { variant: "light" },
};

export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem" }}>
      {[false, true].map((pill) => (
        <div
          key={String(pill)}
          style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}
        >
          {variants.map((v) => (
            <Badge key={v} {...args} variant={v} pill={pill}>
              {v[0].toUpperCase() + v.slice(1)}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    // Every variant has its own fill, text unlike its fill, and 14px in body
    // text; light and dark swap, so their text colours differ too.
    const fills = new Set<string>();
    const text: Record<string, string> = {};
    for (const v of variants) {
      const [square, pill] = canvas.getAllByText(
        v[0].toUpperCase() + v.slice(1),
      );
      const style = getComputedStyle(square);
      fills.add(style.backgroundColor);
      text[v] = style.color;
      await expect(style.color).not.toBe(style.backgroundColor);
      await expect(px(square)).toBe(14);
      await expect(getComputedStyle(pill).backgroundColor).toBe(
        getComputedStyle(square).backgroundColor,
      );
    }
    await expect(fills.size).toBe(variants.length);
    await expect(text.light).not.toBe(text.dark);
  },
};
