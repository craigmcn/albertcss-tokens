import {
  useCallback,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from "react";
import type { InputSize } from "./Input";
import "./Checkbox.css";

export type CheckSize = InputSize;

export interface CheckboxProps extends Omit<
  ComponentProps<"input">,
  "size" | "type" | "children"
> {
  /** The label text. Leave it out only with an `aria-label`. */
  children?: ReactNode;
  size?: CheckSize;
  /** Error state: sets `aria-invalid`, so it isn't colour only. */
  invalid?: boolean;
  /** Neither checked nor unchecked: a DOM property, so it can't be an attribute. */
  indeterminate?: boolean;
  /** On the label, the root element; every other prop goes to the input. */
  className?: string;
}

/** The label around a checkbox or radio; shared so the two can't drift apart. */
export function checkLabelClass(size: CheckSize, className?: string) {
  return ["check", size !== "base" && `check--${size}`, className]
    .filter(Boolean)
    .join(" ");
}

export function Checkbox({
  children,
  size = "base",
  invalid = false,
  indeterminate = false,
  className,
  ref,
  "aria-invalid": ariaInvalid,
  ...rest
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Every render, not only when the prop changes: a click clears the DOM
  // property, and a controlled parent may keep the prop true. A layout
  // effect, so the first paint already shows the dash.
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  });

  // The caller's ref and ours both need the input.
  const setRef = useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  return (
    <label className={checkLabelClass(size, className)}>
      <input
        ref={setRef}
        type="checkbox"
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

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}
