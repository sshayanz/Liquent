// On a wide-gamut screen, glass drawn with WebGL keeps the colours of what it
// bends: a Display P3 photo stays as vivid through the glass as beside it,
// rather than clipped to sRGB on its way through the drawing. Browsers without
// colour-managed WebGL, and sRGB screens, draw as before.
const wide = (): boolean => typeof matchMedia === "function" && matchMedia("(color-gamut: p3)").matches;

/** Draws and reads textures in Display P3 where the screen shows it. */
export function widen(gl: WebGL2RenderingContext): void {
  if (!wide()) return;
  try {
    if ("drawingBufferColorSpace" in gl) gl.drawingBufferColorSpace = "display-p3";
    if ("unpackColorSpace" in gl) (gl as WebGL2RenderingContext & { unpackColorSpace: string }).unpackColorSpace = "display-p3";
  } catch {
    // Left in sRGB.
  }
}

/** A 2D context to show what WebGL drew, in the same colour space. */
export const shownIn = (canvas: HTMLCanvasElement): CanvasRenderingContext2D | null =>
  canvas.getContext("2d", wide() ? { colorSpace: "display-p3" } : undefined);
