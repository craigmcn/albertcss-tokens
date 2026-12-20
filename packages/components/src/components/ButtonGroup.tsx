import {
  useId,
  type ComponentProps,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import type { ButtonSize, ButtonVariant } from "./Button";
import "./Button.css";
import "./ButtonGroup.css";

// A group needs a name, from either attribute, so one of the two is required.
type GroupName =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

export type ButtonGroupProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "aria-label" | "aria-labelledby"
> &
  GroupName & {
    /** `radiogroup` for radio options; `group` for buttons and checkbox options. */
    type?: "group" | "radiogroup";
    children?: ReactNode;
  };

export function ButtonGroup({
  type = "group",
  className,
  ...rest
}: ButtonGroupProps) {
  const classes = ["button-group", className].filter(Boolean).join(" ");
  return <div role={type} className={classes} {...rest} />;
}

export interface ButtonGroupOptionProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "children"
> {
  /** `radio` picks one in the group; `checkbox` toggles each on its own. */
  type?: "radio" | "checkbox";
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** The segment's text. */
  children: ReactNode;
  /** On the label, the visible button; every other prop goes to the input. */
  className?: string;
}

export function ButtonGroupOption({
  type = "radio",
  variant = "default",
  size = "base",
  id,
  className,
  children,
  ...rest
}: ButtonGroupOptionProps) {
  const ownId = useId();
  const inputId = id ?? ownId;
  const classes = ["button", `button--${variant}`, `button--${size}`, className]
    .filter(Boolean)
    .join(" ");

  // The input comes just before its label: the CSS styles the label from it.
  return (
    <>
      <input
        id={inputId}
        type={type}
        className="button-group__input"
        {...rest}
      />
      <label htmlFor={inputId} className={classes}>
        {children}
      </label>
    </>
  );
}
