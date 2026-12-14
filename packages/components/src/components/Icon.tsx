import type { ComponentProps } from "react";
import "./Icon.css";

/** Font Awesome's relative sizes; leave unset for the text's own size. */
export type IconSize = "2xs" | "xs" | "sm" | "lg" | "xl" | "2xl";

export interface IconProps extends ComponentProps<"span"> {
  /** Relative to the text around it: 2xs is 0.625em, 2xl is 2em. */
  size?: IconSize;
  /** A 1.25em-wide box, centred, so icons line up in a column. */
  fixedWidth?: boolean;
  /** Names a meaningful icon for screen readers (as `aria-label` does); without one it's hidden. */
  label?: string;
}

export function Icon({
  size,
  fixedWidth = false,
  label,
  className,
  ...rest
}: IconProps) {
  const classes = [
    "icon",
    size && `icon--${size}`,
    fixedWidth && "icon--fw",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  // Most icons repeat the words beside them, so hidden unless labelled. An
  // aria-label passed directly counts too, or it would be hidden unheard.
  const name = label ?? rest["aria-label"];
  const a11y = name
    ? { role: "img", "aria-label": name }
    : { "aria-hidden": true };

  return <span className={classes} {...a11y} {...rest} />;
}
