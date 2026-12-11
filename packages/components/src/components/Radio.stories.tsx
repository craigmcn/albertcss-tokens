import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Label } from "./Label";
import { Radio, type RadioProps } from "./Radio";

const options = ["Email", "Text message", "Post"];

// A radio is only ever one of a group, so every story renders the fieldset.
const group = (
  args: RadioProps,
  { inline = false, chosen = "Email", legend = "Contact me by" } = {},
) => (
  <fieldset
    className={inline ? "check-group check-group--inline" : "check-group"}
  >
    <Label as="legend">{legend}</Label>
    {options.map((option) => (
      <Radio
        key={option}
        {...args}
        name={`contact-${legend}`}
        value={option}
        defaultChecked={option === chosen}
      >
        {option}
      </Radio>
    ))}
  </fieldset>
);

const meta: Meta<typeof Radio> = {
  title: "Components/Radio",
  component: Radio,
  argTypes: {
    size: { control: "select", options: ["sm", "base", "lg"] },
  },
  render: (args) => group(args),
};

export default meta;
type Story = StoryObj<typeof Radio>;

// Drawn, round, and clicking another option's text moves the choice.
export const Default: Story = {
  play: async ({ canvas }) => {
    const [email, text] = canvas.getAllByRole("radio");
    await expect(getComputedStyle(email).appearance).toBe("none");
    await expect(getComputedStyle(email).borderTopLeftRadius).toBe("50%");
    await expect(email).toBeChecked();
    await userEvent.click(canvas.getByText("Text message"));
    await expect(text).toBeChecked();
    await expect(email).not.toBeChecked();
  },
};

// No radio may look chosen until one is: :indeterminate matches them all.
// A throwaway checked radio gives the chosen border, so the story stays unchosen.
export const NoneChosen: Story = {
  render: (args) => group(args, { chosen: "" }),
  play: async ({ canvas, canvasElement }) => {
    const chosen = Object.assign(document.createElement("input"), {
      type: "radio",
      className: "check__input",
      checked: true,
    });
    canvasElement.append(chosen);
    const chosenBorder = getComputedStyle(chosen).borderTopColor;
    chosen.remove();
    for (const radio of canvas.getAllByRole("radio")) {
      await expect(radio).not.toBeChecked();
      await expect(getComputedStyle(radio).borderTopColor).not.toBe(
        chosenBorder,
      );
    }
  },
};

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

export const Invalid: Story = {
  args: { invalid: true, required: true },
  render: (args) => group(args, { chosen: "" }),
  play: async ({ canvas }) => {
    const radios = canvas.getAllByRole("radio") as HTMLInputElement[];
    for (const radio of radios) {
      await expect(radio).toHaveAttribute("aria-invalid", "true");
    }
    await expect(radios[0].validity.valueMissing).toBe(true);
  },
};

export const Disabled: Story = { args: { disabled: true } };

// Tab enters at the chosen radio, with the ring; arrows move the choice.
export const KeyboardAndFocus: Story = {
  render: (args) => group(args, { chosen: "Text message" }),
  play: async ({ canvas }) => {
    const [, text, post] = canvas.getAllByRole("radio");
    await userEvent.tab();
    await expect(text).toHaveFocus();
    await expect(getComputedStyle(text).boxShadow).not.toBe("none");
    await userEvent.keyboard("{ArrowDown}");
    await expect(post).toHaveFocus();
    await expect(post).toBeChecked();
  },
};

export const InlineGroup: Story = {
  render: (args) => group(args, { inline: true }),
};

export const RightToLeft: Story = {
  render: (args) => <div dir="rtl">{group(args)}</div>,
};

export const AllSizes: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {(["sm", "base", "lg"] as const).map((size) => (
        <div key={size}>
          {group({ ...args, size }, { legend: `${size}: Contact me by` })}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const sizes = canvas
      .getAllByRole("radio")
      .filter((_, i) => i % 3 === 0)
      .map((radio) => radio.getBoundingClientRect().height);
    await expect(sizes).toEqual([14, 16, 20]);
  },
};

export const AllStates: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {group(args, { legend: "Default" })}
      {group({ ...args, invalid: true }, { legend: "Invalid" })}
      {group({ ...args, disabled: true }, { legend: "Disabled" })}
    </div>
  ),
};
