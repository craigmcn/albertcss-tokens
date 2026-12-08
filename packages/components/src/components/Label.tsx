import type { LabelHTMLAttributes, ReactNode } from "react";
import "./Label.css";

export type LabelSize = "sm" | "base" | "lg";

export interface LabelProps extends LabelHTMLAttributes<HTMLElement> {
  /** Left out, the size is inherited from the form around it. */
  size?: LabelSize;
  /** `legend` names a checkbox or radio group; use it as a fieldset's first child. */
  as?: "label" | "legend";
  children?: ReactNode;
}

export function Label({
  size,
  as = "label",
  htmlFor,
  children,
  className,
  ...rest
}: LabelProps) {
  const classes = ["label", size && `label--${size}`, className]
    .filter(Boolean)
    .join(" ");

  // A legend has no for attribute; its fieldset is what it names.
  if (as === "legend") {
    return (
      <legend className={classes} {...rest}>
        {children}
      </legend>
    );
  }

  return (
    <label className={classes} htmlFor={htmlFor} {...rest}>
      {children}
    </label>
  );
}
