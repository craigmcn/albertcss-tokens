import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { Label } from "./Label";
import { Switch, type SwitchProps } from "./Switch";

// The thumb's slide, from its computed translate ("none" when off).
const thumbShift = (el: HTMLElement) => {
  const t = getComputedStyle(el, "::before").translate;
  return t === "none" ? 0 : parseFloat(t);
};

const settings = ["Dark mode", "Autosave", "Spell check"];

const meta: Meta<typeof Switch> = {
  title: "Components/Switch",
  component: Switch,
  argTypes: {
    size: { control: "select", options: ["sm", "base", "lg"] },
  },
  args: { children: "Dark mode" },
};

export default meta;
type Story = StoryObj<typeof Switch>;

// A switch to assistive tech, and clicking the text slides the thumb.
export const Default: Story = {
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch", { name: "Dark mode" });
    await expect(sw).not.toBeChecked();
    await expect(thumbShift(sw)).toBe(0);
    const off = getComputedStyle(sw).backgroundColor;
    // The mark is what shows the state without colour: ✕ off, ✓ on.
    const cross = getComputedStyle(sw, "::after").clipPath;
    await userEvent.click(canvas.getByText("Dark mode"));
    await expect(sw).toBeChecked();
    // Both transition, so wait for where they end.
    await waitFor(() => {
      expect(getComputedStyle(sw).backgroundColor).not.toBe(off);
      expect(thumbShift(sw)).toBe(16);
    });
    await expect(getComputedStyle(sw, "::after").clipPath).not.toBe(cross);
  },
};

export const Checked: Story = { args: { defaultChecked: true } };

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

// A long label wraps beside the track, not under it.
export const LongLabel: Story = {
  args: {
    children:
      "Send me a weekly summary of new releases, security fixes and anything else that changed",
  },
  render: (args) => (
    <div style={{ maxWidth: "20rem" }}>
      <Switch {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    await expect(
      canvas.getByText(/weekly summary/).getBoundingClientRect().left,
    ).toBeGreaterThan(sw.getBoundingClientRect().right);
  },
};

export const Invalid: Story = {
  args: { invalid: true, required: true, children: "Accept cookies" },
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch") as HTMLInputElement;
    await expect(sw).toHaveAttribute("aria-invalid", "true");
    await expect(sw.validity.valueMissing).toBe(true);
    // Thicker than the 1px border, and the off track is filled in the error colour.
    const style = getComputedStyle(sw);
    await expect(style.borderTopWidth).toBe("2px");
    await expect(style.backgroundColor).toBe(style.borderTopColor);
  },
};

// The error border shows on the on track, and invalid wins over a forwarded aria-invalid.
export const InvalidChecked: Story = {
  args: {
    invalid: true,
    "aria-invalid": false,
    defaultChecked: true,
    children: "Accept cookies",
  },
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    await expect(sw).toHaveAttribute("aria-invalid", "true");
    await expect(getComputedStyle(sw).borderTopColor).not.toBe(
      getComputedStyle(sw).backgroundColor,
    );
  },
};

export const Disabled: Story = { args: { disabled: true } };
export const DisabledChecked: Story = {
  args: { disabled: true, defaultChecked: true },
};

// Tab shows the ring, Space toggles, and Enter doesn't (as a checkbox).
export const KeyboardAndFocus: Story = {
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    await userEvent.tab();
    await expect(sw).toHaveFocus();
    await expect(getComputedStyle(sw).boxShadow).not.toBe("none");
    await userEvent.keyboard(" ");
    await expect(sw).toBeChecked();
    await userEvent.keyboard("{Enter}");
    await expect(sw).toBeChecked();
  },
};

// The thumb slides to the end, which is the left in right-to-left text.
export const RightToLeft: Story = {
  args: { defaultChecked: true },
  render: (args) => (
    <div dir="rtl">
      <Switch {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const sw = canvas.getByRole("switch");
    await expect(sw.getBoundingClientRect().left).toBeGreaterThan(
      canvas.getByText("Dark mode").getBoundingClientRect().right,
    );
    await expect(thumbShift(sw)).toBe(-16);
  },
};

// Switches for separate settings, in Checkbox's group class.
export const Group: Story = {
  render: (args: SwitchProps) => (
    <fieldset className="check-group">
      <Label as="legend">Editor</Label>
      {settings.map((setting) => (
        <Switch key={setting} {...args} defaultChecked={setting === "Autosave"}>
          {setting}
        </Switch>
      ))}
    </fieldset>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("group", { name: "Editor" })).toBeVisible();
    await expect(canvas.getAllByRole("switch")).toHaveLength(3);
  },
};

// The track is 2.25em × 1.25em, so 31.5 × 17.5, 36 × 20 and 45 × 25px.
export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <Switch key={size} {...args} size={size} defaultChecked>
          {size}: Dark mode
        </Switch>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const sizes = canvas.getAllByRole("switch").map((sw) => {
      const r = sw.getBoundingClientRect();
      return [r.width, r.height];
    });
    await expect(sizes).toEqual([
      [31.5, 17.5],
      [36, 20],
      [45, 25],
    ]);
  },
};

export const AllStates: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <Switch {...args}>Off</Switch>
      <Switch {...args} defaultChecked>
        On
      </Switch>
      <Switch {...args} invalid>
        Invalid, off
      </Switch>
      <Switch {...args} invalid defaultChecked>
        Invalid, on
      </Switch>
      <Switch {...args} disabled>
        Disabled, off
      </Switch>
      <Switch {...args} disabled defaultChecked>
        Disabled, on
      </Switch>
    </div>
  ),
};
