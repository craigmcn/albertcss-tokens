import type { HTMLAttributes, ReactNode } from "react";
import "./Card.css";

export type CardVariant =
  | "default"
  | "primary"
  | "secondary"
  | "danger"
  | "info"
  | "success"
  | "warning";

export interface CardProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  variant?: CardVariant;
  title?: ReactNode;
  children?: ReactNode;
}

export function Card({
  variant = "default",
  title,
  children,
  className,
  ...rest
}: CardProps) {
  const classes = ["card", `card--${variant}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} {...rest}>
      {title !== undefined && <div className="card__title">{title}</div>}
      <div className="card__body">{children}</div>
    </div>
  );
}
