import { createElement, type ComponentProps } from "react";
import "./List.css";

export type ListMarker =
  "disc" | "circle" | "square" | "decimal" | "alpha" | "roman" | "none";
export type ListVariant = "default" | "inline" | "divided";

interface ListOptions {
  /** Left out, the element's own: `disc` for a `ul`, `decimal` for an `ol`. Ignored by inline and divided. */
  marker?: ListMarker;
  variant?: ListVariant;
}

// A union, so a ul's ref types as a ul's and start or reversed only fit an ol.
// No type attribute: the marker sets the numbering, and the two would conflict.
export type ListProps = ListOptions &
  (
    | ({ as?: "ul"; start?: never; reversed?: never } & Omit<
        ComponentProps<"ul">,
        "type"
      >)
    | ({ as: "ol" } & Omit<ComponentProps<"ol">, "type">)
  );

export function List({
  as: Tag = "ul",
  marker,
  variant = "default",
  className,
  role,
  ...rest
}: ListProps) {
  const plain = variant !== "default";
  // A marker given is always a class, even the element's own: a nested ul
  // gets circle from the browser, so marker="disc" must be able to win.
  const classes = [
    "list",
    plain && `list--${variant}`,
    !plain && marker && `list--${marker}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  // Safari drops list semantics with list-style: none, so the role restores them.
  const listRole = role ?? (plain || marker === "none" ? "list" : undefined);

  // TypeScript can't tie Tag to its half of the union; createElement accepts it.
  return createElement(Tag, { className: classes, role: listRole, ...rest });
}

export type DescriptionListProps = ComponentProps<"dl">;

/** Its children are `<dt>` terms and `<dd>` descriptions. */
export function DescriptionList({ className, ...rest }: DescriptionListProps) {
  return (
    <dl className={["dlist", className].filter(Boolean).join(" ")} {...rest} />
  );
}
