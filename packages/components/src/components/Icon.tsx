import type { ComponentProps } from "react";
import "./Icon.css";

export interface IconProps extends ComponentProps<"span"> {
  /** A 1.25em-wide box, centred, so icons line up in a column. */
  fixedWidth?: boolean;
  /** Names a meaningful icon for screen readers; without one it's decorative and hidden. */
  label?: string;
}

export function Icon({
  fixedWidth = false,
  label,
  className,
  ...rest
}: IconProps) {
  const classes = ["icon", fixedWidth && "icon--fw", className]
    .filter(Boolean)
    .join(" ");
  // Most icons repeat the words beside them, so hidden unless labelled.
  const a11y = label
    ? { role: "img", "aria-label": label }
    : { "aria-hidden": true };

  return <span className={classes} {...a11y} {...rest} />;
}
