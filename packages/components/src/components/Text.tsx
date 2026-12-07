import type { HTMLAttributes, ReactNode } from "react";
import "./Text.css";

export type TextVariant = "body" | "lede";
export type TextSize = "sm" | "base" | "lg";
export type TextWeight = "light" | "normal" | "semibold";
export type TextTone = "default" | "muted";

export interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  /** Body only; left out, the size is inherited. */
  size?: TextSize;
  /** Body only; left out, the weight is inherited. */
  weight?: TextWeight;
  tone?: TextTone;
  as?: "p" | "span" | "div";
  children?: ReactNode;
}

export function Text({
  variant = "body",
  size,
  weight,
  tone = "default",
  as: Tag = "p",
  children,
  className,
  ...rest
}: TextProps) {
  // The lede sets its own size and weight, so body-only props are dropped.
  const body = variant === "body";
  const classes = [
    "text",
    variant === "lede" && "text--lede",
    body && size && `text--${size}`,
    body && weight && `text--${weight}`,
    tone === "muted" && "text--muted",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
