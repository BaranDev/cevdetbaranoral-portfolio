/* ── Castle layout (px). The stone is baked into the voxel assets
   (scripts/voxel_build.py prints these numbers); only the pennant takes
   its colour from the theme. ── */
export const FLAG = "var(--color-accent)";

/* tower: one asset box; the body's front face sits inside it */
export const TOWER_W = 64; // asset box width (ring overhang + receding side faces)
export const TOWER_BODY_X = 8; // body front face starts this far into the box
export const TOWER_BODY_W = 40; // body front face width (10 cubes)
export const CROWN_H = 68; // crown asset height; the 8px shaft tile repeats below
export const POLE_X = 33; // pennant starts just right of the pole
export const TOWER_RAISE = 80; // box top (pole tip) above the panel top
export const TOWER_OVERHANG = 12; // body front sticks out this far past the panel edge

/* curtain wall: sits on the panel top, between the towers */
export const WALL_H = 26; // battlement tile height (wall + merlons)
export const COURSE_H = 24; // plain run (no merlons), tucked under the towers
export const TILE = 24; // battlement tile: 6 cubes
export const WALL_TUCK = 4; // courses run this far under each tower
export const WALL_INSET = TOWER_BODY_W - TOWER_OVERHANG; // wall ends at the towers' inner faces

/* plinth: protruding slab steps in front of the panel bottom */
export const PLINTH_H = 10; // slab asset height (2 cubes + top face)
export const PLINTH_DROP = 12; // lower step's bottom below the panel
export const PLINTH_OVERHANG = TOWER_OVERHANG; // lower step flush with the towers' outer faces
