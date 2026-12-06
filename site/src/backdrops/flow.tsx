import { useEffect, useRef, type CSSProperties } from "react";

// The Strands wallpaper, moving: thin threads in its coral, amber, cream and
// teal over dark brown, waving, with one great fold running through them that
// drifts, and the light running along it. Drawn, not a picture or a video,
// so it adds nothing to the page's weight. Liquent reads a canvas marked as
// a backdrop afresh every frame, so glass over it bends it live in every
// browser, Safari's drawn lenses too.

const PALETTE: [number, number, number][] = [
  [232, 96, 86], // coral
  [242, 160, 72], // amber
  [214, 92, 70], // brick
  [246, 214, 160], // cream
  [64, 170, 196], // teal
  [196, 72, 92], // rose
  [236, 128, 64], // orange
];
const GROUND = "#1b1412";
// Threads across the stage, and points down each.
const THREADS = 96;
const STEPS = 36;

// Hashed, so each thread keeps its colour and phase however the stage is sized.
const hash = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

export function Flow({ className, style }: { className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const pen = canvas?.getContext("2d");
    if (!canvas || !pen) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let seen = true;
    const start = performance.now();

    const fit = () => {
      const box = canvas.getBoundingClientRect();
      // Soft threads need no more than the screen's own pixels, and no more than 2 to a point.
      const density = Math.min(devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(box.width * density));
      height = Math.max(1, Math.round(box.height * density));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
    };

    const draw = (now: number) => {
      const t = still.matches ? 4 : (now - start) / 1000 + 4;
      pen.fillStyle = GROUND;
      pen.fillRect(0, 0, width, height);
      const gap = width / (THREADS - 8);
      pen.lineWidth = gap * 0.62;
      pen.lineCap = "round";
      for (let i = 0; i < THREADS; i++) {
        const seed = hash(i + 1);
        const [r, g, b] = PALETTE[Math.floor(hash(i * 3.7 + 2) * PALETTE.length)]!;
        const base = (i - 4) * gap;
        // The fold: where it crosses this thread, as a share of the height,
        // swaying slowly along the threads and in time.
        const u = base / width;
        const fold = 0.46 + 0.14 * Math.sin(u * 4.2 + t * 0.23) + 0.05 * Math.sin(u * 9.1 - t * 0.31);
        // Lit above the fold and on its far side, dark in it, as the picture is.
        const shine = 0.55 + 0.45 * Math.sin(u * 3.1 - t * 0.4 + seed);
        const light = pen.createLinearGradient(0, 0, 0, height);
        const tone = (k: number) => `rgb(${Math.round(r * k)} ${Math.round(g * k)} ${Math.round(b * k)})`;
        light.addColorStop(0, tone(0.55 + 0.35 * shine));
        light.addColorStop(Math.max(0, fold - 0.2), tone(0.85 + 0.15 * shine));
        light.addColorStop(fold, tone(0.18));
        light.addColorStop(Math.min(1, fold + 0.12), tone(0.32));
        light.addColorStop(Math.min(1, fold + 0.35), tone(0.7 * shine + 0.2));
        light.addColorStop(1, tone(0.35));
        pen.strokeStyle = light;
        pen.beginPath();
        for (let s = 0; s <= STEPS; s++) {
          const v = s / STEPS;
          // Each thread waves on its own, and all bend together round the fold.
          const bend = Math.exp(-((v - fold) ** 2) / 0.02) * gap * 3.2 * Math.sin(u * 5 + t * 0.35);
          const x =
            base +
            Math.sin(v * 6.5 + t * 0.55 + u * 7 + seed * 0.6) * gap * 1.6 +
            Math.sin(v * 2.3 - t * 0.3 + u * 2.5) * gap * 4 +
            bend;
          const y = v * height;
          if (s === 0) pen.moveTo(x, y);
          else pen.lineTo(x, y);
        }
        pen.stroke();
      }
    };

    const tick = (now: number) => {
      frame = 0;
      draw(now);
      if (seen && !still.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const go = () => {
      if (!frame && seen && !still.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };

    fit();
    draw(performance.now());
    // Only while it's on screen and the page is shown.
    const watcher = new IntersectionObserver(([entry]) => {
      seen = !!entry?.isIntersecting;
      go();
    });
    watcher.observe(canvas);
    const sizes = new ResizeObserver(() => {
      fit();
      draw(performance.now());
    });
    sizes.observe(canvas);
    const shown = () => {
      draw(performance.now());
      go();
    };
    document.addEventListener("visibilitychange", shown);
    still.addEventListener("change", shown);
    go();
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", shown);
      still.removeEventListener("change", shown);
    };
  }, []);
  return <canvas ref={ref} className={className} style={style} data-liquent-backdrop="" aria-hidden />;
}

/** The swatch that stands for it in a preview's picker. */
export const FLOW_SWATCH =
  "repeating-linear-gradient(100deg, #e86056 0 2px, #1b1412 2px 4px, #f2a048 4px 6px, #1b1412 6px 8px, #40aac4 8px 10px, #1b1412 10px 12px)";
