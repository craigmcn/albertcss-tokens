import type { ComponentProps } from "react";
import "./Link.css";

export type LinkVariant = "default" | "inherit";

// href is required: an anchor without one isn't focusable and has no link role.
export interface LinkProps extends Omit<ComponentProps<"a">, "href"> {
  href: string;
  /** `inherit` takes the parent's colour with no underline until hover: for a link that is a whole heading. */
  variant?: LinkVariant;
  /** Keep the unvisited colour once visited, for navigation links. */
  permanent?: boolean;
}

export function Link({
  variant = "default",
  permanent = false,
  className,
  ...rest
}: LinkProps) {
  const classes = [
    "link",
    variant === "inherit" && "link--inherit",
    permanent && "link--permanent",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <a className={classes} {...rest} />;
}
