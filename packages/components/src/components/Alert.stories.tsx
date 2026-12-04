import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./Alert";

const meta: Meta<typeof Alert> = {
  title: "Components/Alert",
  component: Alert,
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "info", "success", "danger", "warning"],
    },
    size: {
      control: "select",
      options: ["base", "sm"],
    },
  },
  args: {
    children: "Alert message",
  },
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  args: {
    variant: "default",
    size: "sm",
    children: "Alert message",
  },
};

export const Info: Story = {
  args: { variant: "info", children: "Single line informational message" },
};

export const Success: Story = {
  args: {
    variant: "success",
    children: "Single line success message",
    onClose: () => {},
  },
};

export const Danger: Story = {
  args: { variant: "danger", children: "Single line error message" },
};

export const Warning: Story = {
  args: { variant: "warning", children: "Single line warning message" },
};

export const Small: Story = {
  args: {
    variant: "info",
    size: "sm",
    children: "Small single line informational message",
  },
};

export const Dismissible: Story = {
  args: {
    variant: "success",
    children: "Single line success message with a close button",
    onClose: () => {},
  },
};

export const MultiLine: Story = {
  args: {
    variant: "success",
    children:
      "A longer success message that wraps onto more than one line, so the close button lines up with the first line of text",
    onClose: () => {},
  },
  render: (args) => (
    <div style={{ maxWidth: "24rem" }}>
      <Alert {...args} />
    </div>
  ),
};

export const AllVariants: Story = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <Alert {...args} variant="default">
        Default message
      </Alert>
      <Alert {...args} variant="info">
        Informational message
      </Alert>
      <Alert {...args} variant="success" onClose={() => {}}>
        Success message
      </Alert>
      <Alert {...args} variant="danger" onClose={() => {}}>
        Error message
      </Alert>
      <Alert {...args} variant="warning">
        Warning message
      </Alert>
    </div>
  ),
};
