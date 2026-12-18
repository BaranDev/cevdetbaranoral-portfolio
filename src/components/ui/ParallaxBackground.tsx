
const ParallaxBackground = () => (
  <div
    className="fixed inset-0 pointer-events-none z-0"
    style={{
      backgroundColor: "var(--color-background)",
      backgroundImage: "var(--floor)",
      backgroundSize: "var(--floor-size)",
      imageRendering: "pixelated",
    }}
  />
);

export default ParallaxBackground;
