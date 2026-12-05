import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type JSX,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { anchor, raise, type Align, type Side } from "./internal/anchor";

export interface TooltipProps {
  /** What it says: a few words. */
  content: ReactNode;
  /** What it's about: one element, which it's attached to. */
  children: ReactElement;
  /** Which side it shows on, where there's room. */
  side?: Side;
  align?: Align;
  /** How long the pointer rests before it shows, in ms. With the keyboard it shows at once. */
  delay?: number;
}

/**
 * A few words in a capsule of glass, shown when the pointer rests on
 * something or the keyboard reaches it, as macOS's help tags. A touch doesn't
 * show it: what it says must be found another way there too.
 */
export function Tooltip({ content, children, side = "top", align = "center", delay = 500 }: TooltipProps): JSX.Element {
  const [shown, setShown] = useState(false);
  const holder = useRef<HTMLSpanElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const id = useId();

  const show = (now: boolean) => {
    clearTimeout(timer.current);
    if (now) setShown(true);
    else timer.current = window.setTimeout(() => setShown(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setShown(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const card = tip.current;
    const at = holder.current?.firstElementChild as HTMLElement | null;
    if (!shown || !card || !at) return;
    raise(card);
    anchor(card, at, side, align, 6);
    card.dataset.state = "open";
    const key = (event: KeyboardEvent) => event.key === "Escape" && hide();
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [shown, side, align]);

  const child = isValidElement<Record<string, unknown>>(children) ? cloneElement(children, { "aria-describedby": shown ? id : undefined }) : children;
  return (
    <>
      <span
        ref={holder}
        className="lq-tooltip-anchor"
        onPointerEnter={(event) => event.pointerType !== "touch" && show(false)}
        onPointerLeave={hide}
        onPointerDown={hide}
        onFocus={(event) => event.target.matches(":focus-visible") && show(true)}
        onBlur={hide}
      >
        {child}
      </span>
      {shown &&
        typeof document !== "undefined" &&
        createPortal(
          <div ref={tip} id={id} role="tooltip" className="lq-glass lq-tooltip" data-state="closed">
            {content}
          </div>,
          document.body,
        )}
    </>
  );
}
