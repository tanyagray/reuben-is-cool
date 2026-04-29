import { writeFileSync, unlinkSync, existsSync } from "fs";
import { execSync } from "child_process";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const AUDIO_DIR = resolve(__dirname, "..", "public", "audio");

const SAMPLE_RATE = 44100;
const BPM = 128;
const BEAT_SEC = 60 / BPM;

// ─── WAV HELPERS ────────────────────────────────────────────

function writeWav(filepath, samples) {
  const numSamples = samples.length;
  const buf = Buffer.alloc(44 + numSamples * 2);
  let off = 0;
  const w = (o, s) => buf.write(s, o + off, "ascii");
  const u32 = (o, v) => buf.writeUInt32LE(v, o + off);
  const u16 = (o, v) => buf.writeUInt16LE(v, o + off);
  const s16 = (o, v) => buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(Math.max(-1, Math.min(1, v)) * 32767))), o + off);

  w(0, "RIFF"); u32(4, 36 + numSamples * 2); w(8, "WAVE");
  w(12, "fmt "); u32(16, 16); u16(20, 1); u16(22, 1);
  u32(24, SAMPLE_RATE); u32(28, SAMPLE_RATE * 2); u16(32, 2); u16(34, 16);
  w(36, "data"); u32(40, numSamples * 2);
  for (let i = 0; i < numSamples; i++) s16(44 + i * 2, samples[i]);
  writeFileSync(filepath, buf);
  console.log(`  ✓ ${filepath}`);
}

const toSamp = (s) => Math.floor(s * SAMPLE_RATE);

// ─── NOTES ──────────────────────────────────────────────────

const N = {
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
  C6: 1046.50, D6: 1174.66, E6: 1318.51,
};

// ─── OSCILLATORS ────────────────────────────────────────────

function sqr(t, freq) { return Math.sign(Math.sin(2 * Math.PI * freq * t)) * 0.5; }
function tri(t, freq) { const p = (freq * t) % 1; return (Math.abs(p - 0.5) * 4 - 1) * 0.5; }
function pulse(t, freq, duty = 0.25) { return ((freq * t) % 1 < duty ? 0.65 : -0.65); }
function noise() { return (Math.random() * 2 - 1) * 0.5; }

// ─── ENVELOPE ───────────────────────────────────────────────

function env(t, dur, a = 0.005, d = 0.04, s = 0.7, r = 0.08) {
  if (t < a) return t / a;
  if (t < a + d) return 1 - (1 - s) * ((t - a) / d);
  if (t < dur - r) return s;
  if (t < dur) return s * (1 - (t - (dur - r)) / r);
  return 0;
}

// ─── PLAY NOTE INTO BUFFER ──────────────────────────────────

function note(buf, startSamp, freq, durSec, waveFn, vol = 0.5) {
  const end = startSamp + toSamp(durSec);
  for (let i = startSamp; i < end && i < buf.length; i++) {
    const t = (i - startSamp) / SAMPLE_RATE;
    buf[i] += waveFn(t, freq) * env(t, durSec) * vol;
  }
}

// ─── PERCUSSION ─────────────────────────────────────────────

function kick(buf, s, vol = 0.8) {
  for (let i = 0; i < toSamp(0.13) && s + i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    buf[s + i] += Math.sin(2 * Math.PI * (140 - t * 1400) * t) * Math.exp(-t * 18) * vol;
  }
}

function snare(buf, s, vol = 0.5) {
  for (let i = 0; i < toSamp(0.1) && s + i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    buf[s + i] += (noise() * 0.7 + Math.sin(2 * Math.PI * 180 * t) * 0.3) * Math.exp(-t * 22) * vol;
  }
}

function hh(buf, s, vol = 0.28) {
  for (let i = 0; i < toSamp(0.05) && s + i < buf.length; i++) {
    buf[s + i] += noise() * Math.exp(-i / SAMPLE_RATE * 55) * vol;
  }
}

function ohh(buf, s, vol = 0.22) {
  for (let i = 0; i < toSamp(0.13) && s + i < buf.length; i++) {
    buf[s + i] += noise() * Math.exp(-i / SAMPLE_RATE * 30) * vol;
  }
}

