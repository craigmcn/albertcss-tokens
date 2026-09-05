import type { ButtonHTMLAttributes } from "react";
import "./Button.css";

export type ButtonVariant =
  | "default"
  | "primary"
  | "secondary"
  | "danger"
  | "info"
  | "success"
  | "warning";
export type ButtonSize = "sm" | "base" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = "default",
  size = "base",
  className,
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = ["button", `button--${variant}`, `button--${size}`, className]
    .filter(Boolean)
    .join(" ");

  return <button type={type} className={classes} {...rest} />;
}
