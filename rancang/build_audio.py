"""Timeline + soundtrack for a RANCANG video. Usage: python build_audio.py v09"""
import json, math, os, subprocess, sys, wave
import numpy as np

folder = sys.argv[1]
SR, FPS = 48000, 30
LEAD, GAP, TAIL = 0.35, 0.12, 2.2
naskah = json.load(open(os.path.join(folder, "naskah.json"), encoding="utf-8"))
rng = np.random.default_rng(3)


def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def trim(x, thr=0.012, keep=0.04):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0: return x
    a = max(0, idx[0] - int(keep * SR)); b = min(len(x), idx[-1] + int(keep * 2 * SR))
    return x[a:b]


NARASI = naskah.get("narasi", True)
clips = []
for i, b in enumerate(naskah["baris"]):
    if NARASI:
        clips.append(trim(load(os.path.join(folder, "vo", f"l{i+1:02d}.mp3"))))
    else:  # tanpa narasi: durasi baca teks ~2,5 kata/detik + jeda
        d = max(2.8, len(b["teks"].split()) / 2.5 + 0.45)
        clips.append(np.zeros(int(d * SR)))

lines, t = [], LEAD
for i, c in enumerate(clips):
    d = len(c) / SR
    b = naskah["baris"][i]
    end = t + d + GAP
    lines.append({"i": i + 1, "start": round(t, 3), "vo": round(d, 3), "end": round(end, 3), "jenis": b["jenis"], "teks": b["teks"]})
    t = end
total = math.ceil((t + TAIL) * FPS) / FPS
total = math.ceil(total)  # whole seconds
lines[-1]["end"] = total
N = int(total * SR)

vo = np.zeros(N)
for ln, c in zip(lines, clips):
    i = int(ln["start"] * SR); vo[i:i + len(c)] += c[:N - i]
vo *= 0.9 / max(1e-9, np.abs(vo).max())

hop = SR // FPS
nf = int(total * FPS)
env = np.array([np.sqrt(np.mean(vo[k * hop:(k + 1) * hop] ** 2)) for k in range(nf)])
env = np.clip(env / (np.percentile(env[env > 0.01], 90) + 1e-9), 0, 1) if np.any(env > 0.01) else env * 0


def place(buf, sig, st):
    i = int(round(st * SR)); n = min(len(sig), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += sig[:n]


def tone(f, dur, amp, decay=6.0, harm=(1, .35, .12)):
    tt = np.arange(int(dur * SR)) / SR
    e = np.exp(-tt * decay) * (1 - np.exp(-tt * 400))
    return amp * e * sum(h * np.sin(2 * np.pi * f * (j + 1) * tt) for j, h in enumerate(harm))


def noise(dur, decay, amp, hp=True):
    n = rng.standard_normal(int(dur * SR)); n = np.diff(n, prepend=0) if hp else n
    return amp * n * np.exp(-np.arange(len(n)) / SR * decay)


mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N)
bpm = 116; beat = 60 / bpm
mood_of = {"hook": "happy", "bangun": "happy", "solusi": "happy", "masalah": "tense", "kenapa": "tense", "penutup": "warm"}
prog = {"happy": [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]],
        "tense": [[57, 60, 64], [57, 60, 64], [53, 57, 60], [52, 56, 59]],
        "warm": [[65, 69, 72], [64, 67, 72], [62, 65, 69], [67, 71, 74]]}
KICK = None
tt = np.arange(int(0.25 * SR)) / SR
KICK = 0.5 * np.sin(2 * np.pi * np.cumsum(50 + 90 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 14)
nb = int(total / beat) + 1
for b in range(nb):
    tb = b * beat
    ln = next((l for l in lines if l["start"] - LEAD <= tb < l["end"]), lines[-1])
    mood = mood_of[ln["jenis"]]
    ch = prog[mood][(b // 4) % 4]; ib = b % 4
    if mood == "happy":
        if ib in (0, 2): place(music, KICK, tb); place(music, tone(mtof(ch[0] - 24), beat * 1.5, 0.2, 3, (1, .2)), tb)
        if ib in (1, 3): place(music, noise(0.15, 28, 0.18), tb)
        for h in range(2):
            place(music, tone(mtof((ch + [ch[0] + 12])[(ib * 2 + h) % 4] + 12), 0.35, 0.08, 9), tb + h * beat / 2)
            place(music, noise(0.04, 90, 0.05), tb + h * beat / 2 + beat / 4)
    elif mood == "tense":
        if ib == 0:
            for m in ch: place(music, tone(mtof(m - 12), beat * 4, 0.05, 0.7, (1, .3)), tb)
        place(music, tone(mtof(ch[0] - 24), beat * 0.9, 0.16, 5, (1, .2)), tb)
        place(music, noise(0.03, 140, 0.04), tb + beat / 2)
    else:
        if ib == 0:
            for m in ch: place(music, tone(mtof(m), beat * 4, 0.04, 0.5, (1, .15)), tb)
            place(music, tone(mtof(ch[0] - 24), beat * 4, 0.18, 0.8, (1, .1)), tb)
        place(music, tone(mtof(ch[(ib) % 3] + 12), 0.6, 0.06, 4), tb)
music *= (0.26 if NARASI else 0.42) / np.abs(music).max()
act = (np.abs(vo) > 0.02).astype(float)
cs = np.concatenate([[0], np.cumsum(act)]); w = int(0.25 * SR)
ar = np.arange(N); act = (cs[np.clip(ar + w // 2, 0, N)] - cs[np.clip(ar - w // 2, 0, N)]) / w
music *= (1 - 0.5 * np.clip(act * 3, 0, 1)) * np.clip((total - ar / SR) / 2.0, 0, 1)

sfx = np.zeros(N)


def whoosh(d=0.35):
    n = rng.standard_normal(int(d * SR)); x = np.arange(len(n)) / SR
    lp = np.convolve(n, np.ones(10) / 10, mode="same")
    return 0.45 * lp * np.sin(np.pi * x / d) ** 2


def pop():
    x = np.arange(int(0.12 * SR)) / SR
    return 0.22 * np.sin(2 * np.pi * np.cumsum(900 * np.exp(-x * 18) + 250) / SR) * np.exp(-x * 30)


def ding():
    return tone(1568, 0.9, 0.16, 4, (1, .3)) + np.pad(tone(2093, 0.9, 0.14, 4), (int(0.09 * SR), 0))[:int(0.9 * SR)]


def buzz():
    x = np.arange(int(0.35 * SR)) / SR
    return 0.13 * np.sign(np.sin(2 * np.pi * 110 * x)) * np.exp(-x * 6)


for ln in lines:
    place(sfx, whoosh(), ln["start"] - 0.2)
    place(sfx, pop(), ln["start"] + 0.45)
    if ln["jenis"] == "solusi": place(sfx, ding(), ln["start"] + 0.9)
    if ln["jenis"] == "masalah": place(sfx, buzz(), ln["start"] + 0.25)
place(sfx, ding(), lines[-2]["start"] + 0.2)

mix = vo + music + 0.9 * sfx
mix *= min(1, 0.97 / np.abs(mix).max())
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
with wave.open(os.path.join(folder, "mix.wav"), "wb") as wv:
    wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(SR)
    wv.writeframes(np.repeat(pcm[:, None], 2, 1).tobytes())
json.dump({"total": total, "fps": FPS, "lines": lines, "env": [round(float(e), 3) for e in env]},
          open(os.path.join(folder, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False)
print("total", total, "s;", [(l["i"], l["start"], l["vo"]) for l in lines])
