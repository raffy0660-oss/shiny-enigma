# Brief analis · Sinematografer (3 Des 2026, menggantikan versi 1 Des)

Sumber baru: `analisa_ref/kamera/` (semua frame asli 34 video; fps rata-rata nyata ±30, tidak ada video 60 fps), resep lengkap `resep-kamera-ep4.md`, kode `web/gjcam.js`. K = 16 video Kacaurus unik (4 kompilasi/duplikat dikeluarkan), E = 14 video Inggris. Angka kamera lama (diam 57 %, push 4,6 %/s) diganti: lama dari 60 fps interpolasi dan fps 22,5 yang salah. Cahaya: lihat `resep-cahaya-ep4.md`.

## (a) Aturan terukur (K)
1. **1 kalimat = 1 shot.** 21,9 shot/menit, durasi median 2,63 s (p10 1,17, p90 4,50), 0,98 kalimat/shot. Potong 0,094 s (3 frame) sebelum kata pertama kalimat; 74,5 % potongan jatuh 0-0,6 s sebelum awal kalimat (acak 23,6 %).
2. **Ukuran shot (bobot waktu):** CU+ECU 21 %, medium 29 %, wide 25 %, OTS 6 %, insert benda 19 % (label manual 259 shot).
3. **Push pelan di hampir tiap shot bicara:** +7,2 % dalam 2,5 s, rata 3,1 %/s, puncak 5,4 %/s, `sineInOut` (316/496 fit). Contoh 219418f5 25,5 s, a3bf889d 82,5 s, 431f05b1 10,2 s.
4. **Diam 20,8 % waktu**; pan 15 % dan tilt 11 % waktu, singkat (8 % layar dalam 1 s).
5. **Aksen jolt** 2,4/menit (15/16 video): zoom 6 % / geser 2,5 % dalam 0,15-0,35 s dengan pantulan kecil. Contoh c3ca6f3f 90,8 s ("GENGSI").
6. **Punchline:** snap-zoom +25,6 % dalam 0,44 s (b6fa4e3d 62,1 s) atau pull-out reveal −41 % dalam 1,15 s (43e088d8 66,9 s); masing-masing hanya 6/16 video, jadi jarang (≤ 0,3/menit).
7. **Hook:** 12/16 dibuka dengan push sejak frame 0, 2,7 s, total 1,13.
8. **Tanpa goyang:** sway rms 0,05-0,11 % (< 1 px). Whip 0,18/menit di K: tidak dipakai (Irav).

## (b) ep4 Part 1 sekarang vs K (ukur `out/ep4_p1_final.mp4`)
Shot 4,12 s vs 2,63; 12,7 vs 21,9 shot/menit; 2,02 vs 0,98 kalimat/shot; CU 0 % vs 21 %; insert 5 % vs 19 %; wide 50 % vs 25 %; diam 0 % vs 21 %; pan 54 % vs 15 % waktu. Push 2,19 %/s, total 1,099 (sudah sesuai K). Potong ke awal kalimat 90 % (baik). Kesimpulan: lajunya sudah benar, tetapi ukuran shot dan ritme masih seperti video dokumentasi.

## (c) Tiga perbaikan teratas
1. Pecah tiap shot jadi 1 kalimat. Pembicara mendapat CU/medium (target CU 20 %, medium 30 %), potong 3 frame sebelum kata pertama. Pakai `RESEP.bicara` (Irav: diam ±0,8 s lalu push sampai 1,15).
2. Ganti pan terus-menerus dengan diam/drift + push. Pan hanya untuk mengikuti aksi (≤ 1,1/menit, 8 % layar, `sineInOut`).
3. Tambah aksen: jolt pada kata tegas (±2/menit), insert benda saat disebut (±19 % waktu), dan satu snap atau pull-out per punchline.

## (d) Belum diketahui
Rack focus dan orbit belum terbukti dari 2D. Pemetaan pembicara → CU baru tafsiran dari strip. `gjcam_uji.html` belum dirender di browser (diuji tertutup dengan proyeksi three.js + cv2).

## Update 5 Des 2026 (v2, `resep-gerak-karakter.md`, `resep-bayangan.md`)
- **KOREKSI v2 (n=24, skrip & ambang per detik sama untuk kita):** kamera K diam **64 %** [41..80], p90 **0,077 W/s** (55 px/s @720, 1,8 px/frame); ep4 p1 34 % / 0,27 W/s (8,3 px/frame), p3 41 % / 0,24 W/s (7,2 px/frame). Target: ≥ 60 % diam, p90 ≤ 0,08 W/s. Kamera = penyebab #1 (langkah 3,6x lebih besar; 24→30 fps hanya 1,25x). **Tetap 24 fps**, perbaiki kamera dulu.
- Bayangan: tint umum kita sudah G > R (0,85/0,94/1,0); masalah tinggal ungu di bawah kaki (G 0,52) dan kontak terlalu lebar (33 vs 18 px). Resep lama "kontak warna tanah x0,3, kegelapan 3,5–4" dibatalkan.

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`)
- QA oklusi: P1 173,2–175,8 s (badan/lengan) dan P2 70,6–72,0 s (batang bambu) menutup kamera. Wajib bersih.
- Headroom: puncak subjek K 0,14 dari atas, ep4 0,03. Target 0,08–0,14, maksimal 2 tokoh tajam per shot dialog. Latar pita atas K lembut (rasio tajam 0,375; kita 0,53–0,86).
- Potongan 17–23/menit, shot minimal 0,8 s (P2 punya 22 shot < 0,5 s). Detail: `resep-komposisi-visual.md`.
