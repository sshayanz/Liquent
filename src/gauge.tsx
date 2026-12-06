import { forwardRef, type CSSProperties, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { cx } from "./internal/cx";

export interface GaugeProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Where it stands, between `min` and `max`. */
  value: number;
  min?: number;
  max?: number;
  /**
   * `circular` is an open ring with the value in it, as a Lock Screen
   * widget's; `linear` a bar with a dot on it, as a battery's or a
   * forecast's.
   */
  variant?: "circular" | "linear";
  /** What's shown in the ring, or beside the bar: the value by default. */
  label?: ReactNode;
  /** The ends' labels, as "0" and "100" or "L" and "H". */
  minLabel?: ReactNode;
  maxLabel?: ReactNode;
  /** Any CSS colour for the filled part; for a linear gauge, a gradient for the whole bar too, as a forecast's is. */
  tint?: string;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

// An open ring, as SwiftUI's accessoryCircular gauge: its gap at the bottom,
// a quarter of the circle.
const R = 20;
const SWEEP = 270;
const LENGTH = (2 * Math.PI * R * SWEEP) / 360;

/**
 * A value within a range, shown, not set: SwiftUI's Gauge. A ring with the
 * value in it, or a bar with a dot. A screen reader reads it as a meter.
 */
export const Gauge: ForwardRefExoticComponent<GaugeProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  GaugeProps
>(function Gauge({ value, min = 0, max = 100, variant = "circular", label, minLabel, maxLabel, tint, className, style, ...props }, ref) {
  const share = max > min ? (clamp(value, min, max) - min) / (max - min) : 0;
  const shown = label ?? Math.round(value);
  const look = { ...style, "--lq-gauge": share, ...(tint ? { "--lq-gauge-tint": tint } : {}) } as CSSProperties;
  return (
    <div
      ref={ref}
      role="meter"
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      className={cx("lq-gauge", className)}
      data-variant={variant}
      data-gradient={tint?.includes("gradient(") ? "" : undefined}
      style={look}
      {...props}
    >
      {variant === "circular" ? (
        <>
          <svg className="lq-gauge-ring" viewBox="0 0 48 48" aria-hidden>
            <circle className="lq-gauge-track" cx="24" cy="24" r={R} strokeDasharray={`${LENGTH.toFixed(2)} 999`} />
            <circle
              className="lq-gauge-fill"
              cx="24"
              cy="24"
              r={R}
              strokeDasharray={`${(LENGTH * share).toFixed(2)} 999`}
            />
          </svg>
          <span className="lq-gauge-value">{shown}</span>
          {(minLabel != null || maxLabel != null) && (
            <span className="lq-gauge-ends" aria-hidden>
              <span>{minLabel}</span>
              <span>{maxLabel}</span>
            </span>
          )}
        </>
      ) : (
        <>
          {label !== null && <span className="lq-gauge-value">{shown}</span>}
          <span className="lq-gauge-bar" aria-hidden>
            <span className="lq-gauge-dot" />
          </span>
          {(minLabel != null || maxLabel != null) && (
            <span className="lq-gauge-ends" aria-hidden>
              <span>{minLabel}</span>
              <span>{maxLabel}</span>
            </span>
          )}
        </>
      )}
    </div>
  );
});
