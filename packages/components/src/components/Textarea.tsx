import type { ComponentProps } from "react";
import type { InputSize } from "./Input";
import "./Input.css";
import "./Textarea.css";

export type TextareaSize = InputSize;

export interface TextareaProps extends ComponentProps<"textarea"> {
  size?: TextareaSize;
  /** Error state: sets `aria-invalid`, so it isn't colour only. */
  invalid?: boolean;
}

export function Textarea({
  size = "base",
  invalid = false,
  rows = 3,
  className,
  "aria-invalid": ariaInvalid,
  ...rest
}: TextareaProps) {
  // Input's classes, so the two can't drift apart; .textarea adds only resizing.
  const classes = [
    "input",
    "textarea",
    size !== "base" && `input--${size}`,
    invalid && "input--invalid",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // invalid wins over a forwarded aria-invalid, so the error state always
  // reaches assistive tech, not just the border colour.
  return (
    <textarea
      className={classes}
      rows={rows}
      aria-invalid={invalid || ariaInvalid || undefined}
      {...rest}
    />
  );
}
