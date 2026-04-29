export const COLORS = {
  bg: "#04050f",
  panel: "#080b1a",
  purple: "#8b5cf6",
  violet: "#6d28d9",
  green: "#10b981",
  teal: "#06b6d4",
  pink: "#ec4899",
  yellow: "#f59e0b",
  dim: "#1e1b4b",
  text: "#c7d2fe",
  muted: "#4c4f6b",
  white: "#ffffff",
  black: "#000000",
};

export const FPS = 30;
export const DURATION_SECONDS = 35;
export const TOTAL_FRAMES = FPS * DURATION_SECONDS;

export const SCENES = {
  intro: { start: 0, end: 90 },            // 0-3s   — name slam
  theFlex: { start: 90, end: 300 },        // 3-10s  — 6mo→30min hero stat
  theStack: { start: 300, end: 510 },      // 10-17s — skills blitz
  theRate: { start: 510, end: 780 },       // 17-26s — $130/hr centerpiece
  cta: { start: 780, end: 930 },           // 26-31s — hire + website
  outro: { start: 930, end: 1050 },        // 31-35s — fade out
};

export const FONT_FAMILY = "'Fira Code', 'Courier New', monospace";
export const HEADING_FONT = "'Space Grotesk', 'Arial Black', sans-serif";
