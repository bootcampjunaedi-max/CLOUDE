"""Build the 60 s soundtrack: voiceover timeline + synth music + SFX, and a per-frame mouth envelope."""
import subprocess, wave
import numpy as np

SR = 48000
DUR = 60
N = SR * DUR
FPS = 30
VO_START = [0.4, 9.0, 21.8, 33.3, 45.1]
rng = np.random.default_rng(7)


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def place(buf, sig, start):
    i = int(round(start * SR))
    n = min(len(sig), N - i)
    if n > 0:
        buf[i:i + n] += sig[:n]


# ---------------- voiceover ----------------
vo = np.zeros(N)
for k, st in enumerate(VO_START):
    place(vo, load(f"vo/s{k+1}.mp3"), st)
vo *= 0.89 / max(1e-9, np.abs(vo).max())

# per-frame envelope for lip sync
hop = SR // FPS
env = np.array([np.sqrt(np.mean(vo[i * hop:(i + 1) * hop] ** 2)) for i in range(DUR * FPS)])
ref = np.percentile(env[env > 0.01], 90) if np.any(env > 0.01) else 1
env = np.clip(env / ref, 0, 1)
env = np.convolve(env, [0.25, 0.5, 0.25], mode="same")
np.save("env.npy", env)

# ---------------- music ----------------
t = np.arange(N) / SR
bpm = 112
beat = 60 / bpm
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
music = np.zeros(N)


def tone(f, dur, amp, decay=6.0, harm=(1, .35, .12)):
    tt = np.arange(int(dur * SR)) / SR
    e = np.exp(-tt * decay) * (1 - np.exp(-tt * 400))
    s = sum(h * np.sin(2 * np.pi * f * (j + 1) * tt) for j, h in enumerate(harm))
    return amp * e * s


def kick():
    tt = np.arange(int(0.25 * SR)) / SR
    f = 50 + 90 * np.exp(-tt * 30)
    return 0.55 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 14)


def noise_hit(dur, decay, hp=True, amp=0.1):
    n = rng.standard_normal(int(dur * SR))
    if hp:
        n = np.diff(n, prepend=0)
    tt = np.arange(len(n)) / SR
    return amp * n * np.exp(-tt * decay)


prog_major = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]  # C G Am F
prog_tense = [[57, 60, 64], [53, 57, 60]]                                # Am F
KICK, CLAP, HAT = kick(), noise_hit(0.18, 25, amp=0.22), noise_hit(0.05, 90, amp=0.07)

nbeats = int(DUR / beat) + 1
for b in range(nbeats):
    tb = b * beat
    bar = b // 4
    inbar = b % 4
    tense = 3.1 <= tb < 8.9
    if tense:
        ch = prog_tense[(bar // 1) % 2]
        if inbar == 0:  # soft pad
            for m in ch:
                place(music, tone(mtof(m), beat * 4, 0.05, decay=0.6, harm=(1, .2)), tb)
            place(music, tone(mtof(ch[0] - 24), beat * 4, 0.16, decay=0.9, harm=(1, .1)), tb)
        place(music, noise_hit(0.03, 150, amp=0.035), tb)  # clock tick
        continue
    ch = prog_major[bar % 4]
    # bass
    if inbar in (0, 2):
        place(music, tone(mtof(ch[0] - 24), beat * 1.6, 0.22, decay=3, harm=(1, .25)), tb)
        place(music, KICK, tb)
    if inbar in (1, 3):
        place(music, CLAP, tb)
    # marimba arpeggio on 8ths
    for h in range(2):
        idx = (inbar * 2 + h) % 4
        note = (ch + [ch[0] + 12])[idx] + 12
        place(music, tone(mtof(note), 0.4, 0.09, decay=9), tb + h * beat / 2)
        place(music, HAT, tb + h * beat / 2 + beat / 4)
    # pad on bar start
    if inbar == 0:
        for m in ch:
            place(music, tone(mtof(m), beat * 4, 0.025, decay=0.5, harm=(1, .15)), tb)

music *= 0.28 / max(1e-9, np.abs(music).max())

# ducking under VO
act = (np.abs(vo) > 0.02).astype(float)
win = int(0.25 * SR)
cs = np.concatenate([[0], np.cumsum(act)])
lo = np.clip(np.arange(N) - win // 2, 0, N); hi = np.clip(np.arange(N) + win // 2, 0, N)
act = (cs[hi] - cs[lo]) / win
duck = 1 - 0.55 * np.clip(act * 3, 0, 1)
music *= duck
# fade out last 2.5 s, fade in first 0.1 s
fo = np.clip((DUR - t) / 2.5, 0, 1)
music *= fo * np.clip(t / 0.1, 0, 1)

# ---------------- SFX ----------------
sfx = np.zeros(N)


def whoosh(d=0.6):
    n = rng.standard_normal(int(d * SR))
    tt = np.arange(len(n)) / SR
    # crude band sweep: mix of lowpassed (moving avg) and raw noise
    lp = np.convolve(n, np.ones(12) / 12, mode="same")
    mix = lp * (1 - tt / d) + np.diff(n, prepend=0) * 0.15 * (tt / d)
    e = np.sin(np.pi * tt / d) ** 2
    return 0.5 * mix * e


def coin():
    return tone(1975, 0.4, 0.10, decay=10, harm=(1, .0, .3)) + np.pad(tone(2637, 0.4, 0.10, decay=9), (int(0.06 * SR), 0))[:int(0.4 * SR)]


def pop():
    tt = np.arange(int(0.12 * SR)) / SR
    f = 900 * np.exp(-tt * 18) + 250
    return 0.22 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30)


def ping():
    return tone(1318, 0.6, 0.16, decay=5, harm=(1, .3)) + np.pad(tone(1760, 0.6, 0.14, decay=5), (int(0.12 * SR), 0))[:int(0.6 * SR)]


for tw in (8.9, 21.6, 33.1, 44.9):
    place(sfx, whoosh(), tw - 0.35)
place(sfx, ping(), 3.15)
for tp in (0.15, 6.3, 9.1, 14.7, 16.05, 17.25, 18.45, 19.6, 21.8, 26.26, 29.0, 31.2, 32.0,
           35.9, 38.4, 39.0, 39.8, 40.6, 41.7, 45.3, 48.6, 51.0, 53.46):
    place(sfx, pop(), tp)
for tc in (16.3, 17.5, 18.7, 19.85, 30.45, 38.6, 39.2, 40.0, 46.0, 47.0, 48.0):
    place(sfx, coin(), tc)

mix = vo + music + sfx * 0.9
peak = np.abs(mix).max()
if peak > 0.97:
    mix *= 0.97 / peak
pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
stereo = np.repeat(pcm[:, None], 2, axis=1)
with wave.open("mix.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(stereo.tobytes())
print("mix ok, peak", peak, "env frames", len(env))
