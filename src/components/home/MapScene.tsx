import type { CSSProperties } from "react";
import { useTheme } from "../../context/ThemeContext";
import scenes from "../../data/mapScenes.json";

export type SceneName = keyof typeof scenes;

const LIGHT_COLORS: Record<string, string> = {
  red: "#ff4a3d",
  green: "#4be86e",
  amber: "#ffb547",
  yellow: "#ffe36a",
};

/* One landmark diorama on the Experience map (scripts/voxel_scenes.py):
   a pixel-art PNG shown at 2x, plus its living parts from the manifest
   (src/data/mapScenes.json): animated sprite sheets (flag, radar dish,
   windmill rotor), a bobbing boat, blinking lights and chimney smoke. */
const MapScene = ({ name }: { name: SceneName }) => {
  const { isDarkMode } = useTheme();
  const s = scenes[name];
  const k = s.scale;
  const room = isDarkMode ? "dark" : "light";
  const w = s.w * k;
  const h = s.h * k;
  const img = (src: string, cls = "") => (
    <img src={src} alt="" width={w} height={h} className={`absolute inset-0 pixelated ${cls}`} loading="lazy" />
  );

  return (
    <div aria-hidden="true" className="relative shrink-0" style={{ width: w, height: h }}>
      {img(`/voxel/scene-${name}-${room}.png`)}
      {s.boat && img(`/voxel/scene-${name}-boat-${room}.png`, "scene-bob")}
      {s.sprites.map((sp) => (
        <span
          key={sp.name}
          className="scene-sprite absolute inset-0 pixelated"
          style={
            {
              backgroundImage: `url(/voxel/scene-${name}-${sp.name}-${room}.png)`,
              backgroundSize: `${4 * w}px ${h}px`,
              "--w": `${w}px`,
              animationDuration: `${sp.dur}s`,
            } as CSSProperties
          }
        />
      ))}
      {s.lights.map((l, i) => (
        <span
          key={i}
          className="scene-light absolute"
          style={
            {
              left: l.at[0] * k,
              top: l.at[1] * k,
              width: 2 * k,
              height: 2 * k,
              "--c": LIGHT_COLORS[l.color],
              animationDuration: `${l.dur}s`,
              animationDelay: `${l.delay}s`,
            } as CSSProperties
          }
        />
      ))}
      {s.smoke.map((m, i) =>
        [0, 1, 2].map((p) => (
          <span
            key={`${i}-${p}`}
            className="scene-smoke absolute"
            style={{ left: m.at[0] * k, top: m.at[1] * k, animationDelay: `${-p * 1.1}s` }}
          />
        )),
      )}
    </div>
  );
};

export default MapScene;
