import {
  forwardRef,
  useId,
  useRef,
  type CSSProperties,
  type ElementType,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { useRefraction } from "./internal/refraction";

export interface ListProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** Small capitals over the group, as a Settings section's heading. */
  header?: ReactNode;
  /** A line or two of help under the group. */
  footer?: ReactNode;
}

/**
 * A group of rows on a card of glass, as iOS's inset grouped lists are in
 * Settings: a heading over it, rows split by hairlines that start where the
 * text does, and a note under it.
 */
export const List: ForwardRefExoticComponent<ListProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  ListProps
>(function List({ header, footer, className, children, "aria-label": label, ...props }, ref) {
  const id = useId();
  const rows = useRef<HTMLDivElement>(null);
  useRefraction(rows);
  return (
    <div ref={ref} className={cx("lq-list", className)} {...props}>
      {header != null && (
        <div id={`${id}-header`} className="lq-list-header">
          {header}
        </div>
      )}
      <div
        ref={rows}
        className="lq-glass lq-list-rows"
        role="list"
        aria-label={label}
        aria-labelledby={label === undefined && header != null ? `${id}-header` : undefined}
      >
        {children}
      </div>
      {footer != null && <div className="lq-list-footer">{footer}</div>}
    </div>
  );
});

export interface ListItemProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** What the row is. */
  label: ReactNode;
  /** A smaller line under the label. */
  description?: ReactNode;
  /** Drawn ahead of the label: an icon, alone or on a tinted square (`iconTint`), as Settings' are. */
  icon?: ReactNode;
  /** Any CSS colour: the icon is drawn white on a rounded square of it. */
  iconTint?: string;
  /** The row's value, in grey at its end, as "Wi-Fi … Home". */
  detail?: ReactNode;
  /**
   * What ends the row: a chevron for a row that opens something, a check for
   * the chosen one of a list of choices, or a control of its own (a Switch).
   * A row with `href` or `onClick` has a chevron unless told otherwise.
   */
  accessory?: "chevron" | "check" | "none" | ReactNode;
  /** Makes the row a link. */
  href?: string;
  /** A link component to draw it with, such as a router's. */
  link?: ElementType;
  /** Makes the row a button. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Red, for a row that deletes or signs out. */
  destructive?: boolean;
  disabled?: boolean;
}

const chevron = (
  <svg className="lq-list-chevron" viewBox="0 0 8 14" aria-hidden>
    <path d="m1.5 1.5 5 5.5-5 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const check = (
  <svg className="lq-list-check" viewBox="0 0 16 14" aria-hidden>
    <path d="m1.5 7.5 4.5 4.5 8.5-10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * One row of a List: an optional icon, a label with a line under it, a value
 * at its end, and a chevron, a check or a control. With `href` it's a link,
 * with `onClick` a button, and it lights while pressed, as a table cell does.
 */
export const ListItem: ForwardRefExoticComponent<ListItemProps & RefAttributes<HTMLElement>> = /* @__PURE__ */ forwardRef<
  HTMLElement,
  ListItemProps
>(function ListItem(
  { label, description, icon, iconTint, detail, accessory, href, link: Link = "a", onClick, destructive, disabled, className, style, ...props },
  ref,
) {
  const acts = href !== undefined || onClick !== undefined;
  const end = accessory === undefined ? (acts ? "chevron" : "none") : accessory;
  const body = (
    <>
      {icon != null && (
        <span className="lq-list-icon" data-tinted={iconTint ? "" : undefined} aria-hidden>
          {icon}
        </span>
      )}
      <span className="lq-list-text">
        <span className="lq-list-label">{label}</span>
        {description != null && <span className="lq-list-description">{description}</span>}
      </span>
      {detail != null && <span className="lq-list-detail">{detail}</span>}
      {end === "chevron" ? chevron : end === "check" ? check : end === "none" ? null : <span className="lq-list-accessory">{end}</span>}
    </>
  );
  const shared = {
    className: cx("lq-list-item", className),
    "data-destructive": destructive ? "" : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-acts": acts ? "" : undefined,
    style: iconTint ? ({ ...style, "--lq-list-icon-tint": iconTint } as CSSProperties) : style,
  };
  // The row is the list's item; what it does, a link or a button, is inside it, filling it.
  if (href !== undefined && !disabled)
    return (
      <div role="listitem" className="lq-list-cell">
        <Link ref={ref} href={href} onClick={onClick} {...shared} {...props}>
          {body}
        </Link>
      </div>
    );
  if (onClick !== undefined)
    return (
      <div role="listitem" className="lq-list-cell">
        <button ref={ref as never} type="button" onClick={onClick} disabled={disabled} {...shared} {...props}>
          {body}
        </button>
      </div>
    );
  return (
    <div ref={ref as never} role="listitem" aria-disabled={disabled || undefined} {...shared} {...props}>
      {body}
    </div>
  );
});
