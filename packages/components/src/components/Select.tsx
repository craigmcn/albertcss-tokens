import type { ComponentProps } from "react";
import type { InputSize } from "./Input";
import "./Input.css";
import "./Select.css";

export type SelectSize = InputSize;

export interface SelectProps extends Omit<ComponentProps<"select">, "size"> {
  /** Replaces the native `size` (rows shown as a list box); use `multiple` for that. */
  size?: SelectSize;
  /** Error state: sets `aria-invalid`, so it isn't colour only. */
  invalid?: boolean;
  /** Text of an empty first option, disabled so it can't be chosen again. Ignored with `multiple`. */
  placeholder?: string;
}

export function Select({
  size = "base",
  invalid = false,
  placeholder,
  className,
  value,
  defaultValue,
  multiple,
  children,
  "aria-invalid": ariaInvalid,
  ...rest
}: SelectProps) {
  // Input's classes, so the two can't drift apart; .select adds the caret and height.
  const classes = [
    "input",
    "select",
    size !== "base" && `input--${size}`,
    invalid && "input--invalid",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  // A list box has no "nothing chosen" line to show, so multiple ignores it.
  const hasPlaceholder = placeholder !== undefined && !multiple;
  // A browser skips a disabled option when it picks the first one, so an
  // uncontrolled select has to start on the placeholder explicitly.
  const startOnPlaceholder =
    hasPlaceholder && value === undefined && defaultValue === undefined;

  // invalid wins over a forwarded aria-invalid, so the error state always
  // reaches assistive tech, not just the border colour.
  return (
    <select
      className={classes}
      value={value}
      defaultValue={startOnPlaceholder ? "" : defaultValue}
      multiple={multiple}
      aria-invalid={invalid || ariaInvalid || undefined}
      {...rest}
    >
      {hasPlaceholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {children}
    </select>
  );
}
