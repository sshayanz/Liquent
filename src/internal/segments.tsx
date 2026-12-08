// The engine shared by TabBar and SegmentedControl: a row of choices with one
// selected, under a selection that springs between them, follows a drag, and
// lifts into a lens while held. The two differ in what choosing means (a tab
// bar navigates; a segmented control picks a value), and so in their roles,
// and in how they look, which styles.css sets by their class.

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ElementType,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type JSX,
  type ReactNode,
  type RefAttributes,
} from "react";

import { useControllable } from "./controllable";
import { cx } from "./cx";
import { held } from "./hold";
import { useLayout } from "./layout";
import { createDrawnLens, drawsLens } from "./drawn";
import { createBackdropLens, createLens, quiet, understudy, unseen, type LensOptions } from "./lens";
import { drawsWhole } from "./optics";
import { findBackdrop, glassBetween, kindOf, refractSelection, refractsBackdrop, rehearsing, useRefraction } from "./refraction";
import { createSpring, painted, prefersReducedMotion } from "./spring";

/** One choice: a tab bar's tab, which may have an icon or a link, or a segment. */
export interface SegmentItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  href?: string;
}

export interface SegmentsProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  kind: "tab-bar" | "segmented";
  items: SegmentItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  link?: ElementType;
  /** With a name, the selected value is sent with the form it's in. */
  name?: string;
}

interface Parts {
  bar: HTMLElement;
  glass: HTMLElement;
  /** A segmented control's thumb, under the labels. A tab bar has none. */
  thumb: HTMLElement | null;
  labels: HTMLElement;
  lensed: HTMLElement;
  lens: HTMLElement;
  tint: HTMLElement;
  row: HTMLElement;
}

