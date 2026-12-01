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
