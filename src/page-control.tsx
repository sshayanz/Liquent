import { forwardRef, useRef, type ForwardRefExoticComponent, type HTMLAttributes, type RefAttributes } from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useRefraction } from "./internal/refraction";
import { useLabels } from "./locale";

export interface PageControlProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  /** How many pages there are. */
  count: number;
  /** The page shown, from 0, when controlled. */
  value?: number;
  /** The page shown at first, when uncontrolled. */
  defaultValue?: number;
  onValueChange?: (page: number) => void;
}

/**
 * A row of dots, one a page, the current one lit, on a capsule of glass: iOS's
 * page control. A dot pressed, or the arrow keys, turn to that page.
 */
export const PageControl: ForwardRefExoticComponent<PageControlProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  PageControlProps
>(function PageControl({ count, value: controlled, defaultValue = 0, onValueChange, className, ...props }, forwardedRef) {
  const [page, setPage] = useControllable(controlled, defaultValue, onValueChange);
  const labels = useLabels();
  const glass = useRef<HTMLDivElement>(null);
  useRefraction(glass);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const turn = (to: number) => {
    const next = Math.min(count - 1, Math.max(0, to));
    setPage(next);
    dots.current[next]?.focus();
  };
  return (
    <div
      ref={(element) => {
        glass.current = element;
        if (typeof forwardedRef === "function") forwardedRef(element);
        else if (forwardedRef) forwardedRef.current = element;
      }}
      role="group"
      className={cx("lq-glass lq-page-control", className)}
      onKeyDown={(event) => {
        // The arrows turn the way the pages run: right to left, the left arrow goes forward.
        const at = event.currentTarget;
        const rtl = getComputedStyle(at).direction === "rtl" || at.closest("[dir]")?.getAttribute("dir") === "rtl";
        const forward = rtl ? "ArrowLeft" : "ArrowRight";
        const back = rtl ? "ArrowRight" : "ArrowLeft";
        if (event.key === forward) turn(page + 1);
        else if (event.key === back) turn(page - 1);
        else if (event.key === "Home") turn(0);
        else if (event.key === "End") turn(count - 1);
        else return;
        event.preventDefault();
      }}
      {...props}
    >
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          ref={(element) => {
            dots.current[index] = element;
          }}
          type="button"
          className="lq-page-dot"
          aria-label={labels.page.replace("{page}", String(index + 1)).replace("{count}", String(count))}
          aria-current={index === page ? "page" : undefined}
          tabIndex={index === page ? 0 : -1}
          onClick={() => setPage(index)}
        />
      ))}
    </div>
  );
});
