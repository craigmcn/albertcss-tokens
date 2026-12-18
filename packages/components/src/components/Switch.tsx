import type { ComponentProps, ReactNode } from "react";
import { checkLabelClass, type CheckSize } from "./Checkbox";
import "./Checkbox.css";
import "./Switch.css";

export interface SwitchProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "children" | "role"
> {
  /** The label text. Leave it out only with an `aria-label`. */
  children?: ReactNode;
  size?: CheckSize;
  /** Error state: sets `aria-invalid`, so it isn't colour only. */
  invalid?: boolean;
  /** On the label, the root element; every other prop goes to the input. */
  className?: string;
}

export function Switch({
  children,
  size = "base",
  invalid = false,
  className,
  "aria-invalid": ariaInvalid,
  ...rest
}: SwitchProps) {
  return (
    <label className={checkLabelClass(size, className)}>
      <input
        type="checkbox"
        role="switch"
        className="switch"
        aria-invalid={invalid || ariaInvalid || undefined}
        {...rest}
      />
      {children != null && children !== false && children !== "" && (
        <span className="check__label">{children}</span>
      )}
    </label>
  );
}
