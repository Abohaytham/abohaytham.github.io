import timing from "./timing.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const RED = "#D7141E";
export const YELLOW = "#F0C828";
export const GREEN = "#006C35";
export const GOLD = "#D4AF37";
export const FONT = "Cairo, sans-serif";
export const FLASH_FRAMES = 4; // ~0.12s
export const HANDLE = "@abdullah.h_13";

export type Segment = {
  id: number;
  startMs: number;
  endMs: number;
  ar: string;
  en: string;
  accentMs?: number;
};

export const TIMING = timing as {
  voiceFile: string | null;
  totalMs: number;
  segments: Segment[];
};

export const msToF = (ms: number) => Math.round((ms / 1000) * FPS);

/** Scene i runs from its sentence start to the next sentence start (scene 1 starts at 0). */
export const sceneWindows = () => {
  const segs = TIMING.segments;
  return segs.map((s, i) => {
    const from = i === 0 ? 0 : msToF(s.startMs);
    const to = i === segs.length - 1 ? msToF(TIMING.totalMs) : msToF(segs[i + 1].startMs);
    return {seg: s, from, duration: Math.max(1, to - from)};
  });
};

export const totalFrames = () => msToF(TIMING.totalMs);
