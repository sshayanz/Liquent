// Glass that follows what's behind it is looked at each frame. When nothing
// has changed for a while, the looking stops, so a page left alone draws
// nothing and its device can rest, as a phone's must. It starts again at
// whatever could move glass or what's behind it: a scroll, a resize, a touch
// or pointer, a key, focus, an animation or transition, a change to the page,
// or something loaded.

/** Frames with nothing changed before looking stops: half a second at 60 frames a second. */
export const STILL_FRAMES = 30;

const sleepers = new Set<() => void>();
let watching: (() => void) | null = null;

const EVENTS = [
  "scroll",
  "resize",
  "wheel",
  "pointerdown",
  "pointermove",
  "pointerup",
  "pointerover",
  "pointerout",
  "touchstart",
  "touchmove",
  "keydown",
  "keyup",
  "focusin",
  "focusout",
  "transitionrun",
  "animationstart",
  "animationiteration",
  "load",
  "play",
  "seeked",
  "visibilitychange",
];

function wake(): void {
  watching?.();
  watching = null;
  const woken = [...sleepers];
  sleepers.clear();
  for (const each of woken) each();
}

function watch(): void {
  if (watching || typeof document === "undefined") return;
  const options = { capture: true, passive: true } as const;
  for (const name of EVENTS) addEventListener(name, wake, options);
  // A change to the page: a style written, an element added, text changed.
  const changes = new MutationObserver(wake);
  changes.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  const fonts = document.fonts;
  fonts?.addEventListener?.("loadingdone", wake);
  const scheme = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
  scheme?.addEventListener?.("change", wake);
  watching = () => {
    for (const name of EVENTS) removeEventListener(name, wake, options);
    changes.disconnect();
    fonts?.removeEventListener?.("loadingdone", wake);
    scheme?.removeEventListener?.("change", wake);
  };
}

/** Calls `woken` once, the next time anything could have changed. */
export function whenStirred(woken: () => void): () => void {
  sleepers.add(woken);
  watch();
  return () => {
    sleepers.delete(woken);
    if (sleepers.size) return;
    watching?.();
    watching = null;
  };
}
