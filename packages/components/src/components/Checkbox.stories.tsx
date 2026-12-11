import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Checkbox, type CheckboxProps } from "./Checkbox";
import { Label } from "./Label";

const languages = ["Ada", "COBOL", "Fortran", "Lisp"];

// The legend names the group; check-group drops the fieldset's chrome.
const group = (legend: string, args: CheckboxProps, inline = false) => (
  <fieldset
    className={inline ? "check-group check-group--inline" : "check-group"}
  >
    <Label as="legend">{legend}</Label>
    {languages.map((language) => (
      <Checkbox
        key={language}
        {...args}
        name="languages"
        value={language}
        defaultChecked={language === "Lisp"}
      >
        {language}
      </Checkbox>
    ))}
  </fieldset>
);

const meta: Meta<typeof Checkbox> = {
  title: "Components/Checkbox",
  component: Checkbox,
  argTypes: {
    size: { control: "select", options: ["sm", "base", "lg"] },
  },
  args: { children: "Email me about new releases" },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

// Drawn, not native, and clicking the text toggles it.
export const Default: Story = {
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox", { name: /email me/i });
    await expect(getComputedStyle(box).appearance).toBe("none");
    await expect(box).not.toBeChecked();
    const unchecked = getComputedStyle(box).backgroundColor;
    await userEvent.click(canvas.getByText(/email me/i));
    await expect(box).toBeChecked();
    await expect(getComputedStyle(box).backgroundColor).not.toBe(unchecked);
  },
};

export const Checked: Story = { args: { defaultChecked: true } };

// The DOM property, not an attribute; a click clears it, as in the browser.
export const Indeterminate: Story = {
  args: { indeterminate: true, children: "Select all languages" },
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox") as HTMLInputElement;
    await expect(box.indeterminate).toBe(true);
    await expect(box).toBePartiallyChecked();
    await userEvent.click(box);
    await expect(box.indeterminate).toBe(false);
    await expect(box).toBeChecked();
  },
};

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

// A long label wraps beside the box, not under it.
export const LongLabel: Story = {
  args: {
    children:
      "Email me about new releases, security fixes and the occasional survey about how the framework is used",
  },
  render: (args) => (
    <div style={{ maxWidth: "20rem" }}>
      <Checkbox {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox");
    const text = canvas.getByText(/email me/i);
    await expect(text.getBoundingClientRect().left).toBeGreaterThan(
      box.getBoundingClientRect().right,
    );
  },
};

export const Invalid: Story = {
  args: { invalid: true, required: true, children: "I accept the terms" },
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox") as HTMLInputElement;
    await expect(box).toHaveAttribute("aria-invalid", "true");
    await expect(box.validity.valueMissing).toBe(true);
  },
};

// The error border stays when checked, and invalid wins over a forwarded aria-invalid.
export const InvalidChecked: Story = {
  args: {
    invalid: true,
    "aria-invalid": false,
    defaultChecked: true,
    children: "I accept the terms",
  },
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox");
    await expect(box).toHaveAttribute("aria-invalid", "true");
    await expect(getComputedStyle(box).borderTopColor).not.toBe(
      getComputedStyle(box).backgroundColor,
    );
  },
};

export const Disabled: Story = { args: { disabled: true } };
export const DisabledChecked: Story = {
  args: { disabled: true, defaultChecked: true },
};

// Tab shows the ring (:focus-visible) and Space toggles.
export const KeyboardAndFocus: Story = {
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox");
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await expect(getComputedStyle(box).boxShadow).not.toBe("none");
    await userEvent.keyboard(" ");
    await expect(box).toBeChecked();
  },
};

export const Group: Story = {
  render: (args) => group("Languages you use", args),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Languages you use" }),
    ).toBeInTheDocument();
    await expect(canvas.getAllByRole("checkbox")).toHaveLength(4);
  },
};

export const InlineGroup: Story = {
  render: (args) => group("Languages you use", args, true),
};

// The box stays at the start of the line, so it moves to the right.
export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <Checkbox {...args} />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByRole("checkbox");
    await expect(box.getBoundingClientRect().left).toBeGreaterThan(
      canvas.getByText(/email me/i).getBoundingClientRect().right,
    );
  },
};

// The box is 1em, centred on the first line.
export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <Checkbox key={size} {...args} size={size} defaultChecked>
          {size}: Email me about new releases
        </Checkbox>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const sizes = canvas
      .getAllByRole("checkbox")
      .map((box) => box.getBoundingClientRect().height);
    await expect(sizes).toEqual([14, 16, 20]);
  },
};

export const AllStates: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <Checkbox {...args}>Unchecked</Checkbox>
      <Checkbox {...args} defaultChecked>
        Checked
      </Checkbox>
      <Checkbox {...args} indeterminate>
        Indeterminate
      </Checkbox>
      <Checkbox {...args} invalid>
        Invalid
      </Checkbox>
      <Checkbox {...args} invalid defaultChecked>
        Invalid, checked
      </Checkbox>
      <Checkbox {...args} disabled>
        Disabled
      </Checkbox>
      <Checkbox {...args} disabled defaultChecked>
        Disabled, checked
      </Checkbox>
    </div>
  ),
};
