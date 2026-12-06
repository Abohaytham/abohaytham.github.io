"""Cut the reference voice-over down to the kept segments (word boundaries from faster-whisper).
Each boundary is snapped to the quietest 20 ms window inside its own search window, segments are joined with
crossfades, and every faster-whisper word inside a kept range is re-timed onto the new timeline.
Outputs: public/voice_cut.wav, scratch/cutmap.json, scratch/words_new.json"""
import json, subprocess, sys
import numpy as np

SR = 48000
# (start_window, end_window, crossfade_into_this_segment_s, label)
KEEP = [
    ((0.0, 0.0), (10.40, 10.80), 0.0, "يوم عجز … هذا الحوثي"),
    ((17.12, 17.28), (20.48, 20.64), 0.03, "قال تدري خلني أرمي مكة قبلة المسلمين"),
    ((21.16, 21.32), (25.14, 25.30), 0.03, "يقول الحوثي يقول إنه مسلم … وانت ترمي الكعبة"),
    ((26.38, 26.52), (35.30, 35.44), 0.03, "ترمي المطارات … من أشكال الشجاعة"),
    ((35.70, 35.84), (42.06, 42.24), 0.03, "هذي صورة تأكد لنا … ولا يملك أي مبادئ"),
    ((50.94, 51.20), (64.30, 64.70), 0.03, "شهداء الأمس … من الأبيض للأحمر"),
    ((66.60, 67.06), (73.24, 73.40), 0.10, "يالحوثي الوافر … غير المناقيد"),
    ((83.62, 83.80), (94.90, 95.30), 0.12, "حنا مقابيس الوغى … يعود الظفر رعديد"),
]
FADE_OUT = 0.6

raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
mono = a.mean(axis=1)
win = int(0.02 * SR)
env = np.sqrt(np.convolve(mono ** 2, np.ones(win) / win, mode="same"))

def snap(lo, hi):
    if hi <= lo:
        return lo
    i0, i1 = int(lo * SR), int(hi * SR)
    return (i0 + int(np.argmin(env[i0:i1]))) / SR

out = np.zeros((0, 2), dtype=np.float32)
cutmap = []
for (sw, ew, xf_s, label) in KEEP:
    s2, e2 = snap(*sw), snap(*ew)
    seg = a[int(s2 * SR):int(e2 * SR)].copy()
    xf = int(xf_s * SR)
    if len(out) and xf:
        ramp = np.linspace(0, 1, xf, dtype=np.float32)[:, None]
        out[-xf:] = out[-xf:] * (1 - ramp) + seg[:xf] * ramp
        dst0 = (len(out) - xf) / SR
        out = np.concatenate([out, seg[xf:]])
    else:
        dst0 = len(out) / SR
        out = np.concatenate([out, seg])
    cutmap.append({"src0": round(s2, 3), "src1": round(e2, 3), "dst0": round(dst0, 3), "label": label})
    print(f"{s2:6.2f}-{e2:6.2f} → {dst0:6.2f}  {label}")
n = int(FADE_OUT * SR)
out[-n:] *= np.linspace(1, 0, n, dtype=np.float32)[:, None]
out = np.concatenate([out, np.zeros((int(0.4 * SR), 2), dtype=np.float32)])
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "public/voice_cut.wav"],
               input=out.tobytes(), check=True)
json.dump(cutmap, open("scratch/cutmap.json", "w"), ensure_ascii=False, indent=1)

words = json.load(open("scratch/fw_words.json"))
new = []
for w in words:
    mid = (w["s"] + w["e"]) / 2
    for c in cutmap:
        if c["src0"] <= mid <= c["src1"]:
            off = c["dst0"] - c["src0"]
            new.append({"t": w["t"], "s": round(max(w["s"], c["src0"]) + off, 3), "e": round(min(w["e"], c["src1"]) + off, 3)})
json.dump(new, open("scratch/words_new.json", "w"), ensure_ascii=False, indent=0)
print("total", round(len(out) / SR, 2), "s;", len(new), "words")
for i, w in enumerate(new):
    print(f"{i}:{w['s']:.2f} {w['t']}", end=" | ")
print()
