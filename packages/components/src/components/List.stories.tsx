import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { DescriptionList, List, type ListMarker } from "./List";

const items = ["Flour", "Water", "Salt"].map((item) => (
  <li key={item}>{item}</li>
));

const meta: Meta<typeof List> = {
  title: "Components/List",
  component: List,
  argTypes: {
    as: { control: "inline-radio", options: ["ul", "ol"] },
    marker: {
      control: "select",
      options: [
        undefined,
        "disc",
        "circle",
        "square",
        "decimal",
        "alpha",
        "roman",
        "none",
      ],
    },
    variant: {
      control: "inline-radio",
      options: ["default", "inline", "divided"],
    },
  },
  args: { children: items },
};

export default meta;
type Story = StoryObj<typeof List>;

const marker = (el: Element) => getComputedStyle(el).listStyleType;

// A bulleted list, indented 1.1em with 0.3em below each item.
export const Default: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(list.tagName).toBe("UL");
    await expect(marker(list)).toBe("disc");
    await expect(list).not.toHaveAttribute("role");
  },
};

export const Numbered: Story = {
  args: { as: "ol" },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(list.tagName).toBe("OL");
    await expect(marker(list)).toBe("decimal");
  },
};

const markers: [ListMarker, "ul" | "ol", string][] = [
  ["disc", "ul", "disc"],
  ["circle", "ul", "circle"],
  ["square", "ul", "square"],
  ["decimal", "ol", "decimal"],
  ["alpha", "ol", "lower-alpha"],
  ["roman", "ol", "lower-roman"],
];

// Every marker; alpha and roman are lower case, as in albertcss.
export const Markers: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
      {markers.map(([m, as]) => (
        <List key={m} as={as} marker={m} aria-label={m}>
          {items}
        </List>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [m, , css] of markers)
      await expect(marker(canvas.getByRole("list", { name: m }))).toBe(css);
  },
};

// No markers or indent; role="list" keeps the semantics Safari drops.
export const NoMarker: Story = {
  args: { marker: "none" },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(marker(list)).toBe("none");
    await expect(list).toHaveAttribute("role", "list");
    await expect(getComputedStyle(list).paddingInlineStart).toBe("0px");
  },
};

// Items in a row that wraps, spacing.4 apart.
export const Inline: Story = {
  args: {
    variant: "inline",
    children: ["Home", "Docs", "Components", "Tokens", "Changelog"].map(
      (item) => <li key={item}>{item}</li>,
    ),
  },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(list).toHaveAttribute("role", "list");
    const [first, second] = canvas.getAllByRole("listitem");
    await expect(second.getBoundingClientRect().top).toBe(
      first.getBoundingClientRect().top,
    );
  },
};

// A marker is ignored on an inline or divided list.
export const InlineIgnoresMarker: Story = {
  args: { variant: "inline", marker: "square" },
  play: async ({ canvas }) => {
    await expect(marker(canvas.getByRole("list"))).toBe("none");
  },
};

// A border-default line between items, none at the list's edges.
export const Divided: Story = {
  args: { variant: "divided" },
  play: async ({ canvas }) => {
    const [first, second] = canvas.getAllByRole("listitem");
    await expect(getComputedStyle(first).borderTopStyle).toBe("none");
    await expect(getComputedStyle(second).borderTopStyle).toBe("solid");
    // A probe resolves the token to the same colour format as the border.
    const probe = document.createElement("span");
    probe.style.color = "var(--color-semantic-border-default)";
    first.append(probe);
    const expected = getComputedStyle(probe).color;
    probe.remove();
    await expect(getComputedStyle(second).borderTopColor).toBe(expected);
  },
};

// A nested list indents 2em and has 0.5em below it. The browser gives a nested
// ul circles, so an explicit marker="disc" has to be a class to win.
export const Nested: Story = {
  render: () => (
    <List>
      <li>Dough</li>
      <li>
        Toppings
        <List marker="disc" data-testid="inner">
          <li>Tomato</li>
          <li>Cheese</li>
        </List>
      </li>
      <li>Oven</li>
    </List>
  ),
  play: async ({ canvas }) => {
    const inner = canvas.getByTestId("inner");
    await expect(marker(inner)).toBe("disc");
    await expect(getComputedStyle(inner).paddingInlineStart).toBe("32px");
    await expect(getComputedStyle(inner).marginBottom).toBe("8px");
  },
};

// start and reversed pass through to an ol.
export const StartAndReversed: Story = {
  args: { as: "ol", start: 3, reversed: true },
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(list).toHaveAttribute("start", "3");
    await expect(list).toHaveAttribute("reversed");
  },
};

// The markers move to the right in right-to-left text.
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" lang="ar">
      <List {...args}>
        <li>طحين</li>
        <li>ماء</li>
        <li>ملح</li>
      </List>
    </div>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list");
    await expect(getComputedStyle(list).paddingRight).not.toBe("0px");
    await expect(getComputedStyle(list).paddingLeft).toBe("0px");
  },
};

// Terms in semibold, each description below its term.
export const Description: StoryObj<typeof DescriptionList> = {
  render: () => (
    <DescriptionList>
      <dt>Token</dt>
      <dd>A named design value, such as a colour or a spacing step.</dd>
      <dt>Semantic token</dt>
      <dd>A token named for its use, which points at a primitive.</dd>
    </DescriptionList>
  ),
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByText("Token")).fontWeight).toBe(
      "600",
    );
  },
};
