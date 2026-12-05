import {
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from "react";
import { createPortal } from "react-dom";

import { anchor, raise, type Align, type Side } from "./internal/anchor";
import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useRefraction } from "./internal/refraction";

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, "content"> {
  /** What opens it: a Button, usually. It's told whether the popover is open, for assistive technology. */
  trigger: ReactElement;
  /** What the popover holds. */
  children?: ReactNode;
  /** Whether it's open, when controlled. */
  open?: boolean;
  /** Whether it starts open, when uncontrolled. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Which side of the trigger it opens on, where there's room. */
  side?: Side;
  /** Which of the trigger's edges it lines up with. */
  align?: Align;
  /** Names it for assistive technology. */
  "aria-label"?: string;
}

// How long its card takes to shrink back into the trigger before it's gone.
const LEAVE = 180;

/**
 * A card of glass that opens from a button and holds anything: settings, a
 * picker, a few lines. It grows out of the button and shrinks back into it, as
 * an iOS popover does; Escape or a press outside closes it, and focus goes
 * back to the button.
 */
export const Popover: ForwardRefExoticComponent<PopoverProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  PopoverProps
>(function Popover({ trigger, children, open: controlled, defaultOpen = false, onOpenChange, side = "bottom", align = "center", className, ...props }, forwardedRef) {
  const [open, setOpen] = useControllable(controlled, defaultOpen, onOpenChange);
  const [shown, setShown] = useState(open);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => cardRef.current!);
  const id = useId();
  useRefraction(cardRef);

  // Shown as soon as it opens; gone once it has shrunk back.
  if (open && !shown) setShown(true);
  useEffect(() => {
    if (open || !shown) return;
    const gone = setTimeout(() => setShown(false), LEAVE);
    return () => clearTimeout(gone);
  }, [open, shown]);

  useEffect(() => {
    const card = cardRef.current;
    const at = anchorRef.current?.firstElementChild as HTMLElement | null;
    if (!shown || !card || !at) return;
    raise(card);
    const place = () => anchor(card, at, side, align);
    place();
    if (!open) return;
    card.dataset.state = "open";
    card.focus({ preventScroll: true });
    const away = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!card.contains(target) && !anchorRef.current!.contains(target)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      at.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("keydown", key);
    addEventListener("resize", place);
    addEventListener("scroll", place, true);
    return () => {
      card.dataset.state = "closed";
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("keydown", key);
      removeEventListener("resize", place);
      removeEventListener("scroll", place, true);
    };
  }, [shown, open, side, align, setOpen]);

  const opener = isValidElement<Record<string, unknown>>(trigger)
    ? cloneElement(trigger, { "aria-expanded": open, "aria-controls": shown ? id : undefined, "aria-haspopup": "dialog" })
    : trigger;

  return (
    <>
      <span ref={anchorRef} className="lq-popover-anchor" onClick={() => setOpen(!open)}>
        {opener}
      </span>
      {shown &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={cardRef}
            id={id}
            role="dialog"
            tabIndex={-1}
            className={cx("lq-glass lq-popover-card", className)}
            data-state="closed"
            {...props}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
});
