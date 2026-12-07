import type { HTMLAttributes, ReactNode } from "react";
import "./Heading.css";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  level?: HeadingLevel;
  children?: ReactNode;
}

export function Heading({
  level = 2,
  children,
  className,
  ...rest
}: HeadingProps) {
  const Tag = `h${level}` as const;
  const classes = ["heading", `heading--${level}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
