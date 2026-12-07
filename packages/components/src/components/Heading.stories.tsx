import type { Meta, StoryObj } from "@storybook/react-vite";
import { Heading } from "./Heading";

const meta: Meta<typeof Heading> = {
  title: "Components/Heading",
  component: Heading,
  argTypes: {
    level: { control: "select", options: [1, 2, 3, 4, 5, 6] },
  },
  args: {
    children: "The quick brown fox jumps over the lazy dog",
  },
};

export default meta;
type Story = StoryObj<typeof Heading>;

export const Default: Story = {
  args: { level: 2 },
};

export const Level1: Story = { args: { level: 1 } };
export const Level2: Story = { args: { level: 2 } };
export const Level3: Story = { args: { level: 3 } };
export const Level4: Story = { args: { level: 4 } };
export const Level5: Story = { args: { level: 5 } };
export const Level6: Story = { args: { level: 6 } };

// text-wrap: balance evens out the lines of a heading that wraps.
export const Balanced: Story = {
  args: {
    level: 2,
    children:
      "A longer heading that wraps onto a second line, balanced so the last line isn't a single word",
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "28rem" }}>
        <Story />
      </div>
    ),
  ],
};

export const AllLevels: Story = {
  render: (args) => (
    <div>
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading key={level} {...args} level={level}>
          Heading {level}
        </Heading>
      ))}
    </div>
  ),
};
