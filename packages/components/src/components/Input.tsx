import type { ComponentProps } from "react";
import "./Input.css";

export type InputSize = "sm" | "base" | "lg";

// ComponentProps, not InputHTMLAttributes: it includes React 19's ref, which
// form libraries and focus-the-first-error code need.
export interface InputProps extends Omit<ComponentProps<"input">, "size"> {
  /** Replaces the native `size` (width in characters), which `width: 100%` makes moot. */
  size?: InputSize;
  /** Error state: sets `aria-invalid`, so it isn't colour only. */
  invalid?: boolean;
}

export function Input({
  size = "base",
  invalid = false,
  type = "text",
  className,
  "aria-invalid": ariaInvalid,
  ...rest
}: InputProps) {
  const classes = [
    "input",
    size !== "base" && `input--${size}`,
    invalid && "input--invalid",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // invalid wins over a forwarded aria-invalid, so the error state always
  // reaches assistive tech, not just the border colour.
  return (
    <input
      className={classes}
      type={type}
      aria-invalid={invalid || ariaInvalid || undefined}
      {...rest}
    />
  );
}
