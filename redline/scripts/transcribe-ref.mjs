import fs from "fs";
import path from "path";
import {transcribe, toCaptions} from "@remotion/install-whisper-cpp";
const root = process.cwd();
const out = await transcribe({
  model: "medium",
  whisperPath: path.join(root, "whisper.cpp"),
  whisperCppVersion: "1.5.5",
  inputPath: path.join(root, process.argv[2] ?? "scratch/ref16k.wav"),
  tokenLevelTimestamps: true,
  language: "ar",
  printOutput: false,
});
const {captions} = toCaptions({whisperCppOutput: out});
fs.writeFileSync(path.join(root, "public", "captions.json"), JSON.stringify(captions, null, 2));
// segment-level too
fs.writeFileSync(path.join(root, "scratch", "segments.json"), JSON.stringify(out.transcription.map((s) => ({from: s.offsets.from, to: s.offsets.to, text: s.text})), null, 2));
console.log("done", captions.length);
