import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";
import { COLORS, FONT_FAMILY, HEADING_FONT } from "../constants";

export const TheFlex = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // Phase 1: "6 MONTHS" appears (0-60)
  // Phase 2: Glitch/replace with "30 MINUTES" (60-120)
  // Phase 3: Context line + badge (90-160)
  // Phase 4: "Different dimension" tag (140-180)

  const phase1 = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const sixMonthsSpring = spring({ frame, fps: 30, config: { damping: 8, mass: 0.5 } });

  // Glitch transition between 6 months and 30 minutes
  const glitchPhase = interpolate(frame, [65, 78], [0, 1], { extrapolateRight: "clamp" });
  const glitchBack = interpolate(frame, [75, 85], [0, 1], { extrapolateRight: "clamp" });
  const thirtyMinSpring = spring({ frame: frame - 80, fps: 30, config: { damping: 6, mass: 0.4 } });

  const contextOpacity = interpolate(frame, [115, 130], [0, 1], { extrapolateRight: "clamp" });
  const tagOpacity = interpolate(frame, [160, 175], [0, 1], { extrapolateRight: "clamp" });

  // Screen shake during glitch
  const shakeX = Math.sin(frame * 17.7) * 10 * glitchPhase * (1 - glitchBack);
  const shakeY = Math.cos(frame * 13.3) * 6 * glitchPhase * (1 - glitchBack);

  // Color flash
  const flashOpacity = glitchPhase * (1 - glitchBack) * 0.3;

  const showSix = frame < 75;
  const showThirty = frame >= 78;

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
        transform: `translate(${shakeX}px, ${shakeY}px)`,
      }}
    >
      {/* Flash overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: COLORS.white,
          opacity: flashOpacity,
          pointerEvents: "none",
        }}
      />

      {/* Particle burst during transition */}
      {Array.from({ length: 20 }).map((_, i) => {
        const seed = (i * 137.5) % 1;
        const angle = seed * Math.PI * 2;
        const dist = glitchPhase * (1 - glitchBack) * 600;
        const x = width / 2 + Math.cos(angle) * dist;
        const y = height / 2 + Math.sin(angle) * dist;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 6,
              height: 6,
              backgroundColor: i % 2 === 0 ? COLORS.purple : COLORS.teal,
              opacity: glitchPhase * (1 - glitchBack) * 0.8,
              boxShadow: `0 0 10px ${i % 2 === 0 ? COLORS.purple : COLORS.teal}`,
            }}
          />
        );
      })}

      {/* "6 MONTHS" */}
      {showSix && (
        <div
          style={{
            transform: `scale(${sixMonthsSpring})`,
            textAlign: "center",
            opacity: 1 - glitchPhase,
          }}
        >
          <div
            style={{
              fontFamily: HEADING_FONT,
              fontSize: 160,
              fontWeight: 900,
              color: COLORS.white,
              lineHeight: 0.9,
              textShadow: `0 0 80px ${COLORS.purple}88`,
              letterSpacing: -4,
            }}
          >
            6 MONTHS
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 32,
              color: COLORS.muted,
              marginTop: 10,
              letterSpacing: 8,
              textTransform: "uppercase",
            }}
          >
            PIPELINE TIME
          </div>
        </div>
      )}

      {/* Glitch middle — scrambled text */}
      {glitchPhase > 0.3 && glitchBack < 0.7 && (
        <div
          style={{
            position: "absolute",
            fontFamily: HEADING_FONT,
            fontSize: 160,
            fontWeight: 900,
            color: COLORS.pink,
            opacity: glitchPhase * (1 - glitchBack) * 0.8,
            textShadow: `0 0 40px ${COLORS.pink}`,
            lineHeight: 0.9,
            letterSpacing: -4,
          }}
        >
          {Math.random() > 0.5 ? "⬢⬡⬢⬡⬢⬡" : ">_<"}
        </div>
      )}

      {/* "30 MINUTES" */}
      {showThirty && (
        <div
          style={{
            transform: `scale(${thirtyMinSpring})`,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: HEADING_FONT,
              fontSize: 160,
              fontWeight: 900,
              color: COLORS.green,
              lineHeight: 0.9,
              textShadow: `0 0 80px ${COLORS.green}88, 0 0 160px ${COLORS.green}44`,
              letterSpacing: -4,
            }}
          >
            30 MINUTES
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontSize: 32,
              color: COLORS.green,
              marginTop: 10,
              letterSpacing: 8,
              textTransform: "uppercase",
              textShadow: `0 0 20px ${COLORS.green}66`,
            }}
          >
            AFTER REUBEN
          </div>
        </div>
      )}

      {/* Context — what this means */}
      <div
        style={{
          opacity: contextOpacity,
          marginTop: 50,
          fontFamily: HEADING_FONT,
          fontSize: 30,
          color: COLORS.text,
          textAlign: "center",
          lineHeight: 1.6,
        }}
      >
        6 years at Soul Machines
        <br />
        building AI digital humans
      </div>

      {/* Bottom tag */}
      <div
        style={{
          opacity: tagOpacity,
          position: "absolute",
          bottom: 80,
          fontFamily: FONT_FAMILY,
          fontSize: 24,
          color: COLORS.yellow,
          letterSpacing: 4,
          textShadow: `0 0 30px ${COLORS.yellow}55`,
        }}
      >
        THAT&apos;S A DIFFERENT DIMENSION
      </div>
    </div>
  );
};
