import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Checkbox } from "./Checkbox";
import { FormField } from "./FormField";
import { Input } from "./Input";
import { Radio } from "./Radio";
import { Select } from "./Select";
import { Switch } from "./Switch";
import { Textarea } from "./Textarea";

const meta: Meta<typeof FormField> = {
  title: "Components/Form field",
  component: FormField,
  argTypes: {
    size: { control: "select", options: ["sm", "base", "lg"] },
  },
  args: {
    label: "Email",
    help: "We'll only use it for receipts.",
    children: <Input type="email" />,
  },
};

export default meta;
type Story = StoryObj<typeof FormField>;

// Clicking the label focuses the input, which is described by the help text.
export const Default: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await userEvent.click(canvas.getByText("Email"));
    await expect(input).toHaveFocus();
    await expect(input).toHaveAccessibleDescription(
      "We'll only use it for receipts.",
    );
  },
};

// The error is read before the help, prefixed "Error:" for screen readers.
export const WithError: Story = {
  args: { error: "Enter an email address" },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Email" });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(
      "Error: Enter an email address We'll only use it for receipts.",
    );
  },
};

// The * is hidden from screen readers; the native required is what's announced.
export const Required: Story = {
  args: { required: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox", { name: "Email" })).toBeRequired();
    await expect(canvas.getByText("*")).toHaveAttribute("aria-hidden", "true");
  },
};

// The label dims with the control; the help stays readable, since it may say why.
export const Disabled: Story = {
  args: { children: <Input type="email" disabled /> },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByText("Email")).opacity).toBe(
      "0.5",
    );
    await expect(
      getComputedStyle(canvas.getByText(/only use it/)).opacity,
    ).toBe("1");
  },
};

// disabled on the field reaches the control, as required does.
export const DisabledProp: Story = {
  args: { disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toBeDisabled();
    await expect(getComputedStyle(canvas.getByText("Email")).opacity).toBe(
      "0.5",
    );
  },
};

export const Small: Story = { args: { size: "sm" } };
export const Large: Story = { args: { size: "lg" } };

// Left out, the size comes from the control, and the label matches it.
export const SizeFromControl: Story = {
  args: { children: <Input type="email" size="lg" /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveClass("input--lg");
    await expect(canvas.getByText("Email")).toHaveClass("label--lg");
  },
};

// A description the control already has comes first.
export const KeepsOwnDescription: Story = {
  args: {
    label: "Username",
    help: "Letters and numbers only.",
    children: <Input aria-describedby="username-note" />,
  },
  render: (args) => (
    <>
      <p id="username-note">Shown on your profile.</p>
      <FormField {...args} />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("textbox", { name: "Username" }),
    ).toHaveAccessibleDescription(
      "Shown on your profile. Letters and numbers only.",
    );
  },
};

export const WithTextarea: Story = {
  args: {
    label: "Message",
    help: "Up to 500 characters.",
    children: <Textarea rows={3} />,
  },
};

export const WithSelect: Story = {
  args: {
    label: "Country",
    help: undefined,
    error: "Choose a country",
    required: true,
    children: (
      <Select placeholder="Choose…">
        <option>Canada</option>
        <option>United States</option>
      </Select>
    ),
  },
  // Its placeholder option is disabled, but the select isn't: the label stays.
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByText("Country")).opacity).toBe(
      "1",
    );
  },
};

// Fields stack with spacing.4 between them, as albertcss's .form__group.
export const Form: Story = {
  render: () => (
    <form>
      <FormField label="Name" required>
        <Input autoComplete="name" />
      </FormField>
      <FormField label="Email" help="We'll only use it for receipts." required>
        <Input type="email" autoComplete="email" />
      </FormField>
      <FormField label="Message">
        <Textarea rows={3} />
      </FormField>
    </form>
  ),
};

// A fieldset with a legend; the group, not each option, is described.
export const CheckboxGroup: Story = {
  args: {
    group: true,
    label: "Toppings",
    help: "Choose any.",
    children: [
      <Checkbox key="c" value="cheese" defaultChecked>
        Cheese
      </Checkbox>,
      <Checkbox key="m" value="mushrooms">
        Mushrooms
      </Checkbox>,
      <Checkbox key="o" value="olives">
        Olives
      </Checkbox>,
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Toppings" }),
    ).toHaveAccessibleDescription("Choose any.");
    // Only radios get a shared name: a generated one would make an unnamed
    // checkbox submit under a key no server can rely on.
    for (const box of canvas.getAllByRole("checkbox"))
      await expect(box).not.toHaveAttribute("name");
  },
};

