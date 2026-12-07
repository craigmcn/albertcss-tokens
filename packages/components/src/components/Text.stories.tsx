import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./Alert";
import { Card } from "./Card";
import { Heading } from "./Heading";
import { Text } from "./Text";

const sentence =
  "Albert CSS is a small framework for building pages that read well in light and dark mode.";

const meta: Meta<typeof Text> = {
  title: "Components/Text",
  component: Text,
  argTypes: {
    variant: { control: "select", options: ["body", "lede"] },
    size: { control: "select", options: [undefined, "sm", "base", "lg"] },
    weight: {
      control: "select",
      options: [undefined, "light", "normal", "semibold"],
    },
    tone: { control: "select", options: ["default", "muted"] },
    as: { control: "select", options: ["p", "span", "div"] },
  },
  args: {
    children: sentence,
  },
};

export default meta;
type Story = StoryObj<typeof Text>;

export const Default: Story = {};

export const Lede: Story = {
  args: { variant: "lede" },
};

export const Small: Story = { args: { size: "sm" } };
export const Base: Story = { args: { size: "base" } };
export const Large: Story = { args: { size: "lg" } };

export const Light: Story = { args: { weight: "light" } };
export const Normal: Story = { args: { weight: "normal" } };
export const Semibold: Story = { args: { weight: "semibold" } };

export const Muted: Story = { args: { tone: "muted" } };

// Text after Text gets spacing.4 above it; text-wrap: pretty keeps a lone
// word off each paragraph's last line.
export const Paragraphs: Story = {
  render: (args) => (
    <div style={{ maxWidth: "32rem" }}>
      <Text {...args} variant="lede">
        A short introduction, set as a lede.
      </Text>
      <Text {...args}>
        {sentence} Each paragraph wraps with text-wrap: pretty, so the last line
        carries more than one word.
      </Text>
      <Text {...args} tone="muted" size="sm">
        A muted, smaller note under the main copy.
      </Text>
    </div>
  ),
};

export const AllSizes: Story = {
  render: (args) => (
    <div>
      {(["sm", "base", "lg"] as const).map((size) => (
        <Text key={size} {...args} size={size}>
          {size}: {sentence}
        </Text>
      ))}
    </div>
  ),
};

export const AllWeights: Story = {
  render: (args) => (
    <div>
      {(["light", "normal", "semibold"] as const).map((weight) => (
        <Text key={weight} {...args} weight={weight}>
          {weight}: {sentence}
        </Text>
      ))}
    </div>
  ),
};

// The base rules are in :where(), so Card's own rules win: the Heading takes
// the title's lg size and no margin, and the body spaces the Texts 1em apart.
export const InCard: Story = {
  render: (args) => (
    <div style={{ maxWidth: "32rem" }}>
      <Card variant="primary" title={<Heading level={2}>Card title</Heading>}>
        <Text {...args}>{sentence}</Text>
        <Text {...args} tone="muted" size="sm">
          A muted, smaller note in the card body.
        </Text>
      </Card>
    </div>
  ),
};

// Text keeps its own 1.4 line height inside an Alert (albertcss's p does too),
// so this shows the close button still lines up with the first line.
export const InAlert: Story = {
  render: (args) => (
    <div style={{ display: "grid", gap: "1rem", maxWidth: "32rem" }}>
      <Alert variant="info" onClose={() => {}}>
        <Text {...args}>{sentence}</Text>
      </Alert>
      <Alert variant="info" size="sm" onClose={() => {}}>
        <Text {...args}>{sentence}</Text>
      </Alert>
    </div>
  ),
};
