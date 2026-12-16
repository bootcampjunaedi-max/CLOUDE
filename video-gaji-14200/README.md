# Kenapa Gaji Tinggal Rp 14.200? — video animasi 2D 60 detik

Video explainer vertikal 9:16 (1080×1920, 30 fps, H.264 + AAC, tepat 60 detik).

| File | Isi |
|---|---|
| `Gaji_Tinggal_14200_60detik.mp4` | Video final |
| `vo/s1.mp3` … `vo/s5.mp3` | Narasi per adegan (ElevenLabs, suara "Afri", eleven_multilingual_v2) |
| `tts_gen.py` | Membuat narasi; butuh env var `XI_KEY` (API key ElevenLabs, jangan di-commit) |
| `audio_mix.py` | Menyusun narasi + musik sintetis + efek suara → `mix.wav`, dan `env.npy` untuk gerak mulut |
| `anim.py` | Menggambar karakter & 5 adegan per frame (Pillow) |

## Render ulang

```bash
pip install pillow numpy
python audio_mix.py
python anim.py preview 1.5 16.5 30   # cek beberapa frame ke folder preview/
python anim.py render 7              # 1800 frame ke folder frames/
ffmpeg -y -framerate 30 -i frames/%05d.png -i mix.wav -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 30 -frames:v 1800 \
  -c:a aac -b:a 192k -ar 48000 -t 60 -movflags +faststart output.mp4
```

Font yang dipakai: Segoe UI Black / Bold (bawaan Windows).