interface Controller {
  setActive(index: number): void;
  /** Draws the selection as it's held, this far lifted. */
  hold(amount: number): void;
  /** Looks again at whether it's on a plain light page (data-plain). */
  look(): void;
  destroy(): void;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
const REST = [1024, 58.9, 676, 47.8] as const;
// How far the lens lifts before it drops under the labels on a light page.
const UNDER = 0.5;
const DRAG = [2500, 94, 576, 44.2] as const;
// The whole control grows while it's held, as iOS 27's does: fitted to a
// segmented control's press (about 0.27 s, a pixel of overshoot).
const GROW = [542, 28] as const;
// A tap carries the lens, as iOS does, not the selection: it lifts in full,
// travels lifted, and comes down once it's this near its new place, a share
// of a slot, and this far lifted.
const LAND = 0.3;
const LANDS = 0.85;

// Lifted, the selection is a lens over the labels, bending them at its rim
// as iOS 26.1's tab bar lens does, measured at 3x through gradient and dot
// icons: what's 11px in is drawn out to the rim, pulled 7px at the edge, so
// what crosses the rim smears along it, softened, and split into colours,
// red furthest out. The split is iOS's own, 2 to 3px: twice that ran into a
// rainbow over the label, far louder than iOS's faint fringe. The labels
// are ink (see lens.ts), so black and white labels split
// too. No dome, no splay. It casts no light of its own: iOS 27's lens is lit
// along its top and bottom only, by its rim (see .lq-tab-rim in styles.css),
// and its light lifts and settles with it.
// --lq-tab-bend overrides the strength, --lq-tab-dispersion the split.
const LENS: LensOptions = {
  strength: 0.2,
  strengthProperty: "--lq-tab-bend",
  dispersion: 2,
  dispersionProperty: "--lq-tab-dispersion",
  depth: 4,
  dome: 0,
  splay: 1,
  ink: true,
  blur: 0.18,
  shine: 0,
  lightLifts: true,
};

// What a tab bar's lifted lens does to the bar and page behind it, as iOS
// 27.2's does, fitted to its screenshots (Music, light and dark, the lens
// over the bar's middle and either end) by least squares: the opposite of
// what it does to the labels. It draws them smaller, straight out through the
// nearest rim and round its ends, by nothing at the rim, rising evenly and
// then more and more slowly, never fast enough to fold what it shows, to the
// most 9 % of the lens's height in, and gone by 21 %. The most is 10 px at 3x, 4.8 % of its height,
// 11 with its colours split, red furthest, as iOS's are, which fringes the
// bar's edge blue on the band's side (the strength is twice the most, as for
// any lens: see place in lens.ts). So through it the bar looks
// a tenth thinner; its edge runs straight across the middle and curves
// smoothly down from where the rim crosses it; the page shows as bands along
// the lens's top and bottom that taper to a point at each end; and the end
// of the bar, under the lens, is drawn in from the rim. Nothing is drawn
// from past the rim, which a browser leaves out of a backdrop.
// --lq-tab-backdrop-bend overrides the strength, --lq-tab-backdrop-dispersion
// the split.
const BACKDROP: LensOptions = {
  strength: -0.09,
  strengthProperty: "--lq-tab-backdrop-bend",
  dispersion: 1,
  dispersionProperty: "--lq-tab-backdrop-dispersion",
  band: {
    at: [0, 0.0092, 0.0183, 0.0275, 0.0366, 0.0458, 0.0549, 0.0641, 0.0732, 0.0915, 0.1098, 0.1282, 0.1556, 0.1831, 0.2105],
    pull: [0, 0.155, 0.309, 0.455, 0.6, 0.727, 0.836, 0.918, 0.964, 1, 1, 0.955, 0.727, 0.364, 0],
  },
  depth: 0,
  dome: 0,
  splay: 1,
  // Smooths the steps a browser leaves along the bar's edge as it bends it.
  blur: 0.35,
  blurAcross: true,
  lightLifts: true,
};

// A segmented control's lifted lens is iOS's one lens, the tab bar's
// (BACKDROP), whose bend is as wide in points whatever the lens's size: a
// segmented control's lens is shorter, so its bend of the track and page
// behind it reaches further into it, as a share of its height (1.8 times,
// fitted by eye to Music's in iOS 27.2).
const SEGMENT_REACH = 1.8;
// Over its labels it bends as the tab bar's lens bends its labels (LENS),
// drawing what's just inside out to the rim, but gently: labels keep their
// shape as they cross it, as iOS 27's do. Drawn smaller instead, a letter
// crossing the round end of so short a lens was seen twice, once outside the
// rim and once squeezed inside it, and read as a fault.
const SEGMENT_LENS: LensOptions = {
  ...LENS,
  strength: 0.06,
  strengthProperty: "--lq-segment-bend",
  dispersion: 1,
  dispersionProperty: "--lq-segment-dispersion",
};

// A segmented control's lifted lens bends its track and the page behind it
// as the tab bar's does: iOS's one lens again, its bend as wide in points, so
// reaching further into the shorter lens.
// --lq-segment-backdrop-bend overrides the strength.
const SEGMENT_BACKDROP: LensOptions = {
  ...BACKDROP,
  strength: BACKDROP.strength * SEGMENT_REACH,
  strengthProperty: "--lq-segment-backdrop-bend",
  dispersionProperty: "--lq-segment-backdrop-dispersion",
  band: { at: BACKDROP.band!.at.map((at) => at * SEGMENT_REACH), pull: BACKDROP.band!.pull },
  // So short a lens, bending its track in from past its rim, drew the track
  // as a thin pill inside it in Safari, which read as a fault. It shows what's
  // under it only, as Chromium's filter does.
  rimmed: true,
};

// WebKit (Safari, and every browser on iOS) can't filter what's behind the
// lens. Where the bar is over a marked picture, and so draws its whole face
// (see optics.ts), the lens draws the bend itself instead (see drawn.ts):
// the picture, and the bar's face and rim over it, bent through the same
// lens as Chromium's filter, under the lens's labels. The picture is looked
// for as the lens lifts: a page may put it in place after the bar, or swap it.
// Over anything else the lens keeps its fill (data-bends).
// The glass a control sits in, as a panel: outermost first, as the page stacks them.
function glassAround(control: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  for (let node = control.parentElement; node; node = node.parentElement) {
    if (node.classList.contains("lq-glass")) found.unshift(node);
  }
  return found;
}

function drawnBackdrop(bar: HTMLElement, lens: HTMLElement, glass: HTMLElement, options: LensOptions) {
  if (!drawsLens()) return null;
  let over: HTMLElement | null = null;
  let drawn: ReturnType<typeof createDrawnLens> | null = null;
  // Whether this lift keeps the lens's fill rather than drawing a bend.
  let kept = false;
  const drop = () => {
    drawn?.destroy();
    drawn = over = null;
    kept = false;
    bar.removeAttribute("data-bends");
  };
  return {
    update(amount: number) {
      // On a panel of glass the bar is glass on glass (data-within), a faint
      // layer on the panel, which a drawing of it can't match closely enough:
      // where the drawn bend faded into the lens's clear middle, it showed a
      // darker ring, a pill inside the lens. There the lens keeps its fill.
      if (amount > 0 && !drawn && !kept) {
        const behind = findBackdrop(glass);
        if (behind !== over) drop();
        const between = behind ? glassBetween(bar, behind) : null;
        if (behind && between && drawsWhole(behind) && !glass.hasAttribute("data-within")) {
          over = behind;
          drawn = createDrawnLens(lens, behind, options, () => [...between, glass]);
          bar.setAttribute("data-bends", "");
        } else if (!behind && bar.hasAttribute("data-light")) {
          // Nothing marked behind it on a light page: a drawing of the bar
          // and the page round it, bent, read as a grey ring round a pill
          // inside the lens in Safari, nothing like iOS's clear lens over a
          // light bar. There the lens keeps its fill, as clear as iOS's.
          kept = true;
        } else if (!behind) {
          // Nothing marked behind it, as on most pages: Safari can't bend the
          // page itself, so the lens draws the page round the bar, and the
          // glass the bar is drawn on (and any panel it's on), and bends that.
          const under = glassAround(bar);
          drawn = createDrawnLens(lens, null, options, () => [...under, glass], bar);
          bar.setAttribute("data-bends", "");
        }
      }
      drawn?.update(amount);
      // Settled, it lets go, and looks again at the next lift.
      if (amount <= 0 && (drawn || kept)) drop();
    },
    refit: () => drawn?.refit(),
    destroy: drop,
  };
}

// A rounded box as a path, its corners as wide as rx and as tall as ry.
function capsule(left: number, top: number, width: number, height: number, rx: number, ry: number): string {
  const right = left + width;
  const bottom = top + height;
  const f = (n: number) => n.toFixed(2);
  return (
    `M${f(left + rx)} ${f(top)}H${f(right - rx)}A${f(rx)} ${f(ry)} 0 0 1 ${f(right)} ${f(top + ry)}` +
    `V${f(bottom - ry)}A${f(rx)} ${f(ry)} 0 0 1 ${f(right - rx)} ${f(bottom)}` +
    `H${f(left + rx)}A${f(rx)} ${f(ry)} 0 0 1 ${f(left)} ${f(bottom - ry)}` +
    `V${f(top + ry)}A${f(rx)} ${f(ry)} 0 0 1 ${f(left + rx)} ${f(top)}Z`
  );
}

function attach(
  { bar, glass, thumb, labels, lensed, lens, tint, row }: Parts,
  options: LensOptions,
  behind: LensOptions,
  select: (index: number) => void,
  ahead = true,
): Controller {
  const tabs = [...labels.querySelectorAll<HTMLElement>(".lq-tab")];
  let slot = 0;
  // The selection's size and its gap from its slot's edges, --lq-thumb-inset.
  let width = 0;
  let height = 0;
  let inset = 0;
  let padding = 0;
  // Right to left, the choices run from the right, but the selection still
  // moves in the bar's left-to-right pixels: `visual` turns a choice's index
  // into its place counted from the left, and back.
  let rtl = false;
  const visual = (index: number) => (rtl ? tabs.length - 1 - index : index);
  let growX = 16;
  let growY = 12;
  // How much larger what's under the lifted lens is drawn (--lq-lens-magnify),
  // how much the whole control grows while held (--lq-press-grow), and the
  // centre of the resting selection in the lens's copy of the labels.
  let magnify = 1;
  let press = 1;
  // The lens's corner radius, unscaled.
  let radius = 0;
  let originX = 0;
  let originY = 0;
  // Where a tapped tab's lens is carried, lifted, before it lands.
  let carry: number | null = null;
  let active = -1;
  let shown = false;
  let settleFrame = 0;
  let gesture: {
    id: number;
    x: number;
    anchor: number;
    moved: boolean;
    box: DOMRect;
    scale: number;
    grow: number;
    centre: number;
    at: number;
  } | null = null;
  const state = { x: 0, lift: 0, grow: 1 };
  // Through the lifted lens, the labels in full colour stand in for the tint,
  // refracted; at rest the tint shows the selected label.
  const refraction = createLens(lens, lensed, options, labels);
  // On a light page the lifted lens also bends what's behind it, the bar's
  // glass and the page, with the same lens, where the browser can.
  const backdrop = refractsBackdrop() ? createBackdropLens(lens, behind) : drawnBackdrop(bar, lens, glass, behind);
  let lensing = false;
  // Whether the lens bends what's behind it, and so needs no fill to be seen.
  if (refractsBackdrop()) bar.toggleAttribute("data-bends", backdrop !== null);

  // Whether the selection is off the selected tab (data-away). Over it,
  // lifted or not, the selection draws that tab's label: the tint at rest,
  // the lens's copy when lifted. The tab's own label then hides, as drawn
  // twice the two land a fraction of a pixel apart and fringe each other.
  const mark = () => bar.toggleAttribute("data-away", active < 0 || Math.abs(state.x - visual(active) * slot) > 0.5);

  let clipLeft = 0;
  let clipTop = 0;
  const measure = () => {
    const style = getComputedStyle(bar);
    rtl = style.direction === "rtl";
    padding = parseFloat(style.paddingLeft) || 0;
    slot = (bar.clientWidth - padding - (parseFloat(style.paddingRight) || 0)) / tabs.length;
    inset = parseFloat(style.getPropertyValue("--lq-thumb-inset")) || 0;
    // A control stretched wider than its tabs' own width (--lq-tab-width)
    // has wider slots: the selection, the lens and their copies of the
    // labels take the slot's width from here (--lq-slot), so they fit it.
    bar.style.setProperty("--lq-slot", `${slot}px`);
    width = slot - 2 * inset;
    height = lens.offsetHeight;
    growX = parseFloat(style.getPropertyValue("--lq-lens-grow-x")) || 0;
    growY = parseFloat(style.getPropertyValue("--lq-lens-grow-y")) || 0;
    magnify = parseFloat(style.getPropertyValue("--lq-lens-magnify")) || 1;
    press = parseFloat(style.getPropertyValue("--lq-press-grow")) || 1;
    radius = parseFloat(getComputedStyle(lens).borderTopLeftRadius) || height / 2;
    originX = lens.offsetLeft - lensed.offsetLeft + width / 2;
    originY = lens.offsetTop - lensed.offsetTop + height / 2;
    // Where the lens rests among the labels: read here, as the control is
    // fitted, not as it's painted, where reading it after the paint's
    // writes would have the browser lay the page out again mid-frame.
    clipLeft = lens.offsetLeft - labels.offsetLeft;
    clipTop = lens.offsetTop - labels.offsetTop;
  };

  const paint = () => {
    const { x, lift } = state;
    const sx = 1 + (growX / width) * lift;
    const sy = 1 + (growY / height) * lift;
    const transform = `translateX(${x}px) scale(${sx}, ${sy})`;
    lens.style.transform = tint.style.transform = transform;
    if (thumb) thumb.style.transform = transform;
    lens.style.setProperty("--lq-lift", String(clamp(lift, 0, 1)));
    lens.style.setProperty("--lq-lift-y", String(sy));
    // The tint's row of labels sits where the labels do, against the tint's
    // scale about its centre and its inset in its slot.
    row.style.transform = `scale(${1 / sx}, ${1 / sy}) translate(${-x + (sx - 1) * (inset + width / 2)}px, ${(sy - 1) * (inset + height / 2)}px)`;
    // What's under the lens is drawn larger as it lifts, about its centre.
    const zoom = 1 + (magnify - 1) * clamp(lift, 0, 1);
    if (zoom > 1.0005) {
      lensed.style.transformOrigin = `${originX + x}px ${originY}px`;
      lensed.style.transform = `scale(${zoom})`;
    } else if (lensed.style.transform) {
      lensed.style.removeProperty("transform");
      lensed.style.removeProperty("transform-origin");
    }
    // A tapped tab's lens comes down once it's nearly there, and fully up.
    if (carry !== null && Math.abs(x - carry) < slot * LAND && lift >= LANDS) {
      carry = null;
      if (!gesture) raise.set(0);
    }
    if (!gesture && lift < 0.01) delete bar.dataset.refracting;
    mark();
    if (lift > 0.01 !== lensing) {
      lensing = lift > 0.01;
      bar.toggleAttribute("data-lensing", lensing);
      refraction.setActive(lensing);
      if (!lensing) labels.style.removeProperty("clip-path");
    }
    // While it's lifted, what the lens shows takes the place of the labels
    // under it, as iOS's does: they're cut away there, so a label it passes
    // over isn't seen twice, once as it is and once in the lens's copy of it.
    if (lensing) {
      const across = width * sx;
      const down = height * sy;
      const left = clipLeft + x + (width - across) / 2;
      const top = clipTop + (height - down) / 2;
      labels.style.clipPath = `path(evenodd, "M-9999 -9999H9999V9999H-9999Z ${capsule(left, top, across, down, Math.min(radius * sx, across / 2), Math.min(radius * sy, down / 2))}")`;
    }
    // The bend grows as the lens lifts and fades as it settles, so it never
    // switches on or off at a visible strength. On a light page the lens
    // changes over in steps (see styles.css): the selection's grey fades by
    // UNDER, then the lens drops under the labels and its fill and the bend
    // behind it grow from nothing.
    const amount = clamp(lift, 0, 1);
    const under = clamp((lift - UNDER) / (1 - UNDER), 0, 1);
    lens.style.setProperty("--lq-rest", String(clamp(1 - lift / UNDER, 0, 1)));
    lens.style.setProperty("--lq-under", String(under));
    bar.toggleAttribute("data-under", lift > UNDER);
    refraction.update(amount);
    backdrop?.update(under);
  };

  // Both springs move the lens: it's painted once a frame for the two.
  const x = createSpring(0, REST[0], REST[1], (value) => {
    state.x = value;
    painted(paint);
  });
  const raise = createSpring(0, REST[2], REST[3], (value) => {
    state.lift = value;
    painted(paint);
  });
  // The control's growth, on its own property so it leaves the page's
  // transform of it alone.
  const grow = createSpring(1, GROW[0], GROW[1], (value) => {
    state.grow = value;
    if (Math.abs(value - 1) < 1e-4) bar.style.removeProperty("scale");
    else bar.style.scale = String(value);
  });

  const move = (target: number, lifted: boolean, instant = false) => {
    const [slideStiffness, slideDamping, liftStiffness, liftDamping] = gesture ? DRAG : REST;
    x.tune(slideStiffness, slideDamping);
    raise.tune(liftStiffness, liftDamping);
    x.set(target, instant);
    raise.set(lifted ? 1 : 0, instant);
    // Reduce Motion keeps the control its size: it would only jump.
    grow.set(lifted && gesture && !prefersReducedMotion() ? press : 1, instant);
  };

  const settle = (instant = false) => {
    // A new selection is marked before the next frame, so its label never
    // blinks out ahead of the selection.
    mark();
    if (gesture) return;
    const show = active >= 0;
    if (show) delete bar.dataset.hidden;
    else bar.dataset.hidden = "";
    if (show) {
      const target = visual(active) * slot;
      // Carried there lifted when a tap sent it, where things move at all.
      const carried = carry !== null && !instant && shown && !document.hidden && !prefersReducedMotion();
      carry = carried ? target : null;
      move(target, carried, instant || !shown);
    }
    shown = show;
  };

  // The pointer moves in the screen's pixels and the lens in the bar's own:
  // a zoomed or scaled bar's are larger or smaller.
  // The control grows about its centre, which stays put on the screen.
  const position = (event: PointerEvent) => {
    const { anchor, x, scale, grow: from, centre } = gesture!;
    const now = (scale * state.grow) / from;
    return clamp(anchor + (event.clientX - centre) / now - (x - centre) / scale, 0, slot * (tabs.length - 1));
  };

  const light = (event: PointerEvent, box: DOMRect, scale: number) => {
    const x = (event.clientX - box.left) / scale;
    glass.style.setProperty("--lq-x", `${clamp((x / (box.width / scale)) * 100, 0, 100)}%`);
    lens.style.setProperty("--lq-x", `${clamp(((x - padding - inset - state.x) / width) * 100, 0, 100)}%`);
  };

  const release = () => {
    const old = gesture;
    gesture = null;
    delete bar.dataset.lifted;
    delete lens.dataset.pressed;
    if (old && bar.hasPointerCapture(old.id)) bar.releasePointerCapture(old.id);
    return old;
  };

  let suppressClick = false;

  // On a light page the lifted lens bends the bar behind it and takes a
  // brighter rim (data-light); with nothing marked behind it either, as on a
  // plain white page, it's a plain page's control (data-plain): a segmented
  // control's track is tinted there and its lens is a bright bubble, not a
  // bend (see styles.css). Read on each hold, and once at the start: the
  // page's theme, and what's behind the bar, can change.
  const plain = (held = true) => {
    const light = parseFloat(getComputedStyle(lens).getPropertyValue("--lq-lens-shine")) < 0;
    if (held) bar.toggleAttribute("data-light", light);
    bar.toggleAttribute("data-plain", light && !findBackdrop(glass));
  };
  // At the start, only whether it's a plain page's: data-light changes how a
  // tab bar's lens lies at rest, and is set as it was, on its first hold.
  plain(false);

  const fit = () => {
    measure();
    plain();
    backdrop?.refit();
  };

  const onPointerDown = (event: PointerEvent) => {
    const tab = (event.target as Element).closest<HTMLElement>(".lq-tab");
    if (!event.isPrimary || event.button !== 0 || gesture || !tab) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    cancelAnimationFrame(settleFrame);
    settleFrame = 0;
    fit();
    const box = bar.getBoundingClientRect();
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      anchor: visual(tabs.indexOf(tab)) * slot,
      moved: false,
      box,
      scale: bar.offsetWidth && box.width ? box.width / bar.offsetWidth : 1,
      grow: state.grow,
      centre: box.left + box.width / 2,
      at: performance.now(),
    };
    carry = null;
    suppressClick = false;
    bar.dataset.lifted = "";
    bar.dataset.refracting = "";
    delete bar.dataset.hidden;
    lens.dataset.pressed = "";
    light(event, box, gesture.scale);
    move(gesture.anchor, true, !shown);
    shown = true;
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerId !== gesture?.id) return;
    if (!gesture.moved && Math.abs(event.clientX - gesture.x) > 6) {
      gesture.moved = true;
      bar.setPointerCapture(event.pointerId);
    }
    if (gesture.moved) move(position(event), true);
    light(event, gesture.box, gesture.scale);
  };

  const onPointerEnd = (event: PointerEvent) => {
    if (event.pointerId !== gesture?.id) return;
    // Touch implicitly captures the tab before a drag captures the bar. The
    // tab's bubbling capture-loss event is a handoff, not the end of the drag.
    if (event.type === "lostpointercapture" && event.target !== bar) return;
    const index = visual(Math.round(position(event) / slot));
    const { moved, box } = release()!;
    // A drag selects wherever it leaves the lens, even released off the bar.
    // A tap only counts if it ends on the bar, as with a button.
    const near = event.clientY >= box.top - 24 && event.clientY <= box.bottom + 24;
    if (event.type === "pointerup" && (moved || near)) {
      // Activate taps and drags at release, before settling. Waiting for the
      // browser's click briefly sends the lens back toward the old selection.
      suppressClick = true;
      // A tap carries the lens to its tab; a drag has already brought it.
      carry = moved ? null : Infinity;
      // React may commit a controlled selection after the click handler. Use
      // its new value, or settle back if the consumer declines the change.
      settleFrame = requestAnimationFrame(() => {
        settleFrame = 0;
        settle();
      });
      tabs[index]?.click();
    } else {
      suppressClick = moved;
      settle();
    }
  };

  // A quick swipe that starts on the bar still scrolls the page, but a press
  // that has rested there, or a drag already under way, keeps the touch.
  const onTouchMove = (event: TouchEvent) => {
    if (gesture && event.cancelable && held(gesture.at, gesture.moved)) event.preventDefault();
  };

  const onClick = (event: MouseEvent) => {
    if (event.isTrusted && suppressClick && event.detail !== 0) {
      suppressClick = false;
      event.preventDefault();
      return;
    }
    const tab = (event.target as Element).closest<HTMLElement>(".lq-tab");
    if (!tab || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const index = tabs.indexOf(tab);
    if (tab instanceof HTMLAnchorElement) {
      active = index;
      settle();
    }
    select(index);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const tab = (event.target as Element).closest<HTMLElement>(".lq-tab");
    if (!tab || tab instanceof HTMLAnchorElement || !keys.includes(event.key)) return;
    event.preventDefault();
    const current = tabs.indexOf(tab);
    // Arrows move to the choice on that side, which right to left is the previous one.
    const forward = (event.key === "ArrowRight") !== (getComputedStyle(bar).direction === "rtl");
    const index =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? tabs.length - 1
          : (current + (forward ? 1 : tabs.length - 1)) % tabs.length;
    select(index);
    tabs[index]?.focus();
  };

  const reset = () => {
    cancelAnimationFrame(settleFrame);
    settleFrame = 0;
    release();
    settle(true);
  };
  const onVisibilityChange = () => {
    if (document.hidden) reset();
  };
  const observer = new ResizeObserver(() => {
    measure();
    if (!gesture) settle(true);
  });

  measure();
  bar.dataset.ready = "";
  bar.addEventListener("pointerdown", onPointerDown);
  // A mouse isn't captured until it has moved, so follow it past the bar.
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerEnd);
  window.addEventListener("pointercancel", onPointerEnd);
  bar.addEventListener("lostpointercapture", onPointerEnd);
  bar.addEventListener("touchmove", onTouchMove, { passive: false });
  bar.addEventListener("click", onClick, true);
  bar.addEventListener("keydown", onKeyDown);
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("blur", reset);
  observer.observe(bar);

  const ready = ahead ? rehearse(bar, options, behind, () => (gesture ? -1 : active)) : () => {};

  return {
    setActive(index) {
      cancelAnimationFrame(settleFrame);
      settleFrame = 0;
      active = index;
      settle();
    },
    look: () => plain(false),
    hold(amount) {
      fit();
      bar.dataset.lifted = bar.dataset.refracting = lens.dataset.pressed = "";
      // Lifted, and drawn off its tab as a drag draws it.
      const place = visual(active);
      x.set((place + (place ? -amount : amount) / 2) * slot, true);
      raise.set(amount, true);
    },
    destroy() {
      ready();
      cancelAnimationFrame(settleFrame);
      x.stop();
      raise.stop();
      grow.stop();
      bar.style.removeProperty("scale");
      lensed.style.removeProperty("transform");
      lensed.style.removeProperty("transform-origin");
      refraction.destroy();
      backdrop?.destroy();
      observer.disconnect();
      for (const key of ["ready", "hidden", "lifted", "refracting", "lensing", "away", "light", "under", "bends"]) delete bar.dataset[key];
      bar.style.removeProperty("--lq-slot");
      bar.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      bar.removeEventListener("lostpointercapture", onPointerEnd);
      bar.removeEventListener("touchmove", onTouchMove);
      bar.removeEventListener("click", onClick, true);
      bar.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", reset);
    },
  };
}

