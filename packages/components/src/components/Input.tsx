import type { InputHTMLAttributes } from "react";
import "./Input.css";

export type InputSize = "sm" | "base" | "lg";

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size"
> {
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

  return (
    <input
      className={classes}
      type={type}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
}
