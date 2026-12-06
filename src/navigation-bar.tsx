import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type ReactNode,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";

export interface NavigationBarProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** The page's title: large under the bar, and in the bar once that's scrolled under it. */
  title: ReactNode;
  /** Whether the title starts large, as iOS's large titles do. Without, it's always in the bar. */
  large?: boolean;
  /** At the bar's start: a back button, usually a Button with an icon. */
  leading?: ReactNode;
  /** At the bar's end: a few Buttons, which iOS 26 groups in one capsule of glass. */
  trailing?: ReactNode;
  /** A line under the large title, as Mail's "Updated just now". */
  subtitle?: ReactNode;
}

// The element a page scrolls in: the nearest one that scrolls, or the window.
function scroller(element: HTMLElement): HTMLElement | Window {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
  }
  return window;
}

/**
 * iOS's navigation bar: buttons at either end, and a large title under it
 * that, scrolled up under the bar, becomes the bar's own small title. The bar
 * is clear over the top of the page and turns to glass once something is
 * under it. It stays at the top of what scrolls; the large title scrolls with
 * the page.
 */
export const NavigationBar: ForwardRefExoticComponent<NavigationBarProps & RefAttributes<HTMLElement>> = /* @__PURE__ */ forwardRef<
  HTMLElement,
  NavigationBarProps
>(function NavigationBar({ title, large = true, leading, trailing, subtitle, className, ...props }, forwardedRef) {
  const bar = useRef<HTMLElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => bar.current!);
  // Whether the large title has gone under the bar, and whether anything has.
  const [collapsed, setCollapsed] = useState(!large);
  const [under, setUnder] = useState(false);

  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    const on = scroller(element);
    let frame = 0;
    const look = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const top = on === window ? 0 : (on as HTMLElement).getBoundingClientRect().top;
      const scrolled = on === window ? window.scrollY : (on as HTMLElement).scrollTop;
      setUnder(scrolled > 0.5);
      const large = heading.current;
      if (!large || !large.offsetHeight) return setCollapsed(!large);
      // Collapsed once the large title's words are half under the bar.
      const words = large.firstElementChild?.getBoundingClientRect() ?? large.getBoundingClientRect();
      setCollapsed(words.top + words.height / 2 < Math.max(box.bottom, top));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(look);
    };
    look();
    on.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      on.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [large]);

  const inline = !large || collapsed;
  return (
    <>
      <header
        ref={bar}
        className={cx("lq-nav-bar", className)}
        data-collapsed={inline ? "" : undefined}
        data-under={under ? "" : undefined}
        {...props}
      >
        <span className="lq-glass lq-nav-bar-glass" aria-hidden />
        <div className="lq-nav-bar-leading">{leading}</div>
        {/* The large title is the page's heading; the bar's copy of it is only seen. */}
        {large ? (
          <div className="lq-nav-bar-title" aria-hidden>
            {title}
          </div>
        ) : (
          <h1 className="lq-nav-bar-title">{title}</h1>
        )}
        <div className="lq-nav-bar-trailing">{trailing}</div>
      </header>
      {large && (
        <div ref={heading} className="lq-nav-bar-large">
          <h1>{title}</h1>
          {subtitle != null && <p>{subtitle}</p>}
        </div>
      )}
    </>
  );
});
