import type { ComponentProps } from "react";
import "./Badge.css";

export type BadgeVariant =
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "danger"
  | "warning"
  | "info"
  | "light"
  | "dark";

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant;
  /** Fully rounded ends, with a little more inline padding. */
  pill?: boolean;
}

export function Badge({
  variant = "default",
  pill = false,
  className,
  ...rest
}: BadgeProps) {
  const classes = [
    "badge",
    `badge--${variant}`,
    pill && "badge--pill",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <span className={classes} {...rest} />;
}
