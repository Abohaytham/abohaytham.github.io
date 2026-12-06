// Usage: node scripts/sync-voice.mjs [path/to/voice.mp3|m4a]
// 1) copies the voice into public/, 2) transcribes it (whisper.cpp, Arabic, word timestamps),
// 3) aligns each scene sentence to the spoken words and rewrites src/timing.json.
import fs from "fs";
import path from "path";
import {execSync} from "child_process";
import {transcribe, toCaptions} from "@remotion/install-whisper-cpp";

const root = process.cwd();
const candidates = [process.argv[2], "voice.mp3", "voice.m4a", "../voice.mp3", "../voice.m4a"].filter(Boolean);
const src = candidates.map((c) => path.resolve(root, c)).find((p) => fs.existsSync(p));
if (!src) throw new Error("voice.mp3 / voice.m4a not found");
const ext = path.extname(src);
fs.copyFileSync(src, path.join(root, "public", `voice${ext}`));

fs.mkdirSync(path.join(root, "scratch"), {recursive: true});
const wav = path.join(root, "scratch", "voice16k.wav");
execSync(`ffmpeg -y -loglevel error -i "${src}" -ar 16000 -ac 1 "${wav}"`);
const durMs = Math.round(parseFloat(execSync(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${src}"`).toString()) * 1000);

const to = path.join(root, "whisper.cpp");
const out = await transcribe({
  model: "medium",
  whisperPath: to,
  whisperCppVersion: "1.5.5",
  inputPath: wav,
  tokenLevelTimestamps: true,
  language: "ar",
});
const {captions} = toCaptions({whisperCppOutput: out});
fs.writeFileSync(path.join(root, "public", "captions.json"), JSON.stringify(captions, null, 2));
console.log("Transcript:", captions.map((c) => c.text).join(""));

// ---- alignment ----
const norm = (s) =>
  s
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^ء-ي]/g, "");
// merge sub-word tokens: a token starting with a space begins a new word
const merged = [];
for (const c of captions) {
  if (/^\s*\[/.test(c.text)) continue;
  if (!merged.length || /^\s/.test(c.text)) merged.push({text: c.text.trim(), s: c.startMs, e: c.endMs});
  else Object.assign(merged.at(-1), {text: merged.at(-1).text + c.text, e: c.endMs});
}
const words = merged.map((x) => ({w: norm(x.text), s: x.s, e: x.e})).filter((x) => x.w);
const timingPath = path.join(root, "src", "timing.json");
const timing = JSON.parse(fs.readFileSync(timingPath, "utf8"));

const sim = (a, b) => {
  // character bigram dice
  const g = (x) => new Set([...Array(Math.max(1, x.length - 1))].map((_, i) => x.slice(i, i + 2)));
  const A = g(a), B = g(b);
  let n = 0;
  A.forEach((x) => B.has(x) && n++);
  return (2 * n) / (A.size + B.size || 1);
};
let cursor = 0;
for (const seg of timing.segments) {
  const sw = seg.ar.split(/\s+/).map(norm).filter(Boolean);
  // best window start from cursor
  let best = {score: -1, i: cursor};
  for (let i = cursor; i < Math.min(words.length, cursor + 25); i++) {
    let sc = 0;
    for (let k = 0; k < sw.length && i + k < words.length; k++) sc += sim(sw[k], words[i + k].w);
    sc /= sw.length;
    if (sc > best.score) best = {score: sc, i};
  }
  const first = words[best.i];
  const lastIdx = Math.min(words.length - 1, best.i + sw.length - 1);
  seg.startMs = first.s;
  seg.endMs = words[lastIdx].e;
  if (seg.id === 8) {
    const k = sw.findIndex((x) => x === "خط");
    if (k >= 0 && words[best.i + k]) seg.accentMs = words[best.i + k].s;
  }
  console.log(`#${seg.id} score=${best.score.toFixed(2)} ${seg.startMs}-${seg.endMs}ms  →`, words.slice(best.i, lastIdx + 1).map((x) => x.w).join(" "));
  cursor = lastIdx + 1;
}
timing.voiceFile = `voice${ext}`;
timing.totalMs = Math.max(durMs, timing.segments.at(-1).endMs) + 900;
fs.writeFileSync(timingPath, JSON.stringify(timing, null, 2) + "\n");
console.log("timing.json updated; total", timing.totalMs, "ms");
