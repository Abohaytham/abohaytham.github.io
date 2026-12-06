// Aligns src/script.json lines to whisper word timestamps (public/captions.json) → src/timing.json
import fs from "fs";
const caps = JSON.parse(fs.readFileSync("public/captions.json", "utf8"));
const lines = JSON.parse(fs.readFileSync("src/script.json", "utf8"));
const norm = (s) => s.replace(/[ً-ٰٟـ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^ء-ي]/g, "");
const merged = [];
for (const c of caps) {
  if (/^\s*\[/.test(c.text)) continue;
  if (!merged.length || /^\s/.test(c.text)) merged.push({t: c.text.trim(), s: c.startMs, e: c.endMs});
  else Object.assign(merged.at(-1), {t: merged.at(-1).t + c.text, e: c.endMs});
}
const SPEECH_END = Number(process.argv[2] ?? 96500);
const words = merged.map((x) => ({w: norm(x.t), s: x.s, e: x.e})).filter((x) => x.w && x.s < SPEECH_END);
const big = (x) => new Set([...Array(Math.max(1, x.length - 1))].map((_, i) => x.slice(i, i + 2)));
const sim = (a, b) => { const A = big(a), B = big(b); let n = 0; A.forEach((x) => B.has(x) && n++); return (2 * n) / (A.size + B.size || 1); };
// DP over word-level alignment: line text chars vs words — simple greedy with lookahead
let cur = 0;
const out = [];
for (const [scene, ar, en] of lines) {
  const sw = ar.split(/\s+/).map(norm).filter(Boolean);
  let best = {sc: -1, i: cur, n: sw.length};
  for (let i = cur; i < Math.min(words.length, cur + 14); i++) {
    for (let n = Math.max(1, sw.length - 2); n <= sw.length + 2 && i + n <= words.length; n++) {
      const a = sw.join(""), b = words.slice(i, i + n).map((x) => x.w).join("");
      const sc = sim(a, b) - (i - cur) * 0.01;
      if (sc > best.sc) best = {sc, i, n};
    }
  }
  const s = words[best.i], e = words[best.i + best.n - 1];
  out.push({scene, ar, en, startMs: s.s, endMs: e.e, heard: words.slice(best.i, best.i + best.n).map((x) => x.w).join(" "), score: +best.sc.toFixed(2)});
  cur = best.i + best.n;
}
for (const o of out) console.log(`${o.scene} ${(o.startMs/1000).toFixed(2)}-${(o.endMs/1000).toFixed(2)} [${o.score}] ${o.ar}  ⇐  ${o.heard}`);
fs.writeFileSync("scratch/aligned.json", JSON.stringify(out, null, 2));
