"""
موسيقى إعلان أسمعك — تُولَّد بالكامل بالكود (بدون عينات خارجية، بدون حقوق).
120 BPM، D major. تصاعد تدريجي مع المشاهد + مؤثرات مطابقة لتوقيت الحركة.
تشغيل:  python3 audio/score.py  ->  public/audio/asmaak-score.wav
"""
import numpy as np, wave, os

SR = 48000
DUR = 30.0
N = int(SR * DUR)
BPM = 120
BEAT = 60 / BPM
FPS = 30
rng = np.random.default_rng(7)

L = np.zeros(N); R = np.zeros(N)

def t_of(n): return np.arange(n) / SR
def f2s(frame): return frame / FPS
def midi(m): return 440 * 2 ** ((m - 69) / 12)

def env(n, a=0.01, d=0.2, s=0.6, r=0.3):
    t = t_of(n); T = n / SR
    e = np.ones(n) * s
    e[t < a] = t[t < a] / a
    m = (t >= a) & (t < a + d)
    e[m] = 1 - (1 - s) * (t[m] - a) / d
    rel = t > T - r
    e[rel] *= np.clip((T - t[rel]) / r, 0, 1)
    return e

def lowpass(x, cutoff):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1 / np.sqrt(1 + (fr / cutoff) ** 4)
    return np.fft.irfft(X * H, len(x))

def highpass(x, cutoff):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    H = 1 - 1 / np.sqrt(1 + (fr / cutoff) ** 4)
    return np.fft.irfft(X * H, len(x))

def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N: return
    sig = sig[: N - i]
    gl = np.cos((pan + 1) * np.pi / 4); gr = np.sin((pan + 1) * np.pi / 4)
    L[i:i + len(sig)] += sig * gain * gl * 1.414
    R[i:i + len(sig)] += sig * gain * gr * 1.414

def ramp(t, a, b, v0, v1):
    return np.interp(t, [a, b], [v0, v1])

# ---------- الهارموني ----------
CHORDS = [  # كل كورد = 2 مازورة (4 ثوانٍ)
    [50, 57, 61, 64, 66],   # Dmaj9
    [47, 54, 57, 61, 62],   # Bm(add9)
    [43, 50, 54, 57, 62],   # Gmaj7
    [45, 52, 54, 57, 61],   # A6/9
]
def chord_at(sec): return CHORDS[int(sec // 4) % 4]

# Pad: موجات sawtooth ناعمة مفلترة ومنفتحة تدريجيًا
for c in range(8):
    start = c * 4.0
    if start >= DUR: break
    n = int(4.4 * SR); t = t_of(n)
    sig = np.zeros(n)
    for k, m in enumerate(chord_at(start)):
        for det in (-0.08, 0.08):
            f = midi(m + 12 if k == 0 else m) * 2 ** (det / 12)
            ph = rng.random()
            saw = 2 * ((f * t + ph) % 1) - 1
            sig += saw * 0.06
    cutoff = 600 + 2200 * min(1, start / 22)
    if start >= 22: cutoff = 3800
    sig = lowpass(sig, cutoff) * env(n, a=0.9, d=0.5, s=0.85, r=0.9)
    level = 0.5 if start < 8 else 0.62
    add(sig, start, level, pan=-0.15)
    add(np.roll(sig, 900), start, level, pan=0.15)

# Pluck arpeggio (8ths) — يبدأ خفيفًا ثم يكتمل
def pluck(f, dur=0.45):
    n = int(dur * SR); t = t_of(n)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return s * np.exp(-t * 9)

step = BEAT / 2
k = 0
sec = 0.0
while sec < 29.0:
    ch = chord_at(sec)
    notes = [ch[1] + 12, ch[3] + 12, ch[4] + 12, ch[2] + 24, ch[3] + 12, ch[4] + 12, ch[2] + 12, ch[4] + 24]
    m = notes[k % 8]
    if sec < 4:
        play = k % 4 == 0; g = 0.09
    elif sec < 9:
        play = k % 2 == 0; g = 0.11
    else:
        play = True; g = 0.12
    if 22.5 <= sec < 23.0: play = False
    if play:
        add(pluck(midi(m)), sec, g, pan=0.35 * np.sin(k * 0.9))
    k += 1; sec += step

# Sub bass — من الثانية 4
sec = 4.0
while sec < 28.5:
    if 22.5 <= sec < 23.0: sec += BEAT; continue
    root = chord_at(sec)[0] - 12
    n = int(BEAT * 0.95 * SR); t = t_of(n)
    s = np.sin(2 * np.pi * midi(root) * t) * env(n, 0.01, 0.1, 0.8, 0.12)
    add(s, sec, 0.32 if sec < 9 else 0.4)
    sec += BEAT

# Kick ناعم + hats — من الثانية 9
def kick():
    n = int(0.35 * SR); t = t_of(n)
    f = 46 + 90 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9)
def hat():
    n = int(0.06 * SR); t = t_of(n)
    return highpass(rng.standard_normal(n), 7000) * np.exp(-t * 70)
sec = 9.0
while sec < 28.0:
    if not (22.0 <= sec < 23.0):
        add(kick(), sec, 0.42 if sec < 17 else 0.5)
        add(hat(), sec + BEAT / 2, 0.05 if sec < 17 else 0.07, pan=0.3)
        if sec >= 17: add(hat(), sec + BEAT * 0.75, 0.03, pan=-0.3)
    sec += BEAT

# ---------- مؤثرات ----------
def whoosh(dur=0.6, f0=300, f1=3000, up=True):
    n = int(dur * SR); t = t_of(n)
    noise = rng.standard_normal(n)
    out = np.zeros(n); seg = 2048
    for i in range(0, n, seg):
        c = np.interp(i / n, [0, 1], [f0, f1] if up else [f1, f0])
        out[i:i + seg] = lowpass(noise[i:i + seg], c)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    return out * e * 0.6

def blip(f, dur=0.25, decay=18):
    n = int(dur * SR); t = t_of(n)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * decay) * np.minimum(1, t * 400)

