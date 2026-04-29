import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS, FONT_FAMILY, HEADING_FONT } from "../constants";

// Big-hitting skills — rapid fire
const skills = [
  { text: "SOLIDITY", color: COLORS.green, delay: 5, size: 80 },
  { text: "TYPESCRIPT", color: COLORS.purple, delay: 16, size: 72 },
  { text: "ETHEREUM", color: COLORS.teal, delay: 27, size: 68 },
  { text: "PYTHON", color: COLORS.yellow, delay: 38, size: 76 },
  { text: "AI AGENTS", color: COLORS.pink, delay: 50, size: 70 },
  { text: "GO", color: COLORS.teal, delay: 62, size: 90 },
  { text: "NEXT.JS", color: COLORS.purple, delay: 73, size: 66 },
  { text: "AWS", color: COLORS.yellow, delay: 84, size: 82 },
  { text: "POSTGRES", color: COLORS.green, delay: 95, size: 62 },
  { text: "DOCKER", color: COLORS.pink, delay: 106, size: 74 },
  { text: "ON-CHAIN", color: COLORS.green, delay: 118, size: 78 },
  { text: "FULL-STACK", color: COLORS.purple, delay: 130, size: 64 },
];

export const TheStack = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const headerOpacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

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
      {/* Diagonal stripe background for energy */}
      <div
        style={{
          position: "absolute",
          inset: -100,
          background: `repeating-linear-gradient(
            -30deg,
            transparent,
            transparent 20px,
            ${COLORS.dim}11 20px,
            ${COLORS.dim}11 40px
          )`,
          transform: `translateY(${frame * 2}px)`,
        }}
      />

      {/* Header */}
      <div
        style={{
          opacity: headerOpacity,
          fontFamily: FONT_FAMILY,
          fontSize: 22,
          color: COLORS.muted,
          letterSpacing: 6,
          textTransform: "uppercase",
          marginBottom: 40,
        }}
      >
        THE STACK
      </div>

      {/* Skills — rapid fire floating */}
      <div
        style={{
          width: width * 0.9,
          height: height * 0.65,
          position: "relative",
        }}
      >
        {skills.map((skill, i) => {
          const s = spring({
            frame: frame - skill.delay,
            fps: 30,
            config: { damping: 8, mass: 0.4 },
          });
          const scale = interpolate(s, [0, 1], [0.3, 1]);
          const opacity = interpolate(s, [0, 0.5], [0, 1], { extrapolateRight: "clamp" });
          const yOff = interpolate(s, [0, 1], [40, 0]);

          // Stagger positions in a wave pattern
          const col = i % 3;
          const row = Math.floor(i / 3);
          const left = 5 + col * 33;
          const top = 5 + row * 25;

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${left}%`,
                top: `${top}%`,
                transform: `translate(-50%, -50%) scale(${scale}) translateY(${yOff}px)`,
                opacity,
                fontFamily: HEADING_FONT,
                fontSize: skill.size,
                fontWeight: 900,
                color: skill.color,
                textShadow: `0 0 40px ${skill.color}66, 0 0 80px ${skill.color}33`,
                letterSpacing: -1,
                lineHeight: 1,
                whiteSpace: "nowrap",
                transition: "none",
              }}
            >
              {skill.text}
            </div>
          );
        })}
      </div>

      {/* Combo counter */}
      <div
        style={{
          marginTop: 20,
          fontFamily: FONT_FAMILY,
          fontSize: 28,
          color: COLORS.yellow,
          border: `2px solid ${COLORS.yellow}44`,
          padding: "12px 28px",
          letterSpacing: 4,
          textShadow: `0 0 20px ${COLORS.yellow}55`,
        }}
      >
        {Math.min(Math.floor(frame / 10), skills.length)} / {skills.length} LOADED
      </div>
    </div>
  );
};
