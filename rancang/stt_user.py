"""Transkripsi rekaman user (ElevenLabs scribe, waktu per kata).
Pakai: XI_KEY=... python stt_user.py rekaman.mp3 keluaran.json"""
import os, sys, json, uuid, urllib.request
K = os.environ["XI_KEY"]
src, out = sys.argv[1], sys.argv[2]
b = uuid.uuid4().hex
data = open(src, "rb").read()
body = b""
for k, v in [("model_id", "scribe_v1"), ("timestamps_granularity", "word"), ("language_code", "ind")]:
    body += f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode()
body += f"--{b}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.mp3\"\r\nContent-Type: audio/mpeg\r\n\r\n".encode() + data + f"\r\n--{b}--\r\n".encode()
req = urllib.request.Request("https://api.elevenlabs.io/v1/speech-to-text", data=body,
                             headers={"xi-api-key": K, "Content-Type": f"multipart/form-data; boundary={b}"})
d = json.loads(urllib.request.urlopen(req, timeout=300).read())
json.dump(d, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print(out, d["text"][:110])
