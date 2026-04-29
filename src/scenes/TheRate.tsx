import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS, FONT_FAMILY, HEADING_FONT } from "../constants";

const bullets = [
  { icon: "⬡", text: "6 yrs AI digital humans", delay: 50 },
  { icon: "⚡", text: "6-month pipeline → 30 min", delay: 75 },
  { icon: "🔗", text: "On-chain since 2017", delay: 100 },
  { icon: "🤖", text: "Agentic systems + LLMs", delay: 125 },
  { icon: "🚀", text: "Founded & acquired", delay: 150 },
];

export const TheRate = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Price reveal with big bounce
  const priceSpring = spring({ frame: frame - 5, fps: 30, config: { damping: 6, mass: 0.35 } });
  const priceScale = interpolate(priceSpring, [0, 1], [1.8, 1]);

  const hrOpacity = interpolate(frame, [30, 45], [0, 1], { extrapolateRight: "clamp" });
  const stackOpacity = interpolate(frame, [20, 35], [0, 1], { extrapolateRight: "clamp" });

  // Pulse effect
  const pulse = 1 + Math.sin(frame * 0.06) * 0.03;

  // Rotating glow rings
  const ring1Rot = frame * 1.5;
  const ring2Rot = frame * -0.8;

  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: `radial-gradient(ellipse at 50% 35%, ${COLORS.dim}cc 0%, ${COLORS.bg} 55%)`,
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Glow rings */}
      <div
        style={{
          position: "absolute",
          width: 500,
          height: 500,
          borderRadius: "50%",
          border: `2px solid ${COLORS.purple}22`,
          transform: `rotate(${ring1Rot}deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 650,
          height: 650,
          borderRadius: "50%",
          border: `1px solid ${COLORS.teal}18`,
          transform: `rotate(${ring2Rot}deg)`,
        }}
      />

      {/* Stack label above price */}
      <div
        style={{
          opacity: stackOpacity,
          fontFamily: FONT_FAMILY,
          fontSize: 28,
          color: COLORS.pink,
          letterSpacing: 8,
          marginBottom: 20,
          textTransform: "uppercase",
        }}
      >
        FULL-STACK &middot; CHAIN &middot; AI
      </div>

      {/* THE PRICE */}
      <div
        style={{
          transform: `scale(${priceScale * pulse})`,
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontFamily: HEADING_FONT,
            fontSize: 200,
            fontWeight: 900,
            lineHeight: 0.9,
            background: `linear-gradient(180deg, ${COLORS.yellow} 0%, ${COLORS.pink} 50%, ${COLORS.purple} 100%)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: `drop-shadow(0 0 60px ${COLORS.yellow}88) drop-shadow(0 0 120px ${COLORS.pink}55)`,
          }}
        >
          $130
        </span>
      </div>

      {/* /hr */}
      <div
        style={{
          opacity: hrOpacity,
          fontFamily: HEADING_FONT,
          fontSize: 64,
          fontWeight: 700,
          color: COLORS.white,
          letterSpacing: 6,
          marginBottom: 50,
          textShadow: `0 0 30px ${COLORS.white}44`,
        }}
      >
        / HOUR
      </div>

      {/* Bullets */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {bullets.map((b, i) => {
          const opacity = interpolate(frame, [b.delay, b.delay + 10], [0, 1], {
            extrapolateRight: "clamp",
          });
          const xSlide = interpolate(frame, [b.delay, b.delay + 15], [50, 0], {
            extrapolateRight: "clamp",
          });

          return (
            <div
              key={i}
              style={{
                opacity,
                transform: `translateX(${xSlide}px)`,
                display: "flex",
                alignItems: "center",
                gap: 20,
                padding: "14px 24px",
                backgroundColor: `${COLORS.panel}cc`,
                border: `1px solid ${COLORS.dim}`,
                borderLeft: `4px solid ${COLORS.purple}`,
                minWidth: 600,
              }}
            >
              <span style={{ fontSize: 28 }}>{b.icon}</span>
              <span
                style={{
                  fontFamily: HEADING_FONT,
                  fontSize: 26,
                  color: COLORS.text,
                  fontWeight: 400,
                }}
              >
                {b.text}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom tagline */}
      <div
        style={{
          marginTop: 40,
          fontFamily: FONT_FAMILY,
          fontSize: 24,
          color: COLORS.muted,
          letterSpacing: 4,
          opacity: interpolate(frame, [200, 220], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        ONE RATE &middot; EVERY STACK &middot; ZERO COMPROMISE
      </div>
    </div>
  );
};
