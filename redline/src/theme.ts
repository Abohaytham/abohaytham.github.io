import timing from "./timing.json";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const RED = "#D7141E";
export const YELLOW = "#F0C828";
export const GREEN = "#006C35";
export const GOLD = "#D4AF37";
export const FONT = "Cairo, sans-serif";
export const HANDLE = "@abdullah.h_13";

export type Line = {scene: string; ar: string; en: string; startMs: number; endMs: number};
export const TIMING = timing as {voiceFile: string | null; audioCredit?: string; totalMs: number; lines: Line[]};

export const msToF = (ms: number) => Math.round((ms / 1000) * FPS);
export const totalFrames = () => msToF(TIMING.totalMs);

export type SceneWin = {key: string; from: number; duration: number; lines: (Line & {f: number; fEnd: number})[]};

/** Each scene runs from its first line's start to the next scene's first line start (first scene from 0). */
export const sceneWindows = (): SceneWin[] => {
  const keys: string[] = [];
  for (const l of TIMING.lines) if (!keys.includes(l.scene)) keys.push(l.scene);
  return keys.map((key, i) => {
    const ls = TIMING.lines.filter((l) => l.scene === key);
    const from = i === 0 ? 0 : msToF(ls[0].startMs) - 3; // cut lands just before the words
    const nextFirst = TIMING.lines.find((l) => l.scene === keys[i + 1]);
    const to = nextFirst ? msToF(nextFirst.startMs) - 3 : totalFrames();
    return {
      key,
      from,
      duration: Math.max(1, to - from),
      lines: ls.map((l) => ({...l, f: msToF(l.startMs) - from, fEnd: msToF(l.endMs) - from})),
    };
  });
};