const STEPS = 20;

/**
 * Draws a bar's first lift ahead of its first press, where it can't be seen.
 * A browser readies what it draws a lift with on first drawing it, and a
 * press waits while it does. So while the page is idle a copy of the bar, all
 * but transparent and out of reach, lifts its selection once, a step each
 * frame however long the frame takes, and is gone. Returns a function that
 * calls it off.
 */
function rehearse(bar: HTMLElement, options: LensOptions, behind: LensOptions, selected: () => number): () => void {
  let copy: HTMLElement | null = null;
  let instance: Controller | null = null;
  let unfit = () => {};
  let frame = 0;
  const end = () => {
    cancelAnimationFrame(frame);
    unfit();
    instance?.destroy();
    copy?.remove();
    instance = copy = null;
  };
  const run = (done: (drew?: boolean) => void) => {
    const index = selected();
    if (quiet() || index < 0 || unseen(bar)) return done();
    copy = understudy(bar);
    const part = (selector: string) => copy!.querySelector<HTMLElement>(selector);
    // The lens is fitted as the bar's is (see Segments), which React does there.
    unfit = refractSelection(part(".lq-tab-lens")!, false);
    instance = attach(
      {
        bar: copy,
        glass: part(".lq-tab-bar-glass")!,
        thumb: part(".lq-segmented-thumb"),
        labels: part(".lq-tab-labels")!,
        lensed: part(".lq-tab-lensed")!,
        lens: part(".lq-tab-lens")!,
        tint: part(".lq-tab-tint")!,
        row: part(".lq-tab-row")!,
      },
      options,
      behind,
      () => {},
      false,
    );
    instance.setActive(index);
    let step = 0;
    frame = requestAnimationFrame(function next() {
      if (step === STEPS) {
        end();
        return done(true);
      }
      instance!.hold(++step / STEPS);
      frame = requestAnimationFrame(next);
    });
  };
  return rehearsing(run, end, () => kindOf(bar, bar.querySelector(".lq-tab-lens") ?? bar), bar);
}

