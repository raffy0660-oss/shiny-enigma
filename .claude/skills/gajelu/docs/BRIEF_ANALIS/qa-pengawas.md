# Brief analis · QA pengawas (1 Des 2026)

Alat baru: `scripts/ukur_video.py` (satu video → tabel hasil vs target, status OK/MELESET). Cara pakai, hanya setelah render dan encode selesai:
`nice -n 19 python3 -I /root/gajelu/scripts/ukur_video.py out/ep3_final_1080x1920.mp4 --json analisa_ref/ukur/ep3.json`
Audio rinci: `nice -n 19 python3 -I scripts/ukur_audio_ref.py <video> <out.json>`. Satu proses pada satu waktu.

## Target yang diperiksa (angka referensi)
| Ukuran | Target | Kacaurus | Inggris |
|---|---|---|---|
| Kecerahan 0–255 | 118–142 | 130 | 113 |
| Kontras p95−p5 | 104–134 | 119 | 164 |
| Saturasi | 80–105 | 80 | 119 |
| Suhu R−B | +18…+38 | +28,6 | −4,3 |
| Titik tergelap (luma) | 0,11–0,25 | 0,11–0,25 | |
| Highlight p98 | 0,66–0,86 | 0,66–0,82 | |
| Panjang shot rata-rata | 1,5–3,5 s | 3,2 (median 3,0) | 28 |
| Kamera bergerak (kasar) | 20–70 % | 43 % (diam 57 %) | 83 % |
| Loudness | −15…−13 LUFS | −14,0 | −14,1 |
| Puncak sejati | −3,5…−1,0 dBTP | −1,9 | −2,1 |
| LRA | 2,5–5 LU | 3,7 | 2,2 |
| VO di atas bed | sekitar 16–21 dB | 18,5 | 15,1 |
| Hening total di tengah video | 0 | 2/19 video | 0/14 |

Uji alat pada Kacaurus 431f05b1 (123,5 s): 128 / 107,4 / 86,3 / +41,6 / 0,188 / 0,678 / shot 3,74 s (median 3,0) / kamera 39,5 % / −14,2 LUFS / −1,5 dBTP / LRA 3,6. Semua OK kecuali suhu (+41,6, video ini lebih hangat dari rata-rata) dan shot rata-rata (3,74, di atas 3,5).

## ep3 sekarang (yang sudah bisa diukur)
- Audio mix (`out/ep3_mix.m4a`): −15,9 LUFS (MELESET, target −14), puncak −6,7 dBTP (MELESET), LRA 3,4 (OK), VO di atas bed 27,6 dB (MELESET: bed terlalu pelan), 8 lubang hening total di 34,2 · 38,8 · 52,2 · 67,2 · 70,8 · 71,7 · 75,4 · 79,8 s (MELESET).
- Dua woosh di mix (17,45 s, 65,7 s) melanggar preferensi Irav.
- Watermark kiri atas aktif (buku: tanpa watermark).
- Gambar: belum diukur (render 1885/≈2316 frame pada 14:20).

## Tiga perbaikan teratas (untuk QA)
1. Jalankan `ukur_video.py` pada ep3 final segera setelah encode, tempel tabelnya di laporan, dan tandai setiap MELESET ke staf pemiliknya (grade → sinematografer, LUFS/bed → sound designer, shot → editor).
2. Tambahkan pemeriksaan audio wajib: tidak ada lubang hening total di tengah video, tidak ada woosh, LUFS −14 ±1.
3. Dengarkan (atau minta Irav mendengar) daftar detik audio di atas dengan headphone; earshot belum bisa mendengar di mesin ini.

## Belum diketahui
- Dua sumber lama berbeda untuk kamera bergerak K: buku 22 % (semua frame), `ANALISA_KAMERA.md` 43 % (diam 57 %, 12 video). Tabel di atas memakai 43 %.
- Ambang kamera bergerak baru dikalibrasi pada satu video (431f05b1: 39,5 % vs camanalyze 42 %); untuk angka resmi tetap pakai `tools/camanalyze.py` saat CPU bebas.
- Selisih suhu R−B antara alat baru dan buku (+41,6 vs +28,6 rata-rata) belum dipastikan: perlu ukur 3–5 video K lagi.

