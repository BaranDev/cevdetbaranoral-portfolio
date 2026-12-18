import type { CSSProperties } from "react";
import { FLAG, TOWER_W, CROWN_H, POLE_X } from "../../../constants/castle";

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
    <svg width={TOWER_W} height="20" shapeRendering="crispEdges" className="absolute top-0 left-0">
      {FLAG_WAVE.map((offsets, f) => (
        <g key={f} className="flag-frame">
          {FLAG_H.map((h, c) => (
            <g key={c}>
              <rect x={POLE_X + c * 2} y={4 + offsets[c]} width="2" height={h} fill={FLAG} />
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
