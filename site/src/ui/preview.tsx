import { SegmentedControl } from "liquent";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

import { useT } from "../i18n";
import { Flow, FLOW_SWATCH } from "../backdrops/flow";
import { loadWallpaper, loadWallpapers, Wallpaper, WALLPAPERS, type WallpaperName } from "../backdrops/wallpaper";
import { Code } from "./code";

/** A picture, the Strands picture drawn moving, or plain. */
export type Scene = WallpaperName | "flow" | "plain";

const SCENES: Scene[] = [...(Object.keys(WALLPAPERS) as WallpaperName[]), "flow", "plain"];

const isPicture = (scene: Scene): scene is WallpaperName => scene !== "plain" && scene !== "flow";
const titleOf = (scene: Scene) => (scene === "plain" ? "Plain" : scene === "flow" ? "Strands in motion" : WALLPAPERS[scene].title);

/** What the glass in a preview sits over, marked as its backdrop so it bends in every browser. */
export function Backdrop({ scene, style }: { scene: Scene; style?: CSSProperties }) {
  if (scene === "plain") return <div className="backdrop backdrop-plain" style={style} />;
  if (scene === "flow") return <Flow className="backdrop" style={style} />;
  return <Wallpaper name={scene} className="backdrop" data-liquent-backdrop="" style={style} />;
}

/**
 * The scene to show: the one asked for once its picture can be painted, and
 * the one before it until then, so that changing picture never shows a stage
 * without one.
 */
export function useShown(scene: Scene): Scene {
  const [shown, setShown] = useState(scene);
  useEffect(() => {
    if (!isPicture(scene)) return setShown(scene);
    let wanted = true;
    loadWallpaper(scene).then(() => wanted && setShown(scene));
    return () => {
      wanted = false;
    };
  }, [scene]);
  return shown;
}

/** A live example over a backdrop, with its source underneath. */
export function Preview({
  code,
  scene: initial = "ocean",
  without,
  height = 320,
  bleed = false,
  children,
}: {
  code: string;
  scene?: Scene;
  /** The pictures it isn't offered over: the ones its text can't be read against. */
  without?: WallpaperName[];
  height?: number;
  /** The example is a whole window: it fills the stage, over its own content rather than a backdrop. */
  bleed?: boolean;
  children: ReactNode;
}) {
  const scenes = SCENES.filter((name) => !isPicture(name) || !without?.includes(name));
  const [scene, setScene] = useState<Scene>(scenes.includes(initial) ? initial : "plain");
  const shown = useShown(scene);
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const T = useT();
  return (
    <figure className="preview">
      <div className="preview-bar">
        <SegmentedControl
          aria-label={T("Show")}
          className="preview-tabs"
          items={[
            { value: "preview", label: T("Preview") },
            { value: "code", label: T("Code") },
          ]}
          value={tab}
          onValueChange={(next) => setTab(next as "preview" | "code")}
        />
        {tab === "preview" && !bleed && scenes.length > 1 && (
          <div className="swatches" role="group" aria-label={T("Backdrop")} onPointerEnter={loadWallpapers} onFocus={loadWallpapers}>
            {scenes.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={scene === name}
                aria-label={T(titleOf(name))}
                title={T(titleOf(name))}
                style={name === "plain" ? undefined : { backgroundImage: name === "flow" ? FLOW_SWATCH : `url(${WALLPAPERS[name].thumb})` }}
                onClick={() => setScene(name)}
              />
            ))}
          </div>
        )}
      </div>
      {tab === "preview" && bleed ? (
        <div className="preview-stage preview-window" style={{ height }}>
          {children}
        </div>
      ) : tab === "preview" ? (
        <div className="preview-stage" style={{ height }} data-theme={shown === "plain" ? undefined : shown === "flow" ? "dark" : (WALLPAPERS[shown] as { light?: boolean }).light ? "light" : "dark"}>
          <Backdrop scene={shown} />
          {/* Drawn afresh over each scene: glass reads what it's over as it mounts. */}
          <div className="preview-content" key={shown}>
            {children}
          </div>
        </div>
      ) : (
        <Code>{code}</Code>
      )}
    </figure>
  );
}
