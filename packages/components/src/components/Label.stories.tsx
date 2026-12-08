import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Label } from "./Label";

// A plain control until the Input atom exists: the label needs something to
// name, and clicking it should move focus there.
const control = (id: string) => (
  <input id={id} type="text" style={{ display: "block", font: "inherit" }} />
);

const meta: Meta<typeof Label> = {
  title: "Components/Label",
  component: Label,
  argTypes: {
    size: { control: "select", options: [undefined, "sm", "base", "lg"] },
    as: { control: "select", options: ["label", "legend"] },
  },
  args: {
    children: "Email address",
    htmlFor: "label-email",
  },
  render: (args) => (
    <div>
      <Label {...args} />
      {control(args.htmlFor ?? "label-email")}
    </div>
  ),
};

export default meta;
type Story = StoryObj<typeof Label>;

export const Default: Story = {};

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

// Native label behaviour, but it only works when htmlFor matches the id.
export const ClickFocusesControl: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("Email address"));
    await expect(canvas.getByRole("textbox")).toHaveFocus();
  },
};

// Left out, size follows the form around it, as albertcss's label does.
export const InheritsSize: Story = {
  render: (args) => (
    <div style={{ fontSize: "var(--font-size-sm)" }}>
      <Label {...args}>Inherits the small text around it</Label>
      {control("label-inherit")}
    </div>
  ),
  args: { htmlFor: "label-inherit" },
};

// The fieldset reset belongs to the Checkbox and Radio groups (out of scope
// here), so it's inline.
export const Legend: Story = {
  render: (args) => (
    <fieldset style={{ border: "none", margin: 0, padding: 0 }}>
      <Label {...args} as="legend">
        Notify me by
      </Label>
      {["Email", "Text message"].map((option) => (
        <label key={option} style={{ display: "block" }}>
          <input type="checkbox" name="notify" /> {option}
        </label>
      ))}
    </fieldset>
  ),
  args: { htmlFor: undefined },
};

export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <div key={size}>
          <Label {...args} size={size} htmlFor={`label-${size}`}>
            {size}: Email address
          </Label>
          {control(`label-${size}`)}
        </div>
      ))}
    </div>
  ),
};
