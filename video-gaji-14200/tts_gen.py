import os, json, urllib.request, urllib.error, sys
K = os.environ['XI_KEY']
V = '6jwMWfN6lKRW2Q3BIOsz'  # Afri - Young Social Media Creator (id)
segs = [
    "Pernah nggak sih, tanggal masih jauh dari gajian, tapi saldo kamu tiba-tiba sisa belasan ribu... padahal ngerasa nggak pernah beli barang mewah?",
    "Masalahnya jarang ada di satu belanjaan besar. Yang bikin bokek pelan-pelan justru pengeluaran mikro: kopi harian, ongkir dadakan, jajan iseng, sampai checkout tengah malam cuma karena mumpung diskon.",
    "Lima belas ribu sehari kelihatannya sepele. Tapi dikali tiga puluh hari, itu sudah empat ratus lima puluh ribu... belum dihitung biaya admin dan langganan yang lupa kamu matikan.",
    "Kuncinya bukan berhenti menikmati hidup, tapi pasang batas jelas sejak awal. Pisahkan pos kebutuhan, kasih kuota jajan mingguan, dan cek arus kas lima menit tiap akhir pekan.",
    "Uang kecil yang terpantau jauh lebih aman daripada uang besar yang bocor tanpa arah. Coba cek pengeluaran kecilmu hari ini... dan tulis di komentar, pos mana yang paling sering bikin bocor?",
]
os.makedirs('vo', exist_ok=True)
only = [int(x) - 1 for x in sys.argv[1:]] or range(5)
spd = float(os.environ.get('SPD', '1.0'))
for i in only:
    body = json.dumps({"text": segs[i], "model_id": "eleven_multilingual_v2",
                       "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35,
                                          "use_speaker_boost": True, "speed": spd}}).encode()
    r = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_192",
        data=body, headers={"xi-api-key": K, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    try:
        d = urllib.request.urlopen(r, timeout=90).read()
    except urllib.error.HTTPError as e:
        print("ERR", i + 1, e.code, e.read()[:300]); continue
    open(f"vo/s{i+1}.mp3", "wb").write(d)
    print("ok", i + 1, len(d), flush=True)
