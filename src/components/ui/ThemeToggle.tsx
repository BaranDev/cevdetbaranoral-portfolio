import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";

interface ThemeToggleProps {
  collapsed?: boolean;
  className?: string;
}

/* Voxel panel-mount toggle, static layers from scripts/voxel_build.py
   (public/voxel/switch-{full|mini}-*.svg, one shared viewBox): a base
   (brushed plate, beveled frame, slotted screws, recessed label windows,
   lamp bezels, washer + hex nut) with overlays stacked on it: the lit lamp
   (warm = light, cool = dark) and the lever for the current state. On a
   flip the "mid" lever (pointing at you) shows for one step, so the knob
   visibly swings across. */
const SIZES = {
  // box: asset size; plateX / plateW: the plate's front face inside the box;
  // windows: the recessed label windows (x, y, w, h) in box px
  full: { w: 174, h: 51, plateX: 2, plateW: 168, windows: [[24, 29, 44, 14], [108, 29, 44, 14]] },
  mini: { w: 44, h: 35, plateX: 8, plateW: 32, windows: [] },
} as const;

const ThemeToggle = ({ collapsed = false, className = "" }: ThemeToggleProps) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const [flips, setFlips] = useState(0);
  const size = collapsed ? "mini" : "full";
  const s = SIZES[size];
  const state = isDarkMode ? "dark" : "light";
  const layer = (part: string, cls = "") => (
    <img
      src={`/voxel/switch-${size}-${part}.svg`}
      alt=""
      width={s.w}
      height={s.h}
      className={`absolute inset-0 ${cls}`}
    />
  );
  const flip = () => {
    setFlips((n) => n + 1);
    toggleTheme();
  };

  return (
    <button
      role="switch"
      aria-checked={isDarkMode}
      aria-label="Dark mode"
      title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
      onClick={flip}
      className={`relative shrink-0 cursor-pointer ${className}`}
      // the button is the plate; the box (with the knob) may stick out
      style={{ width: s.plateW, height: s.h }}
    >
      <span aria-hidden="true" className="absolute top-0" style={{ left: -s.plateX, width: s.w, height: s.h }}>
        {layer("base")}
        {layer("lamp-warm", isDarkMode ? "opacity-0" : "")}
        {layer("lamp-cool", isDarkMode ? "" : "opacity-0")}
        {layer("lever-light", state === "light" ? "" : "opacity-0")}
        {layer("lever-dark", state === "dark" ? "" : "opacity-0")}
        <img
          key={flips}
          src={`/voxel/switch-${size}-lever-mid.svg`}
          alt=""
          width={s.w}
          height={s.h}
          className={`absolute inset-0 opacity-0 ${flips ? "switch-mid" : ""}`}
        />
        {s.windows.map(([x, y, w, h], i) => (
          <span
            key={i}
            className={`absolute flex items-center justify-center text-label font-semibold leading-none text-[#2f333d] [text-shadow:0_1px_0_rgb(255_255_255/0.35)] ${
              (i === 0) === isDarkMode ? "opacity-50" : ""
            }`}
            style={{ left: x, top: y, width: w, height: h }}
          >
            {i === 0 ? "Light" : "Dark"}
          </span>
        ))}
      </span>
    </button>
  );
};

export default ThemeToggle;
