# Refine word onsets on the cut voice: whisper tends to stretch a word's start back over a preceding pause.
# usage: refine-onsets.py voice.wav words_in.json words_out.json
import json, subprocess, sys
import numpy as np
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.float32)
hop = 160  # 10 ms
n = len(a) // hop
rms = np.sqrt(np.mean(a[: n * hop].reshape(n, hop) ** 2, axis=1))
thr = 0.12 * np.percentile(rms, 90)
words = json.load(open(sys.argv[2]))
out = []
for w in words:
    s, e = w["s"], w["e"]
    i0, i1 = int(s * 100), int(max(s + 0.02, s + 0.65 * (e - s)) * 100)
    onset, run, best = s, 0, None
    for i in range(max(0, i0 - 2), min(n, i1)):
        if rms[i] < thr:
            run += 1
        else:
            if run >= 12:
                best = i
            run = 0
    if best is not None:
        onset = best / 100
    out.append({**w, "on": round(onset, 2)})
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False, indent=0)
for i, w in enumerate(out):
    flag = " <<" if w["on"] - w["s"] > 0.1 else ""
    print(f"{i}:{w['t']} s={w['s']:.2f} on={w['on']:.2f} e={w['e']:.2f}{flag}")
