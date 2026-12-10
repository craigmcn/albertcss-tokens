import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Label } from "./Label";
import { Select, type SelectProps } from "./Select";

const languages = ["Ada", "ALGOL", "COBOL", "Fortran", "Lisp"];

const options = languages.map((language) => (
  <option key={language} value={language}>
    {language}
  </option>
));

// Every select needs a name, so each story pairs it with a Label.
const field = (id: string, label: string, props: SelectProps) => (
  <div>
    <Label htmlFor={id}>{label}</Label>
    <Select id={id} {...props} />
  </div>
);

const meta: Meta<typeof Select> = {
  title: "Components/Select",
  component: Select,
  argTypes: {
    size: { control: "select", options: ["sm", "base", "lg"] },
    children: { control: false },
  },
  args: { defaultValue: "Fortran", children: options },
  render: (args) => field("select-language", "Language", args),
};

export default meta;
type Story = StoryObj<typeof Select>;

// Input's classes plus .select, and the native look turned off for the caret.
export const Default: Story = {
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox");
    await expect(select).toHaveClass("input", "select");
    await expect(select).toHaveValue("Fortran");
    await expect(getComputedStyle(select).appearance).toBe("none");
  },
};

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

// Starts on the placeholder even though it's disabled, muted like Input's,
// and once something else is chosen the placeholder can't be chosen back.
export const Placeholder: Story = {
  args: { defaultValue: undefined, placeholder: "Choose a language" },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox") as HTMLSelectElement;
    await expect(select).toHaveValue("");
    const muted = getComputedStyle(select).color;
    await userEvent.selectOptions(select, "Lisp");
    await expect(select).toHaveValue("Lisp");
    await expect(getComputedStyle(select).color).not.toBe(muted);
    // user-event skips a disabled option, as a person's click would.
    await userEvent.selectOptions(select, "");
    await expect(select).toHaveValue("Lisp");
  },
};

// With required, the placeholder fails validation, as a native select does.
export const Required: Story = {
  args: {
    defaultValue: undefined,
    placeholder: "Choose a language",
    required: true,
  },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox") as HTMLSelectElement;
    await expect(select.validity.valueMissing).toBe(true);
    await userEvent.selectOptions(select, "Ada");
    await expect(select.validity.valid).toBe(true);
  },
};

export const Groups: Story = {
  args: {
    defaultValue: "Lisp",
    children: (
      <>
        <optgroup label="Imperative">
          <option>Ada</option>
          <option>ALGOL</option>
          <option>COBOL</option>
          <option>Fortran</option>
        </optgroup>
        <optgroup label="Functional">
          <option>Lisp</option>
          <option>ML</option>
        </optgroup>
      </>
    ),
  },
};

// A list box: no caret, and as tall as the options it shows.
export const Multiple: Story = {
  args: { multiple: true, defaultValue: ["Ada", "Lisp"] },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("listbox");
    await expect(getComputedStyle(select).backgroundImage).toBe("none");
  },
};

export const Invalid: Story = {
  args: { invalid: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("combobox")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  },
};

// The danger ring, and invalid winning over a forwarded aria-invalid.
export const InvalidFocus: Story = {
  args: { invalid: true, "aria-invalid": false },
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox");
    await userEvent.click(canvas.getByText("Language"));
    await expect(select).toHaveFocus();
    await expect(select).toHaveAttribute("aria-invalid", "true");
  },
};

export const Disabled: Story = { args: { disabled: true } };

// The label click lands focus here, and the keyboard changes the value.
export const KeyboardAndFocus: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("Language"));
    const select = canvas.getByRole("combobox");
    await expect(select).toHaveFocus();
    await userEvent.selectOptions(select, "COBOL");
    await expect(select).toHaveValue("COBOL");
  },
};

// The caret and the extra padding move to the inline end, as a native arrow does.
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">{field("select-rtl", "Language", args)}</div>
  ),
};

// Equal to Input at every size: one line plus padding and border.
export const AllSizes: Story = {
  play: async ({ canvas }) => {
    const heights = canvas
      .getAllByRole("combobox")
      .map((select) => select.offsetHeight);
    await expect(heights).toEqual([37, 42, 52]);
  },
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <div key={size}>
          <Label size={size} htmlFor={`select-${size}`}>
            {size}: Language
          </Label>
          <Select {...args} size={size} id={`select-${size}`} />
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
        placeholder: "Choose a language",
      })}
      {field("state-invalid", "Invalid", { ...args, invalid: true })}
      {field("state-disabled", "Disabled", { ...args, disabled: true })}
    </div>
  ),
};
