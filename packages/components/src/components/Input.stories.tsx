import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Input, type InputProps } from "./Input";
import { Label } from "./Label";

// Every input needs a name, so each story pairs it with a Label.
const field = (id: string, label: string, props: InputProps) => (
  <div>
    <Label htmlFor={id}>{label}</Label>
    <Input id={id} {...props} />
  </div>
);

const meta: Meta<typeof Input> = {
  title: "Components/Input",
  component: Input,
  argTypes: {
    size: { control: "select", options: ["sm", "base", "lg"] },
    type: {
      control: "select",
      options: ["text", "email", "password", "search", "number"],
    },
  },
  // email, not the component's text default: it matches the label and value.
  args: { defaultValue: "ada@example.com", type: "email" },
  render: (args) => field("input-email", "Email address", args),
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {};

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

export const Placeholder: Story = {
  args: { defaultValue: undefined, placeholder: "name@example.com" },
};

export const Invalid: Story = {
  args: { defaultValue: "ada@example", invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
};

// The danger ring, and invalid winning over a forwarded aria-invalid, as a
// Form field passing its props through might do.
export const InvalidFocus: Story = {
  args: { defaultValue: "ada@example", invalid: true, "aria-invalid": false },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.click(input);
    await expect(input).toHaveFocus();
    await expect(input).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };

// Typing works and the label click lands focus here: the focus ring shows
// on :focus, whichever way focus arrived.
export const TypeAndFocus: Story = {
  args: { defaultValue: undefined },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("Email address"));
    const input = canvas.getByRole("textbox");
    await expect(input).toHaveFocus();
    await userEvent.type(input, "ada@example.com");
    await expect(input).toHaveValue("ada@example.com");
  },
};

export const Types: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {field("type-text", "Name", { defaultValue: "Ada Lovelace" })}
      {field("type-email", "Email", {
        type: "email",
        defaultValue: "ada@example.com",
      })}
      {field("type-password", "Password", {
        type: "password",
        defaultValue: "analytical",
      })}
      {field("type-search", "Search", {
        type: "search",
        placeholder: "Search the docs",
      })}
      {field("type-number", "Quantity", { type: "number", defaultValue: 3 })}
    </div>
  ),
};

export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <div key={size}>
          <Label size={size} htmlFor={`input-${size}`}>
            {size}: Email address
          </Label>
          <Input {...args} size={size} id={`input-${size}`} />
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
        placeholder: "name@example.com",
      })}
      {field("state-invalid", "Invalid", {
        ...args,
        defaultValue: "ada@example",
        invalid: true,
      })}
      {field("state-disabled", "Disabled", { ...args, disabled: true })}
      {field("state-readonly", "Read-only", { ...args, readOnly: true })}
    </div>
  ),
};
