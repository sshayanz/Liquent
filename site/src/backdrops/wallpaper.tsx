import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";

import ocean from "./ocean.webp";
import oceanSmall from "./ocean-1280.webp";
import oceanThumb from "./ocean-thumb.webp?inline";
import valley from "./valley.webp";
import valleySmall from "./valley-1280.webp";
import valleyThumb from "./valley-thumb.webp?inline";
import strands from "./strands.webp";
import strandsSmall from "./strands-1280.webp";
import strandsThumb from "./strands-thumb.webp?inline";
import sand from "./sand.webp";
import sandSmall from "./sand-1280.webp";
import sandThumb from "./sand-thumb.webp?inline";
import glow from "./glow.webp";
import glowSmall from "./glow-1280.webp";
import glowThumb from "./glow-thumb.webp?inline";

interface Entry {
  title: string;
  src: string;
  /** The same picture 1280 wide, all a phone or a 1x screen draws: the browser picks it where it's enough (see sourceOf). */
  small: string;
  /** A small copy, for the picker. */
  thumb: string;
  /** Its average colour, shown until it has loaded. */
  tone: string;
  /** A light picture: glass over it takes the light look. */
  light?: boolean;
}

/** The site's backdrops, 16:10: the owner's four, first, and one drawn for Liquent. */
export const WALLPAPERS = {
  ocean: { title: "Ocean", src: ocean, small: oceanSmall, thumb: oceanThumb, tone: "#14325f" },
  valley: { title: "Valley", src: valley, small: valleySmall, thumb: valleyThumb, tone: "#204136" },
  strands: { title: "Strands", src: strands, small: strandsSmall, thumb: strandsThumb, tone: "#503b37" },
  sand: { title: "Sand", src: sand, small: sandSmall, thumb: sandThumb, tone: "#9c887a", light: true },
  glow: { title: "Glow", src: glow, small: glowSmall, thumb: glowThumb, tone: "#b0503a" },
} as const satisfies Record<string, Entry>;

export type WallpaperName = keyof typeof WALLPAPERS;

interface Props {
  name: WallpaperName;
  className?: string;
  style?: CSSProperties;
  "data-liquent-backdrop"?: string;
}

// Each picture comes as large as the screen draws it, and no larger, the
// same choice for the page's own picture and for the copy fetched ahead.
const SIZES = "100vw";
const setOf = ({ src, small }: Entry) => `${small} 1280w, ${src} 1920w`;

// Pictures that can be painted in the frame they're asked for, held so the browser keeps them so.
const ready = new Map<string, HTMLImageElement>();

/** Fetches a picture and has it ready to paint. Settles either way; ask `isReady` whether it is. */
export function loadWallpaper(name: WallpaperName): Promise<void> {
  const entry: Entry = WALLPAPERS[name];
  const { src } = entry;
  if (ready.has(src)) return Promise.resolve();
  const picture = new Image();
  picture.decoding = "sync";
  picture.sizes = SIZES;
  picture.srcset = setOf(entry);
  picture.src = src;
  const keep = () => {
    if (picture.naturalWidth) ready.set(src, picture);
  };
  return picture.decode().then(keep, keep);
}

/** Fetches them all: for a page to open with its pictures in place, and to change from one to another with no gap. */
export function loadWallpapers(): Promise<void> {
  return Promise.all((Object.keys(WALLPAPERS) as WallpaperName[]).map(loadWallpaper)).then(() => {});
}

/**
 * A picture, painted with the page when it's ready by then. One that isn't
 * fades in over its average colour, rather than cutting in.
 */
export function Wallpaper({ name, style, className, ...props }: Props) {
  const entry: Entry = WALLPAPERS[name];
  const { src, tone } = entry;
  const set = { srcSet: setOf(entry), sizes: SIZES };
  const [late] = useState(() => !ready.has(src));
  const [loaded, setLoaded] = useState(!late);
  const picture = useRef<HTMLImageElement>(null);
  useLayoutEffect(() => {
    if (picture.current?.complete) setLoaded(true);
  }, []);

  if (!late) return <img alt="" draggable={false} decoding="sync" className={className} {...props} {...set} src={src} style={style} />;
  return (
    <>
      <div className={className} style={{ ...style, backgroundColor: tone }} />
      <img
        ref={picture}
        alt=""
        draggable={false}
        decoding="sync"
        className={className}
        {...props}
        {...set}
        src={src}
        onLoad={() => setLoaded(true)}
        style={{ ...style, opacity: loaded ? 1 : 0, transition: "opacity 240ms ease" }}
      />
    </>
  );
}
