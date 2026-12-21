import type { ComponentProps } from "react";
import "./List.css";

export type ListMarker =
  "disc" | "circle" | "square" | "decimal" | "alpha" | "roman" | "none";
export type ListVariant = "default" | "inline" | "divided";

export interface ListProps extends ComponentProps<"ol"> {
  as?: "ul" | "ol";
  /** Left out, `disc` for a `ul` and `decimal` for an `ol`. Ignored by inline and divided. */
  marker?: ListMarker;
  variant?: ListVariant;
}

export function List({
  as: Tag = "ul",
  marker,
  variant = "default",
  start,
  reversed,
  className,
  role,
  ...rest
}: ListProps) {
  const fallback = Tag === "ol" ? "decimal" : "disc";
  const plain = variant !== "default";
  const classes = [
    "list",
    plain && `list--${variant}`,
    !plain && marker && marker !== fallback && `list--${marker}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  // Safari drops list semantics with list-style: none, so the role restores them.
  const unmarked = plain || marker === "none";

  return Tag === "ol" ? (
    <ol
      className={classes}
      start={start}
      reversed={reversed}
      role={role ?? (unmarked ? "list" : undefined)}
      {...rest}
    />
  ) : (
    <ul
      className={classes}
      role={role ?? (unmarked ? "list" : undefined)}
      {...(rest as ComponentProps<"ul">)}
    />
  );
}

export type DescriptionListProps = ComponentProps<"dl">;

/** Its children are `<dt>` terms and `<dd>` descriptions. */
export function DescriptionList({ className, ...rest }: DescriptionListProps) {
  return (
    <dl className={["dlist", className].filter(Boolean).join(" ")} {...rest} />
  );
}
