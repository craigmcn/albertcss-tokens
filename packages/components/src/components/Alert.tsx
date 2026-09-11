import type { HTMLAttributes, ReactNode } from "react";
import "./Alert.css";

export type AlertVariant =
  "default" | "info" | "success" | "danger" | "warning";
export type AlertSize = "sm" | "base";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  size?: AlertSize;
  icon?: ReactNode;
  onClose?: () => void;
  children?: ReactNode;
}

export function Alert({
  variant = "default",
  size = "base",
  icon,
  onClose,
  children,
  className,
  role = "alert",
  ...rest
}: AlertProps) {
  const classes = [
    "alert",
    `alert--${variant}`,
    size === "sm" ? "alert--sm" : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes} role={role} {...rest}>
      {icon !== undefined && <div className="alert__icon">{icon}</div>}
      <div className="alert__text">{children}</div>
      {onClose !== undefined && (
        <button
          type="button"
          className="alert__close"
          aria-label="Close"
          onClick={onClose}
        >
          &times;
        </button>
      )}
    </div>
  );
}
