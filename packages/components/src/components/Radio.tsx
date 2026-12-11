import type { ComponentProps, ReactNode } from "react";
import { checkLabelClass, type CheckSize } from "./Checkbox";
import "./Checkbox.css";
import "./Radio.css";

export interface RadioProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "children"
> {
  /** The label text. Leave it out only with an `aria-label`. */
  children?: ReactNode;
  size?: CheckSize;
  /** Error state: sets `aria-invalid`; set it on every radio of the group. */
  invalid?: boolean;
  /** On the label, the root element; every other prop goes to the input. */
  className?: string;
}

export function Radio({
  children,
  size = "base",
  invalid = false,
  className,
  "aria-invalid": ariaInvalid,
  ...rest
}: RadioProps) {
  return (
    <label className={checkLabelClass(size, className)}>
      <input
        type="radio"
        className="check__input"
        aria-invalid={invalid || ariaInvalid || undefined}
        {...rest}
      />
      {children != null && children !== false && children !== "" && (
        <span className="check__label">{children}</span>
      )}
    </label>
  );
}