## Kamera (tambahan 3 Des, `scripts/ukur_kamera.py`, target dari `resep-kamera-ep4.md`)
Jalankan: `nice -n 19 python3 -I scripts/ukur_kamera.py out/<video>.mp4 --out analisa_ref/kamera/kita` (frame asli, ±1 menit untuk 3 menit video). Ini menggantikan dua angka lama yang berbeda (22 % / 43 %): angka lama memakai 60 fps interpolasi dan fps 22,5 yang salah.
| Ukuran | Target K | ep4 P1 (3 Des) | ep3 final |
|---|---|---|---|
| Durasi shot median (p10/p90) | 2,63 s (1,17/4,50) | 4,12 (2,54/7,29) GAGAL | 1,88 (0,85/4,95) |
| Kalimat per shot | ±1,0 | 2,02 GAGAL | — |
| Waktu diam | ±21 % | 0 % GAGAL | 15 % |
| Waktu pan ≥ 4 % | ±15 % | 54 % GAGAL | 55 % GAGAL |
| Push: laju rata / total median | 2,7 %/s / 1,076 | 2,19 / 1,099 OK | 12,0 / 1,254 terlalu cepat |
| CU+ECU (label manual) | ±21 % | 0 % GAGAL | belum dilabel |
| Potong 0-0,6 s sebelum kalimat | ≥ 70 % | 90 % OK | — |
| Whip | 0 | 0 OK (tidak ada lonjakan > 100 %/s) | belum dicek |

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`)
Alat baru: `scripts/ukur_dalam_frame.py <mp4> <id>` lalu `ukur_dalam_analisa.py` → `analisa_ref/dalam/*/<id>.json`.
| Ukuran | Target K | P1 | P2 | P3 |
|---|---|---|---|---|
| Frame bergerak (`frac_frame_bergerak_D3`) | ≤ 0,15 (K 0,059) | 0,30 GAGAL | 0,55 GAGAL | 0,36 GAGAL |
| Potongan/menit | 17–23 | 30,4 GAGAL | 32,4 GAGAL | 18,0 OK |
| Shot < 0,5 s | 0 | 12 GAGAL | 22 GAGAL | 3 GAGAL |
| Jeda ≥0,7 s + potong di akhir, per menit | ≥ 1,5 (K 2,6) | 0 GAGAL | 0 GAGAL | 0 GAGAL |
| Headroom subjek | ≥ 0,08 (K 0,14) | 0,034 GAGAL | 0,031 GAGAL | 0,037 GAGAL |
| Oklusi kamera (dicek mata) | 0 | 173,2–175,8 s GAGAL | 70,6–72,0 s GAGAL | tidak ditemukan di sampel |
| Tinggi huruf caption | ±60 px | 53,8 | 53,8 | 53,8 |

## Update 5 Des 2026 (gerak v2, n=24, skrip sama untuk kita: `scripts/ukur_gerak2.py` + `ringkas_gerak2.py`)
| Ukuran (kamera diam = < 0,021 W/s) | K target | ep4 p1 hp | ep4 p3 hp |
|---|---|---|---|
| Kamera diam | ≥ 60 % (K 64 %) | 34 % | 41 % |
| Kamera p90 (W/s) / px per frame @720 | ≤ 0,08 / ≤ 2,4 | 0,27 / 8,3 | 0,24 / 7,2 |
| Karakter bergerak p50 saat kamera diam | ≤ 2 % (K 1,7 %) | 1,3 % | 16 % |
| Karakter diam total saat kamera diam | ≥ 40 % (K 43 %) | 49 % | 21 % |
| Close-up: karakter bergerak p90 | ≤ 15 % (K 11 %) | 55 % | 44 % |
| Latar bergerak p90 | ≤ 10 % (K 9 %) | 12 % | 40 % |
| Cut/menit | 18–22 (K 20) | 26,6 | 16,5 |
Cara: `nice -n 19 python3 -I scripts/ukur_gerak2.py run <video> --id ep5_x` lalu `python3 -I scripts/ringkas_gerak2.py` (id berawalan `ep` masuk bagian `kita`). Butuh `tools/models/u2netp.onnx` (lihat README di folder itu). ±1,5x durasi video pada 1 core.
