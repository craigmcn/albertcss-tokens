import type { ComponentProps, CSSProperties } from "react";
import type { InputSize } from "./Input";
import "./Input.css";
import "./Textarea.css";

export type TextareaSize = InputSize;

export interface TextareaProps extends ComponentProps<"textarea"> {
  size?: TextareaSize;
  /** Error state: sets `aria-invalid`, so it isn't colour only. */
  invalid?: boolean;
  /** Grows with its content (CSS `field-sizing: content`), from `rows` tall. */
  autoGrow?: boolean;
}

export function Textarea({
  size = "base",
  invalid = false,
  rows = 3,
  autoGrow = false,
  className,
  style,
  "aria-invalid": ariaInvalid,
  ...rest
}: TextareaProps) {
  // Input's classes, so the two can't drift apart; .textarea adds only sizing.
  const classes = [
    "input",
    "textarea",
    size !== "base" && `input--${size}`,
    invalid && "input--invalid",
    autoGrow && "textarea--auto-grow",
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
      // field-sizing ignores rows, so the CSS reads it back for its min-height.
      style={
        autoGrow
          ? ({ ...style, "--textarea-rows": rows } as CSSProperties)
          : style
      }
      aria-invalid={invalid || ariaInvalid || undefined}
      {...rest}
    />
  );
}
