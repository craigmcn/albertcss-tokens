import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import { ButtonGroup, ButtonGroupOption } from "./ButtonGroup";

const variants: ButtonVariant[] = [
  "default",
  "primary",
  "secondary",
  "danger",
  "info",
  "success",
  "warning",
];

const radius = (el: Element) => {
  const s = getComputedStyle(el);
  return [
    s.borderStartStartRadius,
    s.borderStartEndRadius,
    s.borderEndEndRadius,
    s.borderEndStartRadius,
  ];
};

const buttons = (variant: ButtonVariant = "default", size?: ButtonSize) => (
  <ButtonGroup aria-label="Text style">
    {["Bold", "Italic", "Underline"].map((label) => (
      <Button key={label} variant={variant} size={size}>
        {label}
      </Button>
    ))}
  </ButtonGroup>
);

const alignment = (
  variant: ButtonVariant = "primary",
  size?: ButtonSize,
  name = "align",
) => (
  <ButtonGroup type="radiogroup" aria-label="Alignment">
    {["Left", "Centre", "Right"].map((label) => (
      <ButtonGroupOption
        key={label}
        name={name}
        value={label.toLowerCase()}
        variant={variant}
        size={size}
        defaultChecked={label === "Left"}
      >
        {label}
      </ButtonGroupOption>
    ))}
  </ButtonGroup>
);

const meta: Meta<typeof ButtonGroup> = {
  title: "Components/Button group",
  component: ButtonGroup,
  args: { "aria-label": "Text style" },
};

export default meta;
type Story = StoryObj<typeof ButtonGroup>;

// One row, borders overlapping into one line, square inner corners. It renders
// from args, so the docs page's Controls change it.
export const Default: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      {["Bold", "Italic", "Underline"].map((label) => (
        <Button key={label}>{label}</Button>
      ))}
    </ButtonGroup>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Text style" }),
    ).toBeVisible();
    const [first, middle, last] = canvas.getAllByRole("button");
    await expect(middle.getBoundingClientRect().left).toBe(
      first.getBoundingClientRect().right - 1,
    );
    const r = radius(first)[0];
    await expect(r).not.toBe("0px");
    await expect(radius(first)).toEqual([r, "0px", "0px", r]);
    await expect(radius(middle)).toEqual(["0px", "0px", "0px", "0px"]);
    await expect(radius(last)).toEqual(["0px", r, r, "0px"]);
  },
};

export const Primary: Story = { render: () => buttons("primary") };
export const Small: Story = { render: () => buttons("default", "sm") };
export const Large: Story = { render: () => buttons("default", "lg") };

// A disabled button keeps its place and its share of the border.
export const WithDisabledButton: Story = {
  render: () => (
    <ButtonGroup aria-label="History">
      <Button>Undo</Button>
      <Button disabled>Redo</Button>
    </ButtonGroup>
  ),
};

export const AllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {variants.map((variant) => (
        <div key={variant}>{buttons(variant)}</div>
      ))}
    </div>
  ),
};

// Radios drawn as buttons: the chosen one is filled, and clicking a label chooses it.
export const Segmented: Story = {
  render: () => alignment(),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("radiogroup", { name: "Alignment" }),
    ).toBeVisible();
    const left = canvas.getByRole("radio", { name: "Left" });
    const right = canvas.getByRole("radio", { name: "Right" });
    await expect(left).toBeChecked();
    const label = (name: string) => canvas.getByText(name);
    const unchosen = getComputedStyle(label("Right")).backgroundColor;
    await expect(getComputedStyle(label("Left")).backgroundColor).not.toBe(
      unchosen,
    );
    await userEvent.click(label("Right"));
    await expect(right).toBeChecked();
    await expect(left).not.toBeChecked();
  },
};

// One tab stop; the arrow keys move the choice; the ring shows on the label.
export const SegmentedKeyboard: Story = {
  render: () => alignment(),
  play: async ({ canvas }) => {
    const left = canvas.getByRole("radio", { name: "Left" });
    await userEvent.tab();
    await expect(left).toHaveFocus();
    await expect(getComputedStyle(canvas.getByText("Left")).boxShadow).not.toBe(
      "none",
    );
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Centre" })).toBeChecked();
  },
};

// Checkboxes: each toggles on its own, and Space toggles the focused one.
export const SegmentedCheckboxes: Story = {
  render: () => (
    <ButtonGroup aria-label="Text style">
      {["Bold", "Italic", "Underline"].map((label) => (
        <ButtonGroupOption
          key={label}
          type="checkbox"
          name="style"
          value={label.toLowerCase()}
          defaultChecked={label !== "Italic"}
        >
          {label}
        </ButtonGroupOption>
      ))}
    </ButtonGroup>
  ),
  play: async ({ canvas }) => {
    const [bold, italic] = canvas.getAllByRole("checkbox");
    const label = canvas.getByText("Italic");
    const rest = getComputedStyle(label).backgroundColor;
    await expect(bold).toBeChecked();
    await expect(italic).not.toBeChecked();
    await userEvent.click(label);
    await expect(italic).toBeChecked();
    await expect(bold).toBeChecked();
    await waitFor(() =>
      expect(getComputedStyle(label).backgroundColor).not.toBe(rest),
    );
    // Unchecked under the pointer, it drops the fill at once: its hover is a doubled border.
    await userEvent.click(label);
    await expect(italic).not.toBeChecked();
    await waitFor(() =>
      expect(getComputedStyle(label).backgroundColor).toBe(rest),
    );
    await userEvent.click(label);
    // The click focused Italic's input, so Shift+Tab goes back to Bold.
    await expect(italic).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(bold).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect(bold).not.toBeChecked();
  },
};

// A disabled segment is dimmed and can't be chosen.
export const SegmentedDisabled: Story = {
  render: () => (
    <ButtonGroup type="radiogroup" aria-label="Delivery">
      <ButtonGroupOption name="delivery" value="standard" defaultChecked>
        Standard
      </ButtonGroupOption>
      <ButtonGroupOption name="delivery" value="express" disabled>
        Express
      </ButtonGroupOption>
      <ButtonGroupOption name="delivery" value="pickup">
        Pickup
      </ButtonGroupOption>
    </ButtonGroup>
  ),
  play: async ({ canvas }) => {
    const express = canvas.getByRole("radio", { name: "Express" });
    await expect(express).toBeDisabled();
    await expect(getComputedStyle(canvas.getByText("Express")).opacity).toBe(
      "0.5",
    );
    await userEvent.click(canvas.getByText("Express"), {
      pointerEventsCheck: 0,
    });
    await expect(express).not.toBeChecked();
  },
};

export const SegmentedSizes: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <div key={size}>{alignment("primary", size, `align-${size}`)}</div>
      ))}
    </div>
  ),
};

export const SegmentedAllVariants: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
      {variants.map((variant) => (
        <div key={variant}>
          {alignment(variant, undefined, `align-${variant}`)}
        </div>
      ))}
    </div>
  ),
};

// The outer corners follow the reading direction: the first button is on the right.
export const RightToLeft: Story = {
  render: () => <div dir="rtl">{alignment()}</div>,
  play: async ({ canvas }) => {
    const first = canvas.getByText("Left");
    const last = canvas.getByText("Right");
    await expect(first.getBoundingClientRect().left).toBeGreaterThan(
      last.getBoundingClientRect().right - 2,
    );
    await expect(getComputedStyle(first).borderTopRightRadius).not.toBe("0px");
    await expect(getComputedStyle(first).borderTopLeftRadius).toBe("0px");
  },
};
