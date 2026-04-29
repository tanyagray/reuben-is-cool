import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS, FONT_FAMILY, HEADING_FONT } from "../constants";

export const Intro = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Slamming entrance
  const slam = spring({ frame, fps: 30, config: { damping: 6, mass: 0.4 } });
  const overshoot = spring({ frame: frame - 6, fps: 30, config: { damping: 3, mass: 0.3 } });

  const titleScale = interpolate(slam, [0, 1], [2.5, 1]);
  const subtitleOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: "clamp" });
  const scanlines = interpolate(frame, [0, 90], [0, 500], { extrapolateRight: "clamp" });

  // Glitch offset
  const glitchX = (Math.sin(frame * 0.9) * 8 + Math.sin(frame * 7.3) * 4) * (1 - slam);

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
      }}
    >
      {/* Scanlines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.06) 3px, rgba(0,0,0,0.06) 6px)`,
          backgroundPosition: `0 ${scanlines}px`,
          opacity: 0.6,
          pointerEvents: "none",
        }}
      />

      {/* Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(109,40,217,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(109,40,217,0.06) 1px, transparent 1px)
          `,
          backgroundSize: "50px 50px",
          opacity: 0.5,
        }}
      />

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at center, transparent 50%, ${COLORS.bg} 100%)`,
        }}
      />

      {/* Title with glitch */}
      <div
        style={{
          transform: `scale(${titleScale}) translateX(${glitchX}px)`,
          textAlign: "center",
          position: "relative",
        }}
      >
        {/* Glitch shadow layers */}
        <h1
          style={{
            position: "absolute",
            top: 0,
            left: 4,
            right: 0,
            fontFamily: HEADING_FONT,
            fontSize: 130,
            fontWeight: 900,
            lineHeight: 0.9,
            margin: 0,
            color: COLORS.pink,
            opacity: 0.3 * (1 - slam),
            letterSpacing: -4,
            clipPath: "inset(40% 0 40% 0)",
          }}
        >
          REUBEN
          <br />
          SMITH
        </h1>
        <h1
          style={{
            position: "absolute",
            top: 0,
            left: -4,
            right: 0,
            fontFamily: HEADING_FONT,
            fontSize: 130,
            fontWeight: 900,
            lineHeight: 0.9,
            margin: 0,
            color: COLORS.teal,
            opacity: 0.3 * (1 - slam),
            letterSpacing: -4,
            clipPath: "inset(20% 0 60% 0)",
          }}
        >
          REUBEN
          <br />
          SMITH
        </h1>

        {/* Main title */}
        <h1
          style={{
            fontFamily: HEADING_FONT,
            fontSize: 130,
            fontWeight: 900,
            lineHeight: 0.9,
            margin: 0,
            background: `linear-gradient(135deg, #ffffff 0%, ${COLORS.purple} 40%, ${COLORS.teal} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: `drop-shadow(0 0 60px ${COLORS.purple}66)`,
            letterSpacing: -4,
          }}
        >
          REUBEN
          <br />
          SMITH
        </h1>
      </div>

      {/* Subtitle — punchy and small */}
      <div
        style={{
          opacity: subtitleOpacity,
          marginTop: 30,
          fontFamily: FONT_FAMILY,
          fontSize: 24,
          color: COLORS.green,
          letterSpacing: 6,
          textTransform: "uppercase",
        }}
      >
        ENGINEER &middot; BLOCKCHAIN &middot; AI
      </div>

      {/* Corner tech brackets */}
      {[
        { top: 30, left: 40, br: "none", bl: "none" },
        { top: 30, right: 40, bl: "none", br: "none" },
        { bottom: 30, left: 40, tr: "none", br: "none" },
        { bottom: 30, right: 40, tl: "none", br: "none" },
      ].map((pos, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            ...pos,
            width: 40,
            height: 40,
            border: `3px solid ${COLORS.purple}66`,
            borderTopLeftRadius: pos.bl === "none" && pos.br === "none" ? 0 : undefined,
            borderTopRightRadius: pos.bl === "none" && pos.br === "none" ? 0 : undefined,
            borderBottomLeftRadius: pos.tl === "none" && pos.br === "none" ? 0 : undefined,
            borderBottomRightRadius: pos.tl === "none" && pos.br === "none" ? 0 : undefined,
            borderTop: pos.br === "none" && pos.bl === "none" ? "none" : `3px solid ${COLORS.purple}66`,
            borderBottom: pos.tr === "none" && pos.tl === "none" ? "none" : `3px solid ${COLORS.purple}66`,
            borderLeft: pos.br === "none" && pos.tr === "none" ? "none" : `3px solid ${COLORS.purple}66`,
            borderRight: pos.bl === "none" && pos.tl === "none" ? "none" : `3px solid ${COLORS.purple}66`,
          }}
        />
      ))}
    </div>
  );
};
