import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type InputHTMLAttributes,
  type RefAttributes,
} from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useLayout } from "./internal/layout";
import { createLens, quiet, understudy, unseen, type Lens, type LensOptions } from "./internal/lens";
import { createOpticLens, drawsGlass, drawsWhole, type Optic } from "./internal/optics";
import { findBackdrop, glassBetween, kindOf, onBackdropChange, rehearsing, type Rehearsal } from "./internal/refraction";
import { createSpring } from "./internal/spring";

export interface SliderProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"
  > {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

// Lifted, the thumb is a lens. As in Aave's slider, it shows the track
// thicker, as if magnified, bent at its rim.
// --lq-slider-bend overrides the strength.
const LENS: LensOptions = {
  strength: 0.75,
  strengthProperty: "--lq-slider-bend",
  dispersion: 0.65,
  dispersionProperty: "--lq-slider-dispersion",
  depth: 2,
  dome: 5,
  splay: 0.5,
};

// Drawn, the lifted thumb is a shallow dome: the track swells under it, and
// what's behind bends at its rim.
const OPTIC: Optic["tune"] = { depth: 0.3, bend: 2.6, dispersion: -0.4, blur: 0.3, zoom: 1.08, rim: 0.9 };

interface Parts {
  thumb: HTMLElement;
  bed: HTMLElement;
  magnified: HTMLElement;
  track: HTMLElement;
  fill: HTMLElement;
}

// Where there's WebGL the thumb draws the track it shows, a little thicker
// as if magnified, and any picture marked behind the slider with it;
// elsewhere it filters that track.
function lensOf({ thumb, bed, magnified, track, fill }: Parts, behind: ReturnType<typeof findBackdrop>): Lens {
  const filtered = () => createLens(thumb, magnified, LENS, bed);
  if (!drawsGlass()) return filtered();
  // On glass, as a panel over the picture, what's behind the thumb is that
  // glass's face, not the picture: drawn from the bare picture, the thumb
  // would show a hole through the panel. It then draws its track alone, and
  // the panel shows through it as it is.
  const over = behind && drawsWhole(behind) && glassBetween(thumb, behind)?.length === 0 ? behind : null;
  return createOpticLens(thumb, over, LENS, {
    layers: () => [track, fill],
    replaces: bed,
    tune: OPTIC,
    instead: filtered,
  });
}

const STEPS = 20;

/**
 * Draws a slider's first lift ahead of its first press, where it can't be
 * seen, as a switch's is (see switch.tsx): while the page is idle a copy of
 * the slider, all but transparent and out of reach, lifts its thumb once, a
 * step each frame, and is gone. Returns a function that calls it off.
 */
function rehearse(root: HTMLElement, busy: () => boolean): Rehearsal {
  let copy: HTMLElement | null = null;
  let lens: Lens | null = null;
  let frame = 0;
  const end = () => {
    cancelAnimationFrame(frame);
    lens?.destroy();
    copy?.remove();
    lens = copy = null;
  };
  const run = (done: (drew?: boolean) => void) => {
    if (quiet() || busy() || unseen(root)) return done();
    copy = understudy(root);
    // What the slider's own lens has drawn stays with the slider.
    for (const drawn of copy.querySelectorAll(".lq-drawn")) drawn.remove();
    const part = (selector: string) => copy!.querySelector<HTMLElement>(selector)!;
    const thumb = part(".lq-slider-thumb");
    const face = part(".lq-thumb-face");
    lens = lensOf(
      {
        thumb,
        bed: part(".lq-slider-bed:not(.lq-slider-magnified)"),
        magnified: part(".lq-slider-magnified"),
        track: part(".lq-slider-magnified .lq-slider-track"),
        fill: part(".lq-slider-magnified .lq-slider-fill"),
      },
      findBackdrop(root),
    );
    const clear = drawsGlass() ? 0.95 : 0.85;
    let step = 0;
    frame = requestAnimationFrame(function next() {
      if (step === STEPS) {
        end();
        return done(true);
      }
      const amount = ++step / STEPS;
      thumb.style.scale = String(0.6 + 0.4 * amount);
      copy!.style.setProperty("--lq-lift", String(amount));
      face.style.opacity = String(1 - clear * amount);
      lens!.setActive(true);
      lens!.update();
      frame = requestAnimationFrame(next);
    });
  };
  return rehearsing(run, end, () => kindOf(root, root.querySelector(".lq-slider-thumb")!), root);
}

export const Slider: ForwardRefExoticComponent<SliderProps & RefAttributes<HTMLInputElement>> = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  SliderProps
>(function Slider(
  { value: valueProp, defaultValue, onValueChange, min = 0, max = 100, step = 1, className, style, ...props },
  forwardedRef,
) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bedRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLSpanElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const magnifiedRef = useRef<HTMLSpanElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const lensRef = useRef<Lens | null>(null);
  const faceRef = useRef<HTMLSpanElement>(null);
  const rehearsal = useRef<Rehearsal | null>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue ?? min, onValueChange);
  const progress = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  useImperativeHandle(forwardedRef, () => inputRef.current!);

  useEffect(() => {
    const input = inputRef.current!;
    const thumb = thumbRef.current!;
    const face = faceRef.current!;
    const root = rootRef.current!;
    const drawn = drawsGlass();
    const parts = { thumb, bed: bedRef.current!, magnified: magnifiedRef.current!, track: trackRef.current!, fill: fillRef.current! };
    let behind = findBackdrop(root);
    let lens = (lensRef.current = lensOf(parts, behind));
    let active = false;
    // A page may put other content behind the slider: the thumb then bends that.
    const stopFinding = onBackdropChange(() => {
      const found = findBackdrop(root);
      if (!drawn || found === behind) return;
      behind = found;
      lens.destroy();
      lens = lensRef.current = lensOf(parts, behind);
      lens.setActive(active);
      lens.update();
    });
    const lift = createSpring(0, 2000, 80, (amount) => {
      const lifted = Math.min(1, Math.max(0, amount));
      thumb.style.scale = String(0.6 + 0.4 * amount);
      root.style.setProperty("--lq-lift", String(lifted));
      // Drawn, the lifted glass is nearly clear, as the system's is.
      face.style.opacity = String(1 - (drawn ? 0.95 : 0.85) * lifted);
      lens.setActive((active = amount > 0.01));
      lens.update();
    });

    let held = false;
    const hold = () => {
      if (input.disabled) return;
      held = true;
      lift.set(1);
    };
    const release = () => {
      held = false;
      lift.set(0);
    };
    // The first lift is readied ahead of the first press, on a copy (see rehearse).
    const ready = (rehearsal.current = rehearse(root, () => held || input.disabled));
    const ends = ["pointerup", "pointercancel", "lostpointercapture", "blur"] as const;

    input.addEventListener("pointerdown", hold);
    ends.forEach((type) => input.addEventListener(type, release));
    window.addEventListener("pointerup", release);
    return () => {
      lift.stop();
      rehearsal.current = null;
      ready();
      stopFinding();
      lens.destroy();
      lensRef.current = null;
      input.removeEventListener("pointerdown", hold);
      ends.forEach((type) => input.removeEventListener(type, release));
      window.removeEventListener("pointerup", release);
    };
  }, []);

  // A slider that was disabled as the page went idle rehearses once it no longer is.
  useEffect(() => {
    if (!props.disabled) rehearsal.current?.retry();
  }, [props.disabled]);

  // The thumb follows the value through layout; keep the lens under it.
  useLayout(() => {
    lensRef.current?.update();
  }, [progress]);

  return (
    <div ref={rootRef} className={cx("lq-slider", className)} style={{ ...style, "--lq-progress": progress } as CSSProperties}>
      <span ref={bedRef} className="lq-slider-bed" aria-hidden>
        <span className="lq-slider-track">
          <span className="lq-slider-fill" />
        </span>
      </span>
      <span ref={magnifiedRef} className="lq-slider-bed lq-slider-magnified" aria-hidden>
        <span ref={trackRef} className="lq-slider-track">
          <span ref={fillRef} className="lq-slider-fill" />
        </span>
      </span>
      <span ref={thumbRef} className="lq-slider-thumb" aria-hidden>
        <span ref={faceRef} className="lq-thumb-face" />
      </span>
      <input
        ref={inputRef}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
        {...props}
      />
    </div>
  );
});