def tap():
    n = int(0.05 * SR); t = t_of(n)
    return (np.sin(2 * np.pi * 1800 * t) * 0.6 + highpass(rng.standard_normal(n), 3000) * 0.4) * np.exp(-t * 120)

def chime(base):
    out = np.zeros(int(1.6 * SR))
    for j, m in enumerate([base, base + 4, base + 7, base + 12]):
        s = blip(midi(m), 1.6 - j * 0.08, 3.5) * 0.5
        o = int(j * 0.07 * SR); out[o:o + len(s)] += s[: len(out) - o]
    return out

def impact():
    n = int(2.5 * SR); t = t_of(n)
    boom = np.sin(2 * np.pi * (38 + 40 * np.exp(-t * 6)) * t) * np.exp(-t * 2.2)
    air = lowpass(rng.standard_normal(n), 1200) * np.exp(-t * 4) * 0.25
    return boom + air

S1, S2, S3, S4, S5 = 0, 120, 270, 510, 690
add(whoosh(0.7, 200, 2400), f2s(S1 + 66), 0.35)               # انضغاط النص إلى خط
add(blip(midi(81)), f2s(S1 + 94), 0.22, pan=0.5)               # نقطة المستفيد
add(blip(midi(76)), f2s(S1 + 102), 0.22, pan=-0.5)             # نقطة المترجم
add(whoosh(0.9, 150, 1800), f2s(S2 + 30), 0.3)                 # صعود الاسم
add(chime(74) * 0.5, f2s(S2 + 60), 0.35)
add(whoosh(0.8, 250, 3200), f2s(S3 - 4), 0.38)                 # الخط ينفتح شاشة
for tt in [40, 60, 86, 96, 106, 118]:                          # لمسات الواجهة
    add(tap(), f2s(S3 + tt), 0.35, pan=0.1)
for nav in [70, 130, 190]:
    add(whoosh(0.35, 800, 4000), f2s(S3 + nav), 0.16, pan=-0.3)
add(chime(79), f2s(S3 + 164), 0.42)                            # قبول المترجم
add(whoosh(0.6, 3000, 300, up=False), f2s(S3 + 220), 0.3)      # الشاشة تنغلق خطًا
add(tap(), f2s(S4 + 84), 0.4)                                  # المفتاح ← عن بُعد
add(whoosh(0.5, 600, 3000), f2s(S4 + 88), 0.2)
# رايزر قبل الختام
n = int(2.0 * SR); t = t_of(n)
riser = highpass(rng.standard_normal(n), 2000) * (t / 2.0) ** 2.5 * 0.35
add(riser, 21.0, 1.0)
add(whoosh(1.2, 200, 5000), f2s(S5), 0.35)                     # تجمّع المسارات
add(impact(), f2s(S5 + 40), 0.55)                              # ظهور الشعار
add(chime(74), f2s(S5 + 42), 0.45)
add(blip(midi(86), 0.4, 10), f2s(S5 + 132), 0.2)               # متاحة الآن

# ---------- ماستر ----------
tt = t_of(N)
fade = np.clip((DUR - tt) / 2.2, 0, 1) * np.clip(tt / 0.05, 0, 1)
for ch in (L, R):
    ch *= fade
# ريفيرب بسيط بالالتفاف
ir_n = int(2.2 * SR); irt = t_of(ir_n)
irL = rng.standard_normal(ir_n) * np.exp(-irt * 2.6); irR = rng.standard_normal(ir_n) * np.exp(-irt * 2.6)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
def conv(x, h):
    m = len(x) + len(h)
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[: len(x)]
Lw = L + 0.22 * conv(L, irL); Rw = R + 0.22 * conv(R, irR)
mix = np.stack([Lw, Rw], 1)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix *= 0.72 / np.abs(mix).max()  # ≈ -14 LUFS (معيار المنصات)

os.makedirs("public/audio", exist_ok=True)
with wave.open("public/audio/asmaak-score.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("ok", mix.shape)
