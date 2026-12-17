"""Pasang rekaman narasi user ke video: potong per baris naskah + outro, waktu per kata dari STT.
Pakai: python align_user.py v11 rekaman.mp3 stt.json"""
import sys, json, re, os, shutil, subprocess, difflib
v, mp3, sttf = sys.argv[1:4]
OUTRO = "Habis ini, mau kita rancang apa? Tulis idemu di komentar."
nk = json.load(open(f"{v}/naskah.json", encoding="utf-8"))
b16 = nk["baris"][-1]
b16["teks"] = re.sub(r"\s*Habis ini, mau kita rancang apa\?\s*$", "", b16["teks"])
lines = [b["teks"] for b in nk["baris"]] + [OUTRO]
SYN = {"pengin": "pengen", "nggak": "enggak", "seribu": "1000", "sepuluh": "10"}
def norm(w):
    w = re.sub(r"[^\w]", "", w.lower())
    return SYN.get(w, w)
N = [(li, w) for li, t in enumerate(lines) for w in t.split()]
stt = json.load(open(sttf, encoding="utf-8"))
S = [w for w in stt["words"] if w["type"] == "word" and re.search(r"\w", w["text"])]
EV = [w for w in stt["words"] if w["type"] == "audio_event"]
sm = difflib.SequenceMatcher(None, [norm(w) for _, w in N], [norm(w["text"]) for w in S], autojunk=False)
T = [None] * len(N)
for tag, a0, a1, b0, b1 in sm.get_opcodes():
    if tag == "equal":
        for k in range(a1 - a0): T[a0 + k] = (S[b0 + k]["start"], S[b0 + k]["end"])
    elif b1 > b0:  # replace: sebar rentang waktu STT ke kata naskah
        s, e = S[b0]["start"], S[b1 - 1]["end"]; n = a1 - a0
        for k in range(n): T[a0 + k] = (s + (e - s) * k / n, s + (e - s) * (k + 1) / n)
miss = [i for i, t in enumerate(T) if t is None]
for i in miss:  # kata tak terucap: tempel ke tetangga
    p = next((T[j] for j in range(i - 1, -1, -1) if T[j]), (0, 0)); T[i] = (p[1], p[1] + 0.05)
print(v, "kata naskah", len(N), "kata STT", len(S), "ratio %.3f" % sm.ratio(), "tak cocok", len(miss))
for tag, a0, a1, b0, b1 in sm.get_opcodes():
    if tag != "equal": print("  ", tag, [w for _, w in N[a0:a1]], [w["text"] for w in S[b0:b1]])
first = {}; last = {}
for i, (li, w) in enumerate(N):
    first.setdefault(li, i); last[li] = i
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]).decode())
cuts = [max(0, T[first[0]][0] - 0.15)]
for li in range(len(lines) - 1):
    e, s = T[last[li]][1], T[first[li + 1]][0]
    for ev in EV:  # tawa/efek di jeda ikut baris sebelumnya
        if e - 0.1 <= ev["start"] < s: e = max(e, ev["end"])
    cuts.append(max(e + 0.05, min(s - 0.12, (e + s) / 2)) if s - e > 0.3 else (e + s) / 2)
cuts.append(dur)
os.makedirs(f"{v}/vo", exist_ok=True)
shutil.copy(mp3, f"{v}/narasi_user.mp3")
for li, t in enumerate(lines):
    base = f"{v}/vo/outro" if li == len(lines) - 1 else f"{v}/vo/l{li+1:02d}"
    a, b = cuts[li], cuts[li + 1]
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{a:.3f}", "-to", f"{b:.3f}", "-i", mp3, "-c:a", "libmp3lame", "-b:a", "192k", base + ".mp3"], check=True)
    ws = [[w, round(T[i][0] - a, 3), round(T[i][1] - a, 3)] for i, (l2, w) in enumerate(N) if l2 == li]
    json.dump({"text": t, "words": ws}, open(base + ".json", "w", encoding="utf-8"), ensure_ascii=False)
    print(f"  {os.path.basename(base)} {a:6.2f}-{b:6.2f}  {t[:50]}")
nk["narasi"] = True; nk["suara"] = "rekaman_user"
json.dump(nk, open(f"{v}/naskah.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