// A tab's content: its label, under its icon if it has one. A label alone is
// boxed so it can be centred by its letters rather than its font's line box.
function content(item: SegmentItem): ReactNode {
  if (item.icon === undefined) return <span className="lq-tab-text">{item.label}</span>;
  return (
    <>
      <span className="lq-tab-icon" aria-hidden>
        {item.icon}
      </span>
      <span className="lq-tab-label">{item.label}</span>
    </>
  );
}


/**
 * A row of choices with one selected, under a selection that lifts into a
 * lens while held: a tab bar's, over glass, or a segmented control's, a thumb
 * on a track. Only TabBar and SegmentedControl use it.
 */
export const Segments: ForwardRefExoticComponent<SegmentsProps & RefAttributes<HTMLDivElement>> = /* @__PURE__ */ forwardRef<
  HTMLDivElement,
  SegmentsProps
>(function Segments(
  {
  kind,
  items,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  link: Link = "a",
  name,
  className,
  style,
  ...props
},
  forwardedRef,
) {
  const segmented = kind === "segmented";
  const barRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => barRef.current!);
  const glassRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const labelsRef = useRef<HTMLSpanElement>(null);
  const lensedRef = useRef<HTMLSpanElement>(null);
  const lensRef = useRef<HTMLSpanElement>(null);
  const tintRef = useRef<HTMLSpanElement>(null);
  const rowRef = useRef<HTMLSpanElement>(null);
  const controller = useRef<Controller | null>(null);
  const [value, setValue] = useControllable<string | null, string>(valueProp, defaultValue, onValueChange);
  const selected = items.findIndex((item) => item.value === value);
  const latest = useRef({ items, selected, setValue });
  const signature = items.map((item) => item.value).join("\n");
  const navigation = !segmented && items.every((item) => item.href !== undefined);
  const icons = !segmented && items.some((item) => item.icon !== undefined);

  useRefraction(glassRef);
  // The lens bends what's behind it, the bar's glass and the page, as thick
  // glass does at its rim, with its own lens (see attach), a tab bar's and a
  // segmented control's alike. The labels sit above it and it bends them on
  // its own (see lens.ts), so they bend once.
  useRefraction(lensRef, true, false);

  useEffect(() => {
    latest.current = { items, selected, setValue };
  });

  useEffect(() => {
    const instance = attach(
      {
        bar: barRef.current!,
        glass: glassRef.current!,
        thumb: thumbRef.current,
        labels: labelsRef.current!,
        lensed: lensedRef.current!,
        lens: lensRef.current!,
        tint: tintRef.current!,
        row: rowRef.current!,
      },
      segmented ? SEGMENT_LENS : LENS,
      segmented ? SEGMENT_BACKDROP : BACKDROP,
      (index) => {
        const item = latest.current.items[index];
        if (item) latest.current.setValue(item.value);
      },
    );
    instance.setActive(latest.current.selected);
    controller.current = instance;
    return () => {
      instance.destroy();
      controller.current = null;
    };
  }, [signature, segmented]);

  useLayout(() => {
    controller.current?.setActive(selected);
  }, [selected]);

  // After each render: what's behind it, or the page's theme, may have changed.
  useLayout(() => {
    controller.current?.look();
  });

  return (
    <div
      ref={barRef}
      role={segmented ? "radiogroup" : navigation ? "navigation" : "tablist"}
      data-icons={icons ? "" : undefined}
      className={cx(segmented ? "lq-segmented" : "lq-tab-bar", className)}
      style={{ ...style, "--lq-index": Math.max(selected, 0), "--lq-tabs": items.length } as CSSProperties}
      {...props}
    >
      {name != null && value != null && <input type="hidden" name={name} value={value} />}
      <span ref={glassRef} className="lq-glass lq-tab-bar-glass" aria-hidden />
      {segmented && <span ref={thumbRef} className="lq-segmented-thumb" aria-hidden />}
      <span ref={labelsRef} className="lq-tab-labels" role="none">
        {items.map((item, index) =>
          item.href !== undefined ? (
            <Link
              key={item.value}
              href={item.href}
              className="lq-tab"
              data-selected={index === selected ? "" : undefined}
              aria-current={index === selected ? "page" : undefined}
              draggable={false}
            >
              <span className="lq-tab-face">{content(item)}</span>
            </Link>
          ) : (
            <button
              key={item.value}
              type="button"
              role={segmented ? "radio" : "tab"}
              className="lq-tab"
              data-selected={index === selected ? "" : undefined}
              aria-selected={segmented ? undefined : index === selected}
              aria-checked={segmented ? index === selected : undefined}
              tabIndex={index === selected || (selected < 0 && index === 0) ? 0 : -1}
            >
              <span className="lq-tab-face">{content(item)}</span>
            </button>
          ),
        )}
      </span>
      <span ref={lensedRef} className="lq-tab-labels lq-tab-lensed" aria-hidden>
        {items.map((item, index) => (
          <span key={item.value} className="lq-tab-copy" data-selected={index === selected ? "" : undefined}>
            {content(item)}
          </span>
        ))}
      </span>
      <span ref={tintRef} className="lq-tab-tint" aria-hidden>
        <span ref={rowRef} className="lq-tab-row">
          {items.map((item) => (
            <span key={item.value} className="lq-tab-copy">
              {content(item)}
            </span>
          ))}
        </span>
      </span>
      <span ref={lensRef} className="lq-glass lq-tab-lens" aria-hidden>
        <span className="lq-tab-rim" />
      </span>
    </div>
  );
});
