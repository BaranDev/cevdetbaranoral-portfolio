import type { CSSProperties, ReactNode } from "react";
import Tower from "./Tower";
import Wall from "./Wall";
import {
  TOWER_W,
  TOWER_BODY_X,
  TOWER_BODY_W,
  TOWER_RAISE,
  TOWER_OVERHANG,
  WALL_H,
  WALL_INSET,
  PLINTH_H,
  PLINTH_DROP,
  PLINTH_OVERHANG,
} from "../../../constants/castle";

/* ── CastlePanel: wraps any content in castle edges ────────────
   Towers flank the sides, a curtain wall runs along the top and
   a stepped plinth grounds the bottom. Leave clearance around it:
   TOWER_RAISE px above, TOWER_OVERHANG px at the sides,
   PLINTH_DROP px below. */

/* towers run from crown tip down to the plinth bottom */
const towerStyle: CSSProperties = {
  top: -TOWER_RAISE,
  height: `calc(100% + ${TOWER_RAISE + PLINTH_DROP}px)`,
};

const CastlePanel = ({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div className={`relative ${className}`}>
      {/* left tower first: the wall is painted over its receding side */}
      <Tower style={{ ...towerStyle, left: -(TOWER_OVERHANG + TOWER_BODY_X) }} />
      {/* curtain wall along the top, flush with the crown bodies */}
      <Wall
        style={{ top: -WALL_H, left: WALL_INSET, right: WALL_INSET }}
      />

      {/* right tower over the wall end; each tower's body front sits
          TOWER_OVERHANG px past the panel edge */}
      <Tower
        style={{
          ...towerStyle,
          right: -(TOWER_OVERHANG + TOWER_W - TOWER_BODY_X - TOWER_BODY_W),
        }}
      />

      {/* stepped plinth: two protruding slabs in front of the panel bottom */}
      <div
        aria-hidden
        className="absolute left-0 right-0"
        style={{
          bottom: -2,
          height: PLINTH_H,
          background: "var(--vx-plinth) repeat-x",
        }}
      />
      <div
        aria-hidden
        className="absolute"
        style={{
          bottom: -PLINTH_DROP,
          left: -PLINTH_OVERHANG,
          right: -PLINTH_OVERHANG,
          height: PLINTH_H,
          background: "var(--vx-plinth) repeat-x",
        }}
      />

      {children}
    </div>
  );
};

export default CastlePanel;