function beatSamp(beat) {
  return Math.floor(beat * BEAT_SEC * SAMPLE_RATE);
}

// ─── CHIPTUNE MUSIC (36 secs, much more dynamic) ────────────

function generateMusic() {
  const totalBeats = Math.ceil(36 / BEAT_SEC);
  const buf = new Float32Array(toSamp(36));

  // ── BASS LINE (triangle, varied patterns) ──

  const bassPhrases = [
    // Intro: sparse, building
    { start: 0, len: 8, notes: ["A2",null,"A2",null,"C3",null,"E3",null], rhythm: [1,1,1,1,1,1,1,1] },
    { start: 8, len: 8, notes: ["A2","A2","C3","C3","E3","E3","A3","G2"], rhythm: [1,1,1,1,1,1,1,1] },
    // Verse A
    { start: 16, len: 8, notes: ["A2","C3","F2","C3","A2","E3","G2","D3"], rhythm: [1,1,1,1,1,1,1,1] },
    { start: 24, len: 8, notes: ["F2","A2","C3","F3","G2","B2","D3","G3"], rhythm: [1,1,1,1,1,1,1,1] },
    // Pre-chorus: building tension
    { start: 32, len: 8, notes: ["D2","D3","E2","E3","F2","F3","G2","G3"], rhythm: [1,1,1,1,1,1,1,1] },
    // Chorus: full, syncopated
    { start: 40, len: 8, notes: ["A2","G2","F2","E2","D2","C3","G2","A2"], rhythm: [0.5,1.5,0.5,1.5,0.5,1.5,0.5,1.5] },
    // Post-chorus: driving
    { start: 48, len: 8, notes: ["F2","G2","A2","C3","G2","A2","E3","D3"], rhythm: [1,1,0.5,1.5,1,1,1,1] },
    // Breakdown: sparse
    { start: 56, len: 4, notes: ["A1",null,null,"A1"], rhythm: [1,1,1,1] },
    { start: 60, len: 4, notes: ["C2",null,"E2",null], rhythm: [1,1,1,1] },
    // Build back
    { start: 64, len: 8, notes: ["A2","C3","E3","A3","C3","E3","G3","A3"], rhythm: [1,1,1,1,1,1,1,1] },
    // Final chorus
    { start: 72, len: 8, notes: ["A2","C3","E3","G3","D3","F3","A3","E3"], rhythm: [0.5,1.5,0.5,1.5,0.5,1.5,0.5,1.5] },
    // Outro
    { start: 80, len: 8, notes: ["A2","F2","C3","G2","A2","F2","E3","A2"], rhythm: [1,1,1,1,1,1,1,1] },
    // Final
    { start: 88, len: 4, notes: ["A2","C3","E3","A3"], rhythm: [1,1,1,1] },
  ];

  for (const p of bassPhrases) {
    let b = p.start;
    for (let i = 0; i < p.notes.length && i < p.rhythm.length; i++) {
      if (p.notes[i]) {
        note(buf, beatSamp(b), N[p.notes[i]], BEAT_SEC * p.rhythm[i] * 0.88, tri, 0.38);
      }
      b += p.rhythm[i];
    }
  }

  // ── LEAD MELODY (pulse with varying duty for timbre change) ──

  const melodyPhrases = [
    // Intro: ambient
    { start: 0, notes: [["E4"],null,["A4"],null,["C5"],null,["E5"],null], rhythm: [1,1,1,1,1,1,1,1], duty: 0.5, vol: 0.18 },
    { start: 8, notes: [["A4","C5"],["E5"],["C5"],["E5"],["A5"],["E5"],["C5"],["A4"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.35, vol: 0.2 },
    // Verse A
    { start: 16, notes: [["E4","A4"],["C5"],["E5"],["D5"],["C5"],["A4"],["G4"],["E4"]], rhythm: [1.5,0.5,1,1,1.5,0.5,1,1], duty: 0.25, vol: 0.22 },
    { start: 24, notes: [["F4","A4"],["C5"],["F5"],["E5"],["D5"],["C5"],["A4"],["G4"]], rhythm: [1.5,0.5,1,1,1,1,1,1], duty: 0.25, vol: 0.22 },
    // Pre-chorus: building intensity
    { start: 32, notes: [["D4","F4"],["A4"],["D5"],["E5"],["D5"],["C5"],["A4"],["G4"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.2, vol: 0.24 },
    { start: 36, notes: [["E4","G4"],["C5"],["E5"],["G5"],["E5"],["C5"],["A4"],null], rhythm: [1,1,1,1,1,1,1,1], duty: 0.15, vol: 0.26 },
    // Chorus: BIG layered chords
    { start: 40, notes: [["A4","C5","E5"],["A4","C5","E5"],["F4","A4","C5"],["F4","A4","C5"],["G4","B4","D5"],["G4","B4","D5"],["A4","C5","E5"],["A4","C5","E5"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.12, vol: 0.28 },
    { start: 44, notes: [["A5"],["E5"],["C5"],["A4"],["G5"],["E5"],["C5"],["G4"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.15, vol: 0.3 },
    // Post-chorus
    { start: 48, notes: [["F4","A4"],["F4","A4"],["C5","E5"],["C5","E5"],["G4","B4"],["G4","B4"],["A4","C5"],null], rhythm: [1,1,1,1,1,1,1,1], duty: 0.2, vol: 0.24 },
    { start: 52, notes: [["C5","E5","A5"],["E5","G5"],["D5","F5"],["C5","E5"],["A4","C5"],["E5"],["D5"],["C5"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.2, vol: 0.25 },
    // Breakdown: sparse
    { start: 56, notes: [null,null,["A3"],null,null,["C4"],null,null], rhythm: [1,1,1,1,1,1,1,1], duty: 0.5, vol: 0.15 },
    { start: 60, notes: [["E4"],null,["A4"],null,["C5"],null,["E5"],null], rhythm: [1,1,1,1,1,1,1,1], duty: 0.5, vol: 0.16 },
    // Build back: ascending
    { start: 64, notes: [["A3","C4"],["E4"],["A4"],["C5"],["E5"],["A5"],["C6"],["E6"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.3, vol: 0.2 },
    { start: 68, notes: [["A5","C6"],["E6"],["A5"],["C6"],["E6"],["C6"],["A5"],["E5"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.18, vol: 0.26 },
    // Final chorus: peak energy
    { start: 72, notes: [["A4","C5","E5","A5"],null,["F4","A4","C5","F5"],null,["G4","B4","D5","G5"],null,["A4","C5","E5","A5"],["A4","C5","E5","A5"]], rhythm: [1.5,0.5,1.5,0.5,1.5,0.5,1,1], duty: 0.1, vol: 0.3 },
    { start: 76, notes: [["A5"],["C6"],["E6"],["A6"],["E6"],["C6"],["A5"],["E5"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.12, vol: 0.28 },
    // Outro: winding down
    { start: 80, notes: [["A4","C5","E5"],["A4"],["F4","A4","C5"],["F4"],["C5","E5","G5"],["C5"],["G4","B4","D5"],["G4"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.25, vol: 0.22 },
    { start: 84, notes: [["E5"],["C5"],["A4"],["E4"],["A4"],["C5"],["E5"],["A5"]], rhythm: [1,1,1,1,1,1,1,1], duty: 0.3, vol: 0.2 },
    // Final chord
    { start: 88, notes: [["A3","C4","E4","A4","C5","E5"]], rhythm: [4], duty: 0.5, vol: 0.18 },
  ];

  for (const p of melodyPhrases) {
    let b = p.start;
    for (let i = 0; i < p.notes.length && i < p.rhythm.length; i++) {
      const chord = p.notes[i];
      const dur = p.rhythm[i] * BEAT_SEC;
      if (chord) {
        for (const freq of chord) {
          note(buf, beatSamp(b), N[freq], dur * 0.82, (t, f) => pulse(t, f, p.duty), p.vol / chord.length);
        }
      }
      b += p.rhythm[i];
    }
  }

  // ── ARPEGGIO FILLS (section transitions) ──

  const arps = [
    { beat: 14, dur: 2, chord: ["A3","C4","E4","A4","C5","E5"] },
    { beat: 30, dur: 2, chord: ["F3","A3","C4","F4","A4","C5"] },
    { beat: 38, dur: 2, chord: ["D3","F3","A3","D4","F4","A4"] },
    { beat: 46, dur: 2, chord: ["G3","B3","D4","G4","B4","D5"] },
    { beat: 54, dur: 2, chord: ["C4","E4","G4","C5","E5","G5"] },
    { beat: 70, dur: 2, chord: ["A3","C4","E4","A4","C5","E5"] },
    { beat: 78, dur: 2, chord: ["F3","A3","C4","F4","A4","C5"] },
    { beat: 86, dur: 2, chord: ["E4","G4","B4","E5","G5","B5"] },
  ];

  for (const a of arps) {
    const steps = a.dur * 8;
    for (let s = 0; s < steps; s++) {
      const beat = a.beat + s / 8;
      note(buf, beatSamp(beat), N[a.chord[s % a.chord.length]], 0.06, tri, 0.14);
    }
  }

  // ── PERCUSSION (4 distinct dynamic sections) ──

  for (let beat = 0; beat < totalBeats; beat++) {
    const s = beatSamp(beat);
    const barBeat = beat % 4;

    const isPreDrop = beat >= 38 && beat <= 39; // fill before chorus
    const isFirstDropBeat = beat === 40;
    const isSecondFill = beat >= 54 && beat <= 55;
    const isSecondDrop = beat === 56;
    const isBreakdown = beat > 56 && beat < 64;
    const isFourFloor = (beat >= 40 && beat < 56) || (beat >= 72 && beat < 80);
    const isOutro = beat >= 80;

    if (isBreakdown) {
      if (beat % 4 === 0) kick(buf, s, 0.45);
      continue;
    }

    if (isPreDrop || isSecondFill) {
      // Drum fill: 16th note snares ramping
      for (let f = 0; f < 4; f++) {
        snare(buf, beatSamp(beat + f * 0.25), 0.3 + f * 0.05);
      }
      continue;
    }

    if (isFirstDropBeat || isSecondDrop) {
      kick(buf, s, 1.0); // BIG drop kick
      snare(buf, s, 0.6);
      continue;
    }

    if (isFourFloor) {
      kick(buf, s, 0.72);
      if (barBeat === 1 || barBeat === 3) snare(buf, s, 0.5);
      for (let sub = 0; sub < 2; sub++) hh(buf, beatSamp(beat + sub * 0.5), 0.25);
      if (barBeat === 3 && Math.floor(beat / 8) % 2 === 0) ohh(buf, beatSamp(beat + 0.5), 0.2);
    } else if (beat >= 32 && beat < 40) {
      kick(buf, s, barBeat === 0 || barBeat === 2 ? 0.65 : 0);
      if (barBeat === 1 || barBeat === 3) snare(buf, s, 0.45);
      for (let sub = 0; sub < 2; sub++) hh(buf, beatSamp(beat + sub * 0.5), 0.22);
    } else if (beat < 16) {
      kick(buf, s, barBeat === 0 ? 0.5 : 0);
      if (barBeat === 2) snare(buf, s, 0.3);
      for (let sub = 0; sub < 2; sub++) hh(buf, beatSamp(beat + sub * 0.5), 0.2);
    } else if (isOutro) {
      kick(buf, s, barBeat === 0 ? 0.5 : 0);
      if (barBeat === 2) snare(buf, s, 0.35);
      hh(buf, s, 0.15);
      hh(buf, beatSamp(beat + 0.5), 0.15);
    } else {
      kick(buf, s, barBeat === 0 || barBeat === 2 ? 0.6 : 0);
      if (barBeat === 1 || barBeat === 3) snare(buf, s, 0.45);
      for (let sub = 0; sub < 2; sub++) hh(buf, beatSamp(beat + sub * 0.5), 0.22);
    }

    // Ghost snares for groove
    if (barBeat === 1 || barBeat === 3) {
      snare(buf, beatSamp(beat + 0.25), 0.11);
      snare(buf, beatSamp(beat + 0.75), 0.11);
    }
  }

  // ── FILTER SWEEP (intro — gradually open low-pass) ──
  const sweepEnd = toSamp(4);
  for (let i = 0; i < sweepEnd && i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    buf[i] *= Math.min(1, (0.1 + (t / 4) * 0.9) * 3);
  }

  // ── MASTER ──
  for (let i = 0; i < buf.length; i++) {
    buf[i] = Math.tanh(buf[i] * 1.6);
  }

  return buf;
}

// ─── SOUND EFFECTS ──────────────────────────────────────────

function generateImpact() {
  const d = toSamp(1.0);
  const b = new Float32Array(d);
  for (let i = 0; i < d; i++) {
    const t = i / SAMPLE_RATE;
    b[i] += Math.sin(2 * Math.PI * (60 - t * 30) * t) * Math.exp(-t * 4) * 0.9;
    b[i] += noise() * Math.exp(-t * 20) * 0.5;
    b[i] += Math.sin(2 * Math.PI * 45 * t) * Math.exp(-t * 6) * 0.6;
    b[i] = Math.tanh(b[i] * 1.5);
  }
  return b;
}

function generateWhoosh() {
  const d = toSamp(0.6);
  const b = new Float32Array(d);
  for (let i = 0; i < d; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 800 + t * 3000;
    const e = Math.sin(t * Math.PI / 0.6);
    b[i] += (Math.sin(2 * Math.PI * freq * t) * 0.3 + noise() * 0.7) * e * 0.6;
  }
  return b;
}

function generateGlitch() {
  const d = toSamp(0.4);
  const b = new Float32Array(d);
  for (let i = 0; i < d; i++) {
    const t = i / SAMPLE_RATE;
    const bursts = Math.floor(t * 30) % 5 === 0 ? 1 : 0;
    const freq = 200 + Math.random() * 3000;
    b[i] += sqr(t, freq) * bursts * 0.6 * Math.exp(-t * 5);
    b[i] += noise() * 0.4 * Math.exp(-t * 8);
  }
  return b;
}

function generatePowerUp() {
  const d = toSamp(0.7);
  const b = new Float32Array(d);
  for (let i = 0; i < d; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 200 + t * 1500;
    const e = Math.exp(-t * 2) * 0.6;
    b[i] += sqr(t, freq) * e;
    b[i] += tri(t, freq * 1.4) * e * 0.4;
  }
  return b;
}

// ─── MAIN ───────────────────────────────────────────────────

console.log("Generating 8-bit audio assets...\n");

console.log("Chiptune background music (36s, dynamic)...");
writeWav(resolve(AUDIO_DIR, "chiptune-bg.wav"), generateMusic());

console.log("\nSound effects...");
writeWav(resolve(AUDIO_DIR, "impact.wav"), generateImpact());
writeWav(resolve(AUDIO_DIR, "whoosh.wav"), generateWhoosh());
writeWav(resolve(AUDIO_DIR, "glitch.wav"), generateGlitch());
writeWav(resolve(AUDIO_DIR, "powerup.wav"), generatePowerUp());

// ─── TTS NARRATION (shorter, punchier) ──────────────────────

console.log("\nTTS Narration...");
const narration = [
  "Reuben Smith. Full-stack, blockchain, AI.",
  "Six years building digital humans at Soul Machines.",
  "He took a six-month pipeline down to thirty minutes.",
  "Solidity. TypeScript. Python. Go.",
  "Founded Veeta. Acquired by EasyAudit.",
  "One hundred thirty dollars an hour.",
  "Hire Reuben at reuben-smith.com.",
].join(" ");

const aiffPath = resolve(AUDIO_DIR, "narration.aiff");
const wavPath = resolve(AUDIO_DIR, "narration.wav");

try {
  execSync(`say "${narration}" -o "${aiffPath}" -r 195`, {
    stdio: "pipe",
    timeout: 30000,
  });
  execSync(`afconvert -f WAVE -d LEI16 "${aiffPath}" "${wavPath}"`, {
    stdio: "pipe",
  });
  if (existsSync(aiffPath)) unlinkSync(aiffPath);
  console.log("  ✓ narration.wav");
} catch (e) {
  console.log("  ⚠ TTS requires macOS. Creating silent placeholder.");
  const sil = new Float32Array(toSamp(18));
  writeWav(wavPath, sil);
}

// Clean up old SFX
["coin.wav", "blip.wav", "levelup.wav"].forEach((f) => {
  const p = resolve(AUDIO_DIR, f);
  if (existsSync(p)) unlinkSync(p);
});

console.log("\nDone! Audio files in public/audio/");
