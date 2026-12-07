import type { CSSProperties } from "react";
import { useTheme } from "../../context/ThemeContext";

interface ThemeToggleProps {
  collapsed?: boolean;
  className?: string; // extra classes for the plate
}

/* Brushed-steel part: a physical object, same in both themes */
const STEEL = {
  rim: "#4a4f5c",
  dark: "#6b7180",
  mid: "#a7adba",
  plate: "#c9cdd6",
  light: "#dfe2e8",
  shine: "#f4f5f8",
  hole: "#1d2029",
};

const plateStyle: CSSProperties = {
  background: `linear-gradient(180deg, ${STEEL.light}, ${STEEL.plate} 55%, ${STEEL.mid})`,
  boxShadow: `inset 0 2px 0 ${STEEL.shine}, inset 0 -2px 0 ${STEEL.dark}, 0 0 0 2px ${STEEL.rim}, 0 4px 0 var(--color-btn-ground)`,
};

/* Pixel-art toggle in its hex nut, seen from the front. The lever stands
   off the plate (its shadow falls below it) and swings about the nut
   centre (12,6) in 3 hard steps, so mid-flip it points at you and you see
   the knob cross to the other side. Pointing left = light. */
const Lever = ({ light, className }: { light: boolean; className: string }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 12"
    shapeRendering="crispEdges"
    className={className}
  >
    {/* hex nut */}
    <rect x="9" y="2" width="6" height="8" fill={STEEL.dark} />
    <rect x="8" y="3" width="8" height="6" fill={STEEL.dark} />
    <rect x="9" y="3" width="6" height="6" fill={STEEL.mid} />
    <rect x="9" y="3" width="6" height="1" fill={STEEL.shine} />
    <rect x="10" y="4" width="4" height="4" fill={STEEL.hole} />
    <g
      style={{
        transform: light ? "none" : "scaleX(-1)",
        transformOrigin: "12px 6px",
        transition: "transform 210ms steps(3, end)",
      }}
    >
      {/* cast shadow: the lever is raised off the plate */}
      <g fill="#000" opacity="0.22">
        <rect x="5" y="7" width="7" height="2" />
        <rect x="1" y="5" width="6" height="6" />
      </g>
      {/* rod: darker steel than the plate, so the lever reads at a glance */}
      <rect x="4" y="5" width="8" height="2" fill="#6b7180" />
      <rect x="4" y="6" width="8" height="1" fill="#454a57" />
      {/* ball knob: mid steel, a tone apart from the rod */}
      <rect x="1" y="2" width="4" height="1" fill="#8d93a2" />
      <rect x="0" y="3" width="6" height="6" fill="#8d93a2" />
      <rect x="1" y="9" width="4" height="1" fill="#5a5f6c" />
      <rect x="5" y="4" width="1" height="5" fill="#737988" />
      <rect x="1" y="3" width="2" height="2" fill="#c9cdd6" />
    </g>
  </svg>
);

/* Theme switch: a small steel toggle plate. Full plate (with Light / Dark
   labels) in the expanded sidebar, lever-only mini plate in the collapsed
   rail and phone header. */
const ThemeToggle = ({ collapsed = false, className = "" }: ThemeToggleProps) => {
  const { isDarkMode, toggleTheme } = useTheme();
  const light = !isDarkMode;
  const switchProps = {
    role: "switch",
    "aria-checked": isDarkMode,
    "aria-label": "Dark mode",
    title: light ? "Switch to dark mode" : "Switch to light mode",
    onClick: toggleTheme,
  } as const;

  // Collapsed rail / phone: a square plate; the lever is wider than the
  // plate and sticks out past it.
  if (collapsed) {
    return (
      <button
        {...switchProps}
        className={`shrink-0 w-8 h-8 rounded-md flex items-center justify-center overflow-visible cursor-pointer ${className}`}
        style={plateStyle}
      >
        <Lever light={light} className="w-9 h-[18px]" />
      </button>
    );
  }

  const label = (active: boolean) =>
    `text-label font-semibold leading-none ${active ? "" : "opacity-45"}`;

  return (
    <button
      {...switchProps}
      className="w-full h-12 px-3 rounded-md flex items-center justify-between gap-1 cursor-pointer"
      style={{ ...plateStyle, color: STEEL.rim, textShadow: `0 1px 0 ${STEEL.shine}` }}
    >
      <span className={label(light)}>Light</span>
      <Lever light={light} className="w-[72px] h-9" />
      <span className={label(!light)}>Dark</span>
    </button>
  );
};

export default ThemeToggle;
