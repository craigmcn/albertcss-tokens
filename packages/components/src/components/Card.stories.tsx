import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./Card";

const meta: Meta<typeof Card> = {
  title: "Components/Card",
  component: Card,
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "primary",
        "secondary",
        "danger",
        "info",
        "success",
        "warning",
      ],
    },
  },
  args: {
    title: "Card title",
    children: "Card body content goes here.",
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: { variant: "default" },
};

export const Primary: Story = {
  args: { variant: "primary" },
};

export const Secondary: Story = {
  args: { variant: "secondary" },
};

export const Danger: Story = {
  args: { variant: "danger" },
};

export const Info: Story = {
  args: { variant: "info" },
};

export const Success: Story = {
  args: { variant: "success" },
};

export const Warning: Story = {
  args: { variant: "warning" },
};

export const NoTitle: Story = {
  args: { variant: "primary", title: undefined },
};

// The title prop renders as given; an element inside it, typically a
// heading, picks up the .card__title > * rule (font-size-lg, no margin).
export const HeadingTitle: Story = {
  args: { variant: "primary", title: <h2>Card title</h2> },
};

// Body children are spaced 1em apart, except the last (.card__body > *).
export const MultipleParagraphs: Story = {
  args: {
    variant: "primary",
    children: (
      <>
        <p>First paragraph of the card body.</p>
        <p>Second paragraph, 1em below the first.</p>
      </>
    ),
  },
};

export const AllVariants: Story = {
  render: (args) => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "1rem",
      }}
    >
      <Card {...args} variant="default" title="Default" />
      <Card {...args} variant="primary" title="Primary" />
      <Card {...args} variant="secondary" title="Secondary" />
      <Card {...args} variant="danger" title="Danger" />
      <Card {...args} variant="info" title="Info" />
      <Card {...args} variant="success" title="Success" />
      <Card {...args} variant="warning" title="Warning" />
    </div>
  ),
};
