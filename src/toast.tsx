import { useEffect, useRef, useState, useSyncExternalStore, type JSX, type ReactNode } from "react";

import { cx } from "./internal/cx";
import { useLabels } from "./locale";

export interface ToastOptions {
  /** More about it, under the title. */
  description?: ReactNode;
  /** Drawn ahead of the title. */
  icon?: ReactNode;
  /** A button on it, such as Undo. Pressing it closes the toast. */
  action?: { label: ReactNode; onSelect: () => void };
  /** How long it stays, in ms. `Infinity` keeps it until it's closed. */
  duration?: number;
}

interface Toast extends ToastOptions {
  id: number;
  title: ReactNode;
  leaving: boolean;
}

// The toasts on show, in the order they came, shared by every Toaster.
let toasts: Toast[] = [];
let next = 0;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

const LEAVE = 260;

/** Takes a toast away: it slides back up and is gone. */
export function dismissToast(id: number): void {
  if (!toasts.some((each) => each.id === id && !each.leaving)) return;
  toasts = toasts.map((each) => (each.id === id ? { ...each, leaving: true } : each));
  changed();
  setTimeout(() => {
    toasts = toasts.filter((each) => each.id !== id);
    changed();
  }, LEAVE);
}

/**
 * Shows a toast: a banner of glass that drops in from the top, as an iOS
 * notification does, says one thing, and goes by itself. Returns its id, to
 * take it away sooner with `dismissToast`. A `Toaster` must be on the page.
 */
export function toast(title: ReactNode, options: ToastOptions = {}): number {
  const id = ++next;
  // Three at most: the oldest goes to make room.
  const shown = toasts.filter((each) => !each.leaving);
  if (shown.length >= 3) dismissToast(shown[0]!.id);
  toasts = [...toasts, { id, title, leaving: false, ...options }];
  changed();
  return id;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

function Item({ item }: { item: Toast }) {
  const labels = useLabels();
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ id: number; y: number } | null>(null);
  const { duration = 4000 } = item;

  useEffect(() => {
    if (paused || item.leaving || !Number.isFinite(duration)) return;
    const gone = setTimeout(() => dismissToast(item.id), duration);
    return () => clearTimeout(gone);
  }, [paused, item.leaving, item.id, duration]);

  return (
    <div
      ref={ref}
      role="status"
      className="lq-glass lq-toast"
      data-leaving={item.leaving ? "" : undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      // Pushed up, as a notification is, it goes.
      onPointerDown={(event) => {
        if ((event.target as HTMLElement).closest("button")) return;
        drag.current = { id: event.pointerId, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (drag.current?.id !== event.pointerId) return;
        const by = Math.min(0, event.clientY - drag.current.y);
        ref.current!.style.translate = `0 ${by}px`;
      }}
      onPointerUp={(event) => {
        if (drag.current?.id !== event.pointerId) return;
        const by = event.clientY - drag.current.y;
        drag.current = null;
        ref.current!.style.removeProperty("translate");
        if (by < -24) dismissToast(item.id);
      }}
    >
      {item.icon != null && (
        <span className="lq-toast-icon" aria-hidden>
          {item.icon}
        </span>
      )}
      <div className="lq-toast-text">
        <div className="lq-toast-title">{item.title}</div>
        {item.description != null && <div className="lq-toast-description">{item.description}</div>}
      </div>
      {item.action && (
        <button
          type="button"
          className="lq-toast-action"
          onClick={() => {
            item.action!.onSelect();
            dismissToast(item.id);
          }}
        >
          {item.action.label}
        </button>
      )}
      <button type="button" className="lq-toast-close" aria-label={labels.close} onClick={() => dismissToast(item.id)}>
        <svg viewBox="0 0 16 16" aria-hidden>
          <path d="m4.5 4.5 7 7m0-7-7 7" />
        </svg>
      </button>
    </div>
  );
}

export interface ToasterProps {
  className?: string;
}

/** Where toasts show: across the top of the window. Put one on the page, once. */
export function Toaster({ className }: ToasterProps): JSX.Element {
  const shown = useSyncExternalStore(
    subscribe,
    () => toasts,
    () => toasts,
  );
  return (
    <section className={cx("lq-toaster", className)} aria-live="polite" aria-relevant="additions">
      {shown.map((item) => (
        <Item key={item.id} item={item} />
      ))}
    </section>
  );
}