const sizes = ["Small", "Medium", "Large"].map((label) => (
  <Radio key={label} value={label.toLowerCase()}>
    {label}
  </Radio>
));

// Unnamed radios get a shared name, so they're one group: the arrows move the choice.
export const RadioGroup: Story = {
  args: {
    group: true,
    label: "Size",
    help: undefined,
    required: true,
    children: sizes,
  },
  play: async ({ canvas }) => {
    const [small, medium] = canvas.getAllByRole("radio");
    await expect(small).toBeRequired();
    await userEvent.click(small);
    await userEvent.keyboard("{ArrowDown}");
    await expect(medium).toBeChecked();
    await expect(small).not.toBeChecked();
  },
};

// Every option is invalid, and the message describes the fieldset.
// Options inside a fragment are still options: named, sized and invalid.
export const OptionsInFragment: Story = {
  args: {
    group: true,
    label: "Size",
    help: undefined,
    error: "Choose a size",
    children: (
      <>
        <Radio value="small">Small</Radio>
        <Radio value="large">Large</Radio>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const [small, large] = canvas.getAllByRole("radio");
    await expect(small).toHaveAttribute("name");
    await expect(small.getAttribute("name")).toBe(large.getAttribute("name"));
    await expect(large).toBeInvalid();
  },
};

export const RadioGroupWithError: Story = {
  args: {
    group: true,
    label: "Size",
    help: undefined,
    required: true,
    error: "Choose a size",
    children: sizes,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("group", { name: "Size" }),
    ).toHaveAccessibleDescription("Error: Choose a size");
    for (const radio of canvas.getAllByRole("radio"))
      await expect(radio).toBeInvalid();
  },
};

export const InlineGroup: Story = {
  args: {
    group: true,
    inline: true,
    label: "Size",
    help: "You can change it later.",
    children: sizes,
  },
};

export const SwitchGroup: Story = {
  args: {
    group: true,
    label: "Notifications",
    help: "Sent to your email.",
    children: [
      <Switch key="o" defaultChecked>
        Order updates
      </Switch>,
      <Switch key="n">Newsletter</Switch>,
    ],
  },
};

// A disabled fieldset disables every option, so the legend dims with them;
// the help stays readable, since it may say why.
export const DisabledGroup: Story = {
  args: {
    group: true,
    disabled: true,
    label: "Toppings",
    help: "Toppings are sold out today.",
    children: [
      <Checkbox key="c" value="cheese" defaultChecked>
        Cheese
      </Checkbox>,
      <Checkbox key="m" value="mushrooms">
        Mushrooms
      </Checkbox>,
    ],
  },
  play: async ({ canvas }) => {
    const group = canvas.getByRole("group", { name: "Toppings" });
    await expect(group).toBeDisabled();
    const [cheese, mushrooms] = canvas.getAllByRole("checkbox");
    await expect(cheese).toBeDisabled();
    // Each option dims through its own :disabled rule; nothing new was needed.
    await expect(
      getComputedStyle(canvas.getByText("Cheese").closest(".check")!).opacity,
    ).toBe("0.5");
    await userEvent.click(canvas.getByText("Mushrooms"));
    await expect(mushrooms).not.toBeChecked();
    await expect(getComputedStyle(canvas.getByText("Toppings")).opacity).toBe(
      "0.5",
    );
    await expect(getComputedStyle(canvas.getByText(/sold out/)).opacity).toBe(
      "1",
    );
  },
};

// A required checkbox group shows the marker, but no option is required:
// each would then have to be checked. Validating "at least one" is the form's job.
export const RequiredCheckboxGroup: Story = {
  args: {
    group: true,
    label: "Toppings",
    help: undefined,
    required: true,
    children: [
      <Checkbox key="c" value="cheese">
        Cheese
      </Checkbox>,
      <Checkbox key="m" value="mushrooms">
        Mushrooms
      </Checkbox>,
    ],
  },
  play: async ({ canvas }) => {
    for (const box of canvas.getAllByRole("checkbox"))
      await expect(box).not.toBeRequired();
  },
};

export const GroupSizes: Story = {
  render: () => (
    <>
      {(["sm", "base", "lg"] as const).map((size) => (
        <FormField
          key={size}
          group
          label={`Size ${size}`}
          size={size}
          help="Help text"
        >
          {sizes}
        </FormField>
      ))}
    </>
  ),
};
