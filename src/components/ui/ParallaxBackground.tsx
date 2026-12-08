/* ────────────────────────────────────────────────────────────
 *  ParallaxBackground - TEMPORARY plain color fallback
 *  The full HD parallax implementation lives in git history
 *  (see ParallaxBackground.jsx prior to the TS migration)
 *  and will be restored in the next update.
 * ──────────────────────────────────────────────────────────── */

const ParallaxBackground = () => (
  <div
    className="fixed inset-0 pointer-events-none z-0"
    style={{
      backgroundColor: "var(--color-background)",
      // faint arcade floor: worn tiles (light) / black-light carpet (dark)
      backgroundImage: "var(--floor)",
      backgroundSize: "var(--floor-size)",
      imageRendering: "pixelated",
    }}
  />
);

export default ParallaxBackground;
