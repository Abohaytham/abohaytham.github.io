# Word-level timestamps with faster-whisper. usage: fw-words.py in.wav out.json [model]
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, dtype=np.float32)
model = WhisperModel(sys.argv[3] if len(sys.argv) > 3 else "large-v3", device="cpu", compute_type="int8")
segs, info = model.transcribe(audio, language="ar", word_timestamps=True, vad_filter=False, beam_size=5,
                              condition_on_previous_text=False)
words = []
for s in segs:
    for w in s.words:
        words.append({"t": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3), "p": round(w.probability, 2)})
    print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}", flush=True)
json.dump(words, open(sys.argv[2], "w"), ensure_ascii=False, indent=0)
