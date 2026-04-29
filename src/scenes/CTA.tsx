import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS, FONT_FAMILY, HEADING_FONT } from "../constants";

export const CTA = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const ctaSpring = spring({ frame: frame - 10, fps: 30, config: { damping: 7, mass: 0.4 } });
  const urlOpacity = interpolate(frame, [30, 50], [0, 1], { extrapolateRight: "clamp" });
  const ethOpacity = interpolate(frame, [50, 65], [0, 1], { extrapolateRight: "clamp" });

  // Flashy background
  const flash = Math.sin(frame * 0.1) * 0.03 + 0.05;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: `radial-gradient(ellipse at 50% 50%, ${COLORS.purple}${Math.round(flash * 255).toString(16).padStart(2, "0")} 0%, ${COLORS.bg} 60%)`,
        overflow: "hidden",
        position: "relative",
        gap: 30,
      }}
    >
      {/* HIRE REUBEN */}
      <div style={{ transform: `scale(${ctaSpring})`, textAlign: "center" }}>
        <div
          style={{
            fontFamily: HEADING_FONT,
            fontSize: 120,
            fontWeight: 900,
            color: COLORS.white,
            lineHeight: 0.9,
            textShadow: `0 0 80px ${COLORS.purple}cc, 0 0 160px ${COLORS.purple}66`,
            letterSpacing: -2,
          }}
        >
          HIRE
          <br />
          REUBEN
        </div>
      </div>

      {/* $130/hr reminder */}
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontSize: 40,
          color: COLORS.yellow,
          letterSpacing: 6,
          textShadow: `0 0 30px ${COLORS.yellow}66`,
          opacity: urlOpacity,
        }}
      >
        $130 / HR
      </div>

      {/* Website */}
      <div
        style={{
          opacity: urlOpacity,
          fontFamily: FONT_FAMILY,
          fontSize: 34,
          color: COLORS.teal,
          letterSpacing: 4,
          padding: "20px 40px",
          border: `3px solid ${COLORS.teal}88`,
          backgroundColor: `${COLORS.teal}11`,
          textShadow: `0 0 20px ${COLORS.teal}55`,
        }}
      >
        reuben-smith.com
      </div>

      {/* ETH address */}
      <div
        style={{
          opacity: ethOpacity,
          fontFamily: FONT_FAMILY,
          fontSize: 20,
          color: COLORS.muted,
          letterSpacing: 3,
        }}
      >
        0xREUBEN.ETH
      </div>
    </div>
  );
};
