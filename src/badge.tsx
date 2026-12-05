import { forwardRef, type CSSProperties, type ForwardRefExoticComponent, type HTMLAttributes, type RefAttributes } from "react";

import { cx } from "./internal/cx";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** `glass` is a frosted capsule; `filled` takes the accent colour, or `tint`, as an iOS badge's red does. */
  variant?: "glass" | "filled";
  /** Any CSS colour: the fill of a filled badge, the text of a glass one. */
  tint?: string;
}

/** A small capsule beside something, with a count or a word: new mail, a status, a version. */
export const Badge: ForwardRefExoticComponent<BadgeProps & RefAttributes<HTMLSpanElement>> = /* @__PURE__ */ forwardRef<
  HTMLSpanElement,
  BadgeProps
>(function Badge({ variant = "glass", tint, className, style, ...props }, ref) {
  return (
    <span
      ref={ref}
      className={cx("lq-badge", className)}
      data-variant={variant}
      style={tint ? ({ ...style, "--lq-badge-tint": tint } as CSSProperties) : style}
      {...props}
    />
  );
});
