import { forwardRef, useEffect, useId, useRef, type ForwardRefExoticComponent, type HTMLAttributes, type ReactNode, type RefAttributes } from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";

export interface DisclosureProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "onToggle"> {
  /** The row that opens and closes it. */
  label: ReactNode;
  /** Whether it's open, when controlled. */
  open?: boolean;
  /** Whether it's open at first, when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * A row with a chevron that opens to show more under it, and closes again:
 * SwiftUI's DisclosureGroup. The chevron turns down as it opens, and what's
 * under it grows into place.
 */
export const Disclosure: ForwardRefExoticComponent<DisclosureProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  DisclosureProps
>(function Disclosure({ label, open: controlled, defaultOpen = false, onOpenChange, className, children, ...props }, ref) {
  const [open, setOpen] = useControllable(controlled, defaultOpen, onOpenChange);
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  // Closed, it's out of reach as well as out of sight: set by hand, as React 18 and 19 spell inert differently.
  useEffect(() => {
    if (panel.current) panel.current.inert = !open;
  }, [open]);
  return (
    <div ref={ref} className={cx("lq-disclosure", className)} data-open={open ? "" : undefined} {...props}>
      <button id={`${id}-label`} type="button" className="lq-disclosure-label" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <span className="lq-disclosure-text">{label}</span>
        <svg className="lq-disclosure-chevron" viewBox="0 0 8 14" aria-hidden>
          <path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div ref={panel} id={id} role="region" aria-labelledby={`${id}-label`} className="lq-disclosure-panel" aria-hidden={!open || undefined}>
        <div className="lq-disclosure-content">{children}</div>
      </div>
    </div>
  );
});
