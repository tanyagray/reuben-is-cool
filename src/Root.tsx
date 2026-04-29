import { Composition, Audio, useVideoConfig, Sequence, staticFile } from "remotion";
import { Intro } from "./scenes/Intro";
import { TheFlex } from "./scenes/TheFlex";
import { TheStack } from "./scenes/TheStack";
import { TheRate } from "./scenes/TheRate";
import { CTA } from "./scenes/CTA";
import { Outro } from "./scenes/Outro";
import { FPS, TOTAL_FRAMES, SCENES, COLORS } from "./constants";
import { loadFonts } from "./effects/loadFonts";
import { useEffect, useState } from "react";

const FullAd = () => {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    loadFonts().then(() => setFontsLoaded(true));
  }, []);

  if (!fontsLoaded) {
    return (
      <div
        style={{
          flex: 1,
          backgroundColor: COLORS.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: COLORS.purple,
          fontSize: 32,
          fontFamily: "monospace",
        }}
      >
        LOADING...
      </div>
    );
  }

  return (
    <div style={{ flex: 1, backgroundColor: COLORS.bg, position: "relative" }}>
      {/* Background Music */}
      <Audio src={staticFile("audio/chiptune-bg.wav")} volume={0.35} />

      {/* TTS Narration */}
      <Audio src={staticFile("audio/narration.wav")} volume={0.85} />

      {/* Sound Effects */}
      <Sequence from={SCENES.intro.start} durationInFrames={12}>
        <Audio src={staticFile("audio/impact.wav")} volume={0.7} />
      </Sequence>
      <Sequence from={SCENES.theFlex.start} durationInFrames={15}>
        <Audio src={staticFile("audio/whoosh.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={SCENES.theFlex.start + 65} durationInFrames={10}>
        <Audio src={staticFile("audio/glitch.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={SCENES.theStack.start} durationInFrames={15}>
        <Audio src={staticFile("audio/whoosh.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={SCENES.theRate.start} durationInFrames={15}>
        <Audio src={staticFile("audio/impact.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={SCENES.cta.start} durationInFrames={15}>
        <Audio src={staticFile("audio/powerup.wav")} volume={0.5} />
      </Sequence>

      {/* Scenes */}
      <Sequence from={SCENES.intro.start} durationInFrames={SCENES.intro.end - SCENES.intro.start}>
        <Intro />
      </Sequence>
      <Sequence from={SCENES.theFlex.start} durationInFrames={SCENES.theFlex.end - SCENES.theFlex.start}>
        <TheFlex />
      </Sequence>
      <Sequence from={SCENES.theStack.start} durationInFrames={SCENES.theStack.end - SCENES.theStack.start}>
        <TheStack />
      </Sequence>
      <Sequence from={SCENES.theRate.start} durationInFrames={SCENES.theRate.end - SCENES.theRate.start}>
        <TheRate />
      </Sequence>
      <Sequence from={SCENES.cta.start} durationInFrames={SCENES.cta.end - SCENES.cta.start}>
        <CTA />
      </Sequence>
      <Sequence from={SCENES.outro.start} durationInFrames={SCENES.outro.end - SCENES.outro.start}>
        <Outro />
      </Sequence>
    </div>
  );
};

export const Root = () => {
  return (
    <>
      <Composition
        id="ReubenAd"
        component={FullAd}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
    </>
  );
};
