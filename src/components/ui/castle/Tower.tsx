import type { CSSProperties } from "react";
import { FLAG, TOWER_W, CROWN_H, POLE_X } from "../../../constants/castle";

/* Voxel watchtower from static assets (scripts/voxel_build.py,
   picked per room by the --vx-* tokens): a 10x3 cube body standing proud
   of the wall, an overhanging ring on corbels with merlons, an arrow-slit
   and a pole. The crown asset sits on top; the 8px shaft tile
   repeats down to the base. Only the animated pennant is drawn here. */

/* Pennant columns (2px wide) taper from the pole to a point. Each frame
   drops some columns one pixel so a wave travels away from the pole;
   the two columns at the pole never move. */
const FLAG_H = [8, 8, 6, 6, 4, 4, 2];
const FLAG_WAVE = [
  [0, 0, 2, 2, 0, 0, 2],
  [0, 0, 0, 2, 2, 0, 0],
  [0, 0, 0, 0, 2, 2, 0],
  [0, 0, 2, 0, 0, 2, 2],
];

const Tower = ({ style }: { style?: CSSProperties }) => (
  <div aria-hidden className="absolute" style={{ width: TOWER_W, ...style }}>
    <div
      className="absolute left-0"
      style={{
        top: 0,
        width: TOWER_W,
        height: CROWN_H,
        background: "var(--vx-crown) no-repeat",
      }}
    />
    <div
      className="absolute left-0 bottom-0"
      style={{
        top: CROWN_H,
        width: TOWER_W,
        background: "var(--vx-shaft) repeat-y",
      }}
    />
    {/* pennant: 4 pixel frames, cycled by .flag-frame in index.css */}
    <svg width={TOWER_W} height="20" shapeRendering="crispEdges" className="absolute top-0 left-0">
      {FLAG_WAVE.map((offsets, f) => (
        <g key={f} className="flag-frame">
          {FLAG_H.map((h, c) => (
            <g key={c}>
              <rect x={POLE_X + c * 2} y={4 + offsets[c]} width="2" height={h} fill={FLAG} />
              {/* shaded underside pixel (the tail point stays flat) */}
              {h > 2 && (
                <rect x={POLE_X + c * 2} y={h + 2 + offsets[c]} width="2" height="2" fill="black" opacity="0.2" />
              )}
            </g>
          ))}
        </g>
      ))}
    </svg>
  </div>
);

export default Tower;
