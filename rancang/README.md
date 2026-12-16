# RANCANG — video "Siap-siap gagal dulu" (diorama 3D)

Video vertikal 9:16 dengan gaya preset **Rancang v1**: diorama 3D low-poly (Three.js), potongan melintang, label pil, penghitung GAGAL, tetangga di balik tembok, narasi ElevenLabs suara **Bayu** (`k5zOcoqhg7yq43AJTw1O`) dengan model **eleven_multilingual_v2** (stability 0.5, similarity 0.75, style 0, speaker boost), dibaca mengalir seperti video contoh "Atap Spandek Nggak Berisik". Teks narasi memakai font **Poppins SemiBold**.

| Folder | Video |
|---|---|
| `v09/` | No. 9 — Atap tembus cahaya di dapur (70 detik) |

## Membuat ulang satu video

```bash
npm install                                   # three + puppeteer-core (pakai Chrome yang terpasang)
XI_KEY=<api key> python tts_rancang.py v09    # narasi per baris dari v09/naskah.json
python build_audio.py v09                     # timeline.json + mix.wav (musik & efek suara)
node render.mjs v09 preview 5 20 40           # cek beberapa frame
node render.mjs v09 frames                    # semua frame ke v09/frames/
ffmpeg -framerate 30 -i v09/frames/%05d.jpg -i v09/mix.wav -map 0:v -map 1:a \
  -c:v libx264 -crf 19 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest out.mp4
```

- `engine.js`: perlengkapan diorama (tanah berlapis, tokoh low-poly + pose, panah, hujan, label, judul, penghitung)
- `vXX/scene.js`: bangunan dan 1 bidikan per baris naskah
- API key ElevenLabs tidak disimpan di repo.
