import {
  Children,
  Fragment,
  cloneElement,
  isValidElement,
  useId,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import type { InputSize } from "./Input";
import { Label } from "./Label";
import { Radio } from "./Radio";
import "./Checkbox.css";
import "./FormField.css";

/** The props FormField sets on its control, or on each option of a group. */
export interface FieldControlProps {
  id?: string;
  name?: string;
  type?: string;
  "aria-describedby"?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  size?: InputSize;
}

type FieldKind =
  | {
      /** A fieldset with a legend, for checkboxes, radios or switches. */
      group?: false;
      inline?: never;
      /** One control: Input, Textarea, Select, or a component taking the same props. */
      children: ReactElement<FieldControlProps>;
    }
  | {
      group: true;
      /** Options in a wrapping row instead of a column. */
      inline?: boolean;
      /** The options: Checkbox, Radio or Switch. */
      children: ReactNode;
    };

export type FormFieldProps = Omit<
  HTMLAttributes<HTMLElement>,
  "children" | "id"
> &
  FieldKind & {
    /** The label, or the legend in a group. */
    label: ReactNode;
    /** Below the control, after any error. */
    help?: ReactNode;
    /** When set, it's shown and the control, or every option, is invalid. */
    error?: ReactNode;
    /** Shows the * marker and sets `required` (on radios only, in a group). */
    required?: boolean;
    /** Disables the control, or every option of a group, and dims the label. */
    disabled?: boolean;
    /** Left out, the control's own size (or `base`), so the label matches it. */
    size?: InputSize;
    /** The control's id (the fieldset's, in a group); help and error ids derive from it. */
    id?: string;
  };

const isSet = (node: ReactNode) =>
  node != null && node !== false && node !== "";

const join = (...ids: (string | false | undefined)[]) =>
  ids.filter(Boolean).join(" ") || undefined;

// Options in a fragment (`{cond && <>…</>}`) are still options: Children.map
// would otherwise clone the fragment itself and miss them.
const flatten = (nodes: ReactNode): ReactNode[] =>
  Children.toArray(nodes).flatMap((node) =>
    isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment
      ? flatten(node.props.children)
      : [node],
  );

export function FormField({
  label,
  help,
  error,
  required = false,
  disabled = false,
  size,
  id,
  group = false,
  inline = false,
  children,
  className,
  "aria-describedby": describedBy,
  ...rest
}: FormFieldProps) {
  const ownId = useId();
  const single = group
    ? undefined
    : (Children.only(children) as ReactElement<FieldControlProps>);
  const fieldId = id ?? single?.props.id ?? ownId;
  const errorId = `${fieldId}-error`;
  const helpId = `${fieldId}-help`;
  const invalid = isSet(error);
  // Error first: it's closest to the control and the more urgent of the two.
  const ours = join(invalid && errorId, isSet(help) && helpId);

  const labelText = (
    <>
      {label}
      {required && (
        <>
          {" "}
          <span className="field__required" aria-hidden="true">
            *
          </span>
        </>
      )}
    </>
  );

  const messages = (
    <>
      {invalid && (
        <p className="field__error" id={errorId}>
          <span className="visually-hidden">Error: </span>
          {error}
        </p>
      )}
      {isSet(help) && (
        <p className="field__help" id={helpId}>
          {help}
        </p>
      )}
    </>
  );

  if (single) {
    const controlSize = size ?? single.props.size ?? "base";
    const control = cloneElement(single, {
      id: fieldId,
      size: controlSize,
      "aria-describedby": join(
        single.props["aria-describedby"],
        describedBy,
        ours,
      ),
      ...(invalid && { invalid: true }),
      ...(required && { required: true }),
      ...(disabled && { disabled: true }),
    });
    return (
      <div className={join("field", className)} {...rest}>
        <Label htmlFor={fieldId} size={controlSize}>
          {labelText}
        </Label>
        {control}
        {messages}
      </div>
    );
  }

  const options = flatten(children).map((child, i) => {
    if (!isValidElement<FieldControlProps>(child)) return child;
    const radio = child.type === Radio || child.props.type === "radio";
    return cloneElement(child, {
      key: i,
      ...(size && { size }),
      ...(invalid && { invalid: true }),
      // Unnamed radios would each be a group of one, so they share a name;
      // suffixed, so form.elements[name] can't also find the fieldset.
      ...(radio && { name: child.props.name ?? `${ownId}-option` }),
      // A required checkbox must itself be checked, so only radios get it.
      ...(required && radio && { required: true }),
    });
  });

  return (
    <fieldset
      className={join(
        "field",
        "check-group",
        inline && "check-group--inline",
        className,
      )}
      id={fieldId}
      // The browser disables every control inside a disabled fieldset, so
      // the options need nothing of their own.
      disabled={disabled || undefined}
      aria-describedby={join(describedBy, ours)}
      {...rest}
    >
      <Label as="legend" size={size ?? "base"}>
        {labelText}
      </Label>
      {options}
      {messages}
    </fieldset>
  );
}
