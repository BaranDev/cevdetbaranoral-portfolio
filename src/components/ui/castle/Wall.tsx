import { useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  WALL_H,
  COURSE_H,
  WALL_TUCK,
  TILE,
} from "../../../constants/castle";

/** Curtain wall between the towers. The walk and base run edge to edge;
    merlons and corbels repeat on a TILE-wide pattern, so they render only
    as whole tiles, centered — no half-merlon ever collides with a tower,
    and each tile is symmetric so both tower gaps match. */
const Wall = ({ style }: { style?: CSSProperties }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [tiles, setTiles] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) =>
      setTiles(
        Math.max(0, Math.floor(e.contentRect.width / TILE)),
      ),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="absolute"
      style={{ height: WALL_H, ...style }}
    >
      {/* continuous courses (voxel asset, tiles in x), tucked under the
          towers */}
      <div
        className="absolute"
        style={{
          top: WALL_H - COURSE_H,
          height: COURSE_H,
          left: -WALL_TUCK,
          width: `calc(100% + ${2 * WALL_TUCK}px)`,
          background: "var(--vx-course) repeat-x",
        }}
      />
      {/* battlements (voxel tile), snapped to whole tiles, centered */}
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          top: 0,
          height: WALL_H,
          width: tiles * TILE,
          background: "var(--vx-wall) repeat-x",
        }}
      />
    </div>
  );
};

export default Wall;
