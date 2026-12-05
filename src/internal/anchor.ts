/** Which side of what it's anchored to a card opens on. */
export type Side = "top" | "bottom";
/** Which of the anchor's edges a card lines up with: its start, its middle, or its end, as the text runs. */
export type Align = "start" | "center" | "end";

// The least gap a card keeps from the window's sides.
const MARGIN = 8;

/**
 * Puts a fixed card beside what it's anchored to: on the side asked for, or
 * the other one where that has no room and the other has, lined up with the
 * anchor's start, middle or end (its right edge first where text runs right
 * to left), and nudged back inside the window. Its transform grows from the
 * anchor. Returns the side it's on.
 */
export function anchor(card: HTMLElement, to: HTMLElement, side: Side, align: Align, gap = 8): Side {
  const at = to.getBoundingClientRect();
  const width = card.offsetWidth;
  const height = card.offsetHeight;
  const room = document.documentElement.clientWidth || innerWidth;
  const tall = innerHeight;
  const below = at.bottom + gap + height <= tall - MARGIN;
  const above = at.top - gap - height >= MARGIN;
  const placed: Side = side === "bottom" ? (below || !above ? "bottom" : "top") : above || !below ? "top" : "bottom";
  const rtl = getComputedStyle(to).direction === "rtl";
  const start = rtl ? at.right - width : at.left;
  const end = rtl ? at.left : at.right - width;
  const wanted = align === "center" ? at.left + at.width / 2 - width / 2 : align === "start" ? start : end;
  const left = Math.min(Math.max(wanted, MARGIN), Math.max(MARGIN, room - MARGIN - width));
  const top = placed === "bottom" ? at.bottom + gap : at.top - gap - height;
  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
  card.style.transformOrigin = `${Math.min(Math.max(at.left + at.width / 2 - left, 0), width)}px ${placed === "bottom" ? 0 : height}px`;
  card.dataset.side = placed;
  return placed;
}

/** Shows an element in the page's top layer where the browser has one, so nothing on the page clips it or covers it. */
export function raise(card: HTMLElement): void {
  if (typeof card.showPopover !== "function") return;
  card.setAttribute("popover", "manual");
  try {
    card.showPopover();
  } catch {
    card.removeAttribute("popover");
  }
}
