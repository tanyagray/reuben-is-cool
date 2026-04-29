import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS, FONT_FAMILY, HEADING_FONT } from "../constants";

export const Outro = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const fadeOut = interpolate(frame, [80, 120], [1, 0], { extrapolateLeft: "clamp" });

  // Starfield particles drifting out
  const particles = Array.from({ length: 50 }, (_, i) => {
    const seed = (i * 137.5) % 1;
    const angle = seed * Math.PI * 2;
    const radius = 100 + seed * 600 + frame * (0.3 + seed * 0.8);
    const x = width / 2 + Math.cos(angle) * radius;
    const y = height / 2 + Math.sin(angle) * radius * 0.5;
    const alpha = (0.05 + seed * 0.3) * fadeOut;
    const color = [COLORS.purple, COLORS.teal, COLORS.green, COLORS.pink][i % 4];
    return { x, y, size: 1.5 + seed * 4, alpha, color };
  });

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: COLORS.bg,
        overflow: "hidden",
        position: "relative",
        opacity: fadeOut,
      }}
    >
      {/* Particles drifting outward */}
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.alpha,
            boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          }}
        />
      ))}

      {/* Final logo mark */}
      <div
        style={{
          textAlign: "center",
          transform: `scale(${interpolate(frame, [0, 30], [0.8, 1], { extrapolateRight: "clamp" })})`,
        }}
      >
        <div
          style={{
            fontFamily: HEADING_FONT,
            fontSize: 72,
            fontWeight: 900,
            background: `linear-gradient(135deg, ${COLORS.purple}, ${COLORS.teal})`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            letterSpacing: 4,
            marginBottom: 16,
          }}
        >
          REUBEN SMITH
        </div>
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontSize: 20,
            color: COLORS.muted,
            letterSpacing: 6,
            textTransform: "uppercase",
          }}
        >
          ON-CHAIN &middot; ALWAYS BUILDING
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          fontFamily: FONT_FAMILY,
          fontSize: 14,
          color: COLORS.muted,
          letterSpacing: 3,
        }}
      >
        BUILT ON VIBES &middot; NEVER RUGGED
      </div>
    </div>
  );
};
