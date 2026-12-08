# Resep bayangan (analis, v2 5 Des 2026, n = 24 video)

**Sumber v2:** 24 isi unik Kacaurus (lihat `resep-gerak-karakter.md` bagian dedup). Dua sampel:
(a) **216 frame seragam** (9 per video, 6–94 % durasi) untuk tepi bayangan dan tint; 182 siang/sore, 34 malam/biru (dipisah).
(b) **270 frame "seluruh tubuh"** dipilih otomatis dari masker gerak2 (kotak karakter atas > 3 %, bawah < 93 %, tinggi 15–70 %), 10 per video, untuk bayangan di bawah kaki. Pembanding: ep4 p1/p3 `final_hp`, 44 frame seragam + 44 frame seluruh tubuh, skrip sama.
**Alat:** `scripts/ukur_bayangan2.py` (`ambil`, `ambil_lebar`, `ukur`, `ringkas`, `periksa`, `ringkas_valid`). Kaki: masker u2netp → alas komponen → pita kontak di bawah sol, acuan tanah di samping (1–1,8 lebar alas), daerah bayangan = piksel < 0,7 x tanah yang terhubung ke pita. Tepi: metode v1 (`ukur_bayangan.py tepi`). Data: `analisa_ref/bayangan2/_agregat.json`, `lebar/_agregat_terverifikasi.json`, `lebar/periksa_*.jpg` (bukti, bernomor), `lebar/periksa.json` (nomor yang valid).
**Verifikasi:** detektor kaki otomatis hanya **34 % tepat** (48 dari 141 deteksi; sisanya meja, wajah, caption, badan terpotong). Semua angka kontak di bawah hanya dari 48 deteksi yang dicek mata satu per satu (K 35 dari 18 video, ep4 13).

## 0. KOREKSI terhadap versi 8 video
| Klaim lama | Masalah | Angka v2 |
|---|---|---|
| Kontak K **3,9x** lebih gelap dari tanah vs kita 1,9 ("2x lebih pekat") | 9 titik kaki manual dari 4 video; 30 % frame sampel K malam/hujan | Kontak K **1,34** [IQR 1,11–1,91] (n 35, 18 video) vs ep4 **1,91** [1,23–2,89] (n 13). **Kontak K TIDAK lebih pekat; 29 % kaki K tanpa bayangan kontak terukur** |
| Tint bayangan K 0,83/1,00/0,99 vs kita 0,91/0,91/1,00 (magenta) | Sampel K 29 % malam/biru; frame ep4 lama (sebelum `final_hp`) | Tepi bayangan umum, siang: K **0,92/0,97/1,00**, ep4 hp **0,85/0,94/1,00**: G > R di kedua set, **bukan magenta** lagi |
| Warna kontak K coklat (hue 36°) vs kita ungu (275°) | n kecil | Tetap benar arahnya: di bawah kaki K 0,91/**0,83**/1,00, ep4 0,86/**0,52**/1,00. Hijau kita turun jauh = **magenta/ungu di bawah kaki** |
| Penumbra K 6,0 px vs kita 4,7 | | Tepi umum: K 5,4 px [3,4–10,8] @1080, ep4 6,7 px; rasio lit:shadow K 1,87, ep4 1,63 |

## 1. Fakta terukur (v2)
| Ukuran | Kacaurus | ep4 hp | Arti |
|---|---|---|---|
| Rasio terang:bayangan di tepi (linear) p50, siang | **1,86** | 1,63 | bayangan jatuh kita sedikit lebih terang |
| Penumbra tepi p25/50/75 (px @1080) | 3,4 / **5,4** / 10,8 | 3,6 / 6,7 / 13,7 | setara |
| Tint tepi bayangan ÷ terang (R,G,B), siang | **0,92 / 0,97 / 1,00** | 0,85 / 0,94 / 1,00 | K sedikit dingin; kita sedikit lebih biru, tetap G > R |
| Kegelapan di bawah sol (Y tanah ÷ Y kontak) | **1,34** [1,11–1,91] | 1,91 [1,23–2,89] | K lembut; kita sudah cukup gelap |
| Kaki tanpa bayangan kontak terukur | **29 %** (10/35) | 15 % (2/13) | K tidak selalu memberi kontak |
| Bentuk: kontak / bayangan jatuh memanjang | 10 / 15 | 4 / 7 | K 43 % bayangan jatuh terbaca dari kaki |
| Luas bayangan di kaki ÷ lebar alas p50 | 1,9 | 2,2 | setara |
| Kelembutan tepi kontak (10→90 %) | **18 px** [9–57] @1080 | **33 px** [26–63] | kontak kita lebih melebar/kabur |
| Tint di bawah kaki (R,G,B) | 0,91 / **0,83** / 1,00 | 0,86 / **0,52** / 1,00 | selisih terbesar: G kita turun 2x lebih banyak |
| Saturasi bayangan di kaki p50 | 0,25 | 0,27 | setara |

Dilihat sendiri (`lebar/periksa_00..02.jpg`): kaki K menapak dengan pita gelap tipis tepat di bawah sol, kadang hampir tidak ada (lantai keramik terang, aspal malam). Kaki ep4 (103–130) duduk di genangan ungu yang lebar.

## 2. Parameter three.js (nilai awal, uji dengan still)
| # | Bagian | Nilai |
|---|---|---|
| 1 | **Warna kontak** (prioritas 1) | jangan menurunkan hijau: tint kontak target **0,9 / 0,85 / 1,0** (sekarang 0,86/0,52/1,0). Decal/blob kontak `color` = albedo tanah x 0,6, bukan ungu; cek pengali bayangan di `_post2.js`/grade: G ≥ 0,85 x B |
| 2 | **Ukuran kontak** | sempitkan: tepi 10→90 % ≈ 15–20 px @1080 (sekarang 33); jari-jari blob ≈ 0,6–0,8 x lebar telapak, falloff cepat |
| 3 | Kegelapan kontak | 1,3–1,9 x lebih gelap dari tanah (kita 1,9 sudah di batas atas; jangan dinaikkan). **KOREKSI: resep lama "kegelapan 3,5–4" dibatalkan** |
| 4 | Bayangan matahari | biarkan (penumbra dan rasio sudah setara); rasio lit:shadow boleh naik sedikit ke 1,8–1,9 |
| 5 | Tint bayangan umum | sudah G > R; jangan tambah biru lagi (kita 0,85/0,94/1,0 vs K 0,92/0,97/1,0) |

## 3. Tiga prioritas
1. Hilangkan ungu di bawah kaki (G kontak 0,52 → ≥ 0,8).
2. Persempit kontak (33 → ±18 px tepi), jangan tambah pekat.
3. Sisanya (tint umum, penumbra, rasio) sudah dalam rentang K: jangan diubah besar.

## 4. Belum pasti
- Kontak hanya 35 kaki K / 13 kaki ep4 yang terverifikasi (presisi detektor 34 %); IQR lebar. Ep4 hanya 2 video.
- 7 dari 35 kaki K malam/hujan; tidak dipisah (n terlalu kecil).
- AO di lipatan badan dan bayangan-diri di wajah tidak diukur.
- u2netp kadang memasukkan bayangan ke masker karakter, sehingga sebagian bayangan jatuh tidak terhitung.
