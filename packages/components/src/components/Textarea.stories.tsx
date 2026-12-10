import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Label } from "./Label";
import { Textarea, type TextareaProps } from "./Textarea";

// Every textarea needs a name, so each story pairs it with a Label.
const field = (id: string, label: string, props: TextareaProps) => (
  <div>
    <Label htmlFor={id}>{label}</Label>
    <Textarea id={id} {...props} />
  </div>
);

const message =
  "The Analytical Engine weaves algebraical patterns just as the Jacquard loom weaves flowers and leaves.";

const meta: Meta<typeof Textarea> = {
  title: "Components/Textarea",
  component: Textarea,
  argTypes: {
    size: { control: "select", options: ["sm", "base", "lg"] },
    rows: { control: { type: "number", min: 1 } },
  },
  args: { defaultValue: message },
  render: (args) => field("textarea-message", "Message", args),
};

export default meta;
type Story = StoryObj<typeof Textarea>;

// rows=3 and Input's classes are the two choices that set the look.
export const Default: Story = {
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox");
    await expect(textarea).toHaveAttribute("rows", "3");
    await expect(textarea).toHaveClass("input", "textarea");
  },
};

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

export const Placeholder: Story = {
  args: { defaultValue: undefined, placeholder: "Tell us what you think" },
};

export const Rows: Story = { args: { rows: 6 } };

// Starts at rows tall and grows with each line, with no JavaScript. The play
// test needs field-sizing support (Chromium runs it); elsewhere it won't grow.
export const AutoGrow: Story = {
  args: { autoGrow: true, defaultValue: undefined },
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox");
    const start = textarea.offsetHeight;
    await userEvent.type(
      textarea,
      "One{Enter}Two{Enter}Three{Enter}Four{Enter}Five",
    );
    await expect(textarea.offsetHeight).toBeGreaterThan(start);
    await userEvent.clear(textarea);
    await expect(textarea.offsetHeight).toBe(start);
  },
};

export const Invalid: Story = {
  args: { defaultValue: "Too short", invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
};

// The danger ring, and invalid winning over a forwarded aria-invalid.
export const InvalidFocus: Story = {
  args: { defaultValue: "Too short", invalid: true, "aria-invalid": false },
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox");
    await userEvent.click(textarea);
    await expect(textarea).toHaveFocus();
    await expect(textarea).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };

// The label click lands focus here, and Enter adds a line instead of
// submitting, which is the reason to use a textarea at all.
export const TypeAndFocus: Story = {
  args: { defaultValue: undefined },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("Message"));
    const textarea = canvas.getByRole("textbox");
    await expect(textarea).toHaveFocus();
    await userEvent.type(textarea, "First line{Enter}Second line");
    await expect(textarea).toHaveValue("First line\nSecond line");
  },
};

export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <div key={size}>
          <Label size={size} htmlFor={`textarea-${size}`}>
            {size}: Message
          </Label>
          <Textarea {...args} size={size} id={`textarea-${size}`} />
        </div>
      ))}
    </div>
  ),
};

export const AllStates: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {field("state-default", "Default", args)}
      {field("state-placeholder", "Placeholder", {
        ...args,
        defaultValue: undefined,
        placeholder: "Tell us what you think",
      })}
      {field("state-invalid", "Invalid", {
        ...args,
        defaultValue: "Too short",
        invalid: true,
      })}
      {field("state-disabled", "Disabled", { ...args, disabled: true })}
      {field("state-readonly", "Read-only", { ...args, readOnly: true })}
    </div>
  ),
};
