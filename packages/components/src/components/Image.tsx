import type { ComponentProps } from "react";
import "./Image.css";

export type ImageShape = "rounded" | "round";
export type ImageRatio = "1x1" | "4x3" | "3x2" | "16x9" | "21x9" | "9x16";

// alt is required: "" marks a decorative image, and leaving it out makes
// screen readers read the file name instead.
export interface ImageProps extends Omit<ComponentProps<"img">, "alt"> {
  alt: string;
  /** `rounded` uses `radius.xl`; `round` a circle (from a square image, or with `ratio="1x1"`). */
  shape?: ImageShape;
  /** A 0.25rem frame in the page's background colour. */
  padded?: boolean;
  /** A `border.width.base` border in `semantic.image.border`. */
  bordered?: boolean;
  /** Padded and bordered with a small radius; a `shape` replaces the radius. */
  thumbnail?: boolean;
  /** Crops the image to fill a box of this ratio. */
  ratio?: ImageRatio;
  /** Dims the image in dark mode; turn off for logos and diagrams whose colours must stay exact. */
  dim?: boolean;
}

export function Image({
  shape,
  padded = false,
  bordered = false,
  thumbnail = false,
  ratio,
  dim = true,
  className,
  ...rest
}: ImageProps) {
  const classes = [
    "img",
    thumbnail && "img--thumbnail",
    padded && "img--padded",
    bordered && "img--bordered",
    shape && `img--${shape}`,
    ratio && `img--${ratio}`,
    !dim && "img--no-dim",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <img className={classes} {...rest} />;
}
