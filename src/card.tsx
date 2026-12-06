import { forwardRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { Glass, type GlassProps } from "./glass";
import { cx } from "./internal/cx";

export interface CardProps extends GlassProps {
  /**
   * One of iOS's widget sizes, in points: `small` 170 square, `medium` 364 by
   * 170, `large` 364 by 382. Left out, it's as large as what it holds.
   */
  size?: "small" | "medium" | "large";
}

/**
 * A card of glass with a widget's corners and padding, for a small piece of
 * content over a picture: a forecast, an appointment, a summary. Built from
 * CardHeader, CardTitle, CardDescription and CardFooter, or anything else.
 * `interactive` has it answer a press, as a widget does.
 */
export const Card: ForwardRefExoticComponent<CardProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  CardProps
>(function Card({ size, className, ...props }, ref) {
  return <Glass ref={ref} className={cx("lq-card", className)} data-size={size} {...props} />;
});

export interface CardHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Drawn ahead of the title, as a widget's app icon or symbol. */
  icon?: ReactNode;
}

/** The card's top line: an icon, and its title and description beside it. */
export const CardHeader: ForwardRefExoticComponent<CardHeaderProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  CardHeaderProps
>(function CardHeader({ icon, className, children, ...props }, ref) {
  return (
    <div ref={ref} className={cx("lq-card-header", className)} {...props}>
      {icon != null && (
        <span className="lq-card-icon" aria-hidden>
          {icon}
        </span>
      )}
      <div className="lq-card-heading">{children}</div>
    </div>
  );
});

/** The card's title, in a widget's semibold. */
export const CardTitle: ForwardRefExoticComponent<HTMLAttributes<HTMLHeadingElement> & RefAttributes<HTMLHeadingElement>> =
  /* @__PURE__ */ forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(function CardTitle({ className, ...props }, ref) {
    return <h3 ref={ref} className={cx("lq-card-title", className)} {...props} />;
  });

/** A line under the title, a little smaller and fainter. */
export const CardDescription: ForwardRefExoticComponent<HTMLAttributes<HTMLParagraphElement> & RefAttributes<HTMLParagraphElement>> =
  /* @__PURE__ */ forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(function CardDescription({ className, ...props }, ref) {
    return <p ref={ref} className={cx("lq-card-description", className)} {...props} />;
  });

/** The card's last line, at its bottom however tall it is: a time, a total, a button. */
export const CardFooter: ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(function CardFooter({ className, ...props }, ref) {
  return <div ref={ref} className={cx("lq-card-footer", className)} {...props} />;
});
