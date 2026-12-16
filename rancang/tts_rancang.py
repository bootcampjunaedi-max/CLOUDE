"""Narasi per baris dengan suara Bayu (preset Rancang). Pakai: XI_KEY=... python tts_rancang.py v09 [nomor_baris...]"""
import os, sys, json, urllib.request, urllib.error

K = os.environ["XI_KEY"]
V = "k5zOcoqhg7yq43AJTw1O"  # Bayu - Lively and Natural
folder = sys.argv[1]
naskah = json.load(open(os.path.join(folder, "naskah.json"), encoding="utf-8"))
model = os.environ.get("MODEL", "eleven_multilingual_v2")
os.makedirs(os.path.join(folder, "vo"), exist_ok=True)
only = [int(x) for x in sys.argv[2:]] or range(1, len(naskah["baris"]) + 1)
for n in only:
    b = naskah["baris"][n - 1]
    text = f"[{b['tag']}] {b['teks']}" if model == "eleven_v3" else b["teks"]
    payload = {"text": text, "model_id": model, "language_code": "id"}
    if model == "eleven_v3":
        payload["voice_settings"] = {"stability": 0.5}
    elif model == "eleven_multilingual_v2":  # pilihan user (versi D): paling mirip video contoh
        payload.pop("language_code", None)
        payload["voice_settings"] = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}
    else:
        payload["voice_settings"] = {"stability": 0.5, "similarity_boost": 0.75}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",
        data=json.dumps(payload).encode(),
        headers={"xi-api-key": K, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        data = urllib.request.urlopen(req, timeout=120).read()
    except urllib.error.HTTPError as e:
        print("ERR", n, e.code, e.read()[:300].decode(errors="ignore"), flush=True)
        continue
    open(os.path.join(folder, "vo", f"l{n:02d}.mp3"), "wb").write(data)
    print("ok", n, len(data), flush=True)
