# Resep gerak karakter: kenapa Kacaurus terasa halus (analis, v2 5 Des 2026, n = 24)

**Sumber v2:** semua video Kacaurus (20 di `ref_video/v/Referensi Detektif/` + 9 di `ref_video/v2/`, total 29 file). Deduplikasi isi (sidik 1 fps 16x16, `scripts/dedup_kacaurus.py`) menemukan **24 isi unik, bukan 28**: ba7e4601 = 61c4cbe9 (md5 sama), 77b2d48a = 86e02a8a (720 vs 1080), dan tiga video pendek ADA DI AWAL kompilasi panjang: 219418f5 ⊂ d625afb7, a3bf889d ⊂ abf8fb0e, **61c4cbe9 ⊂ da72808e** (cocok 97–98 %). Dipakai versi panjang/resolusi tertinggi. 4.650 s, ±139.000 frame asli. Semua **30 fps nyata** (nb_frames/durasi 29,94–30,00; label 22,5 hanya metadata), tanpa pola pulldown 24→30 (frame kembar 0–2 %, fase mod 5 rata).
**Pembanding (skrip, ambang, dan skala sama):** `out/ep4_p1_final_hp.mp4`, `ep4_p3_final_hp.mp4` (24 fps), plus versi "TikTok" (720x1280, 250 kbps) untuk menguji pengaruh kompresi.
**Alat:** `scripts/ukur_gerak2.py` (flow Farneback − kamera affine dari titik LATAR, masker karakter u2netp 1/s, semua ambang per detik) + `scripts/ringkas_gerak2.py`. Data: `analisa_ref/gerak2/<id>.json`, `<id>_ringkas.json`, `_agregat.json`, `_daftar_video.json`.
Angka = median 24 video [min..max]. **W/s** = pecahan lebar layar per detik (×720 = px/s pada 720). **H/s** = tinggi karakter per detik.

## 0. AUDIT analisis lama (v1, 8 video) — KOREKSI
| # | Klaim lama | Masalah yang ditemukan | Angka benar (v2) |
|---|---|---|---|
| 1 | "8 video unik" | 61c4cbe9 adalah 115 s pertama da72808e: dihitung dua kali | 7 isi unik di v2; 24 di semua Kacaurus |
| 2 | **Luas layar bergerak 3,7 % vs kita 32–39 %** | Dihitung di SEMUA frame, termasuk saat kamera bergerak. Kamera affine 2D tidak bisa menghapus paralaks 3D, jadi paralaks dihitung sebagai "gerak". Pada data v1 yang sama, saat kamera diam: K 1,2–13 %, ep4 p1 **1,6 %**, p3 13 % | Saat kamera diam: K **2,3 %** [1,2..28], p1 **2,3 %**, p3 14 %. Selisih 10x lama hampir seluruhnya efek KAMERA, bukan "semua bergoyang" |
| 3 | Kamera diam 49 % vs 18 % / 6 % | Tidak ada skrip yang menghasilkan angka itu; tidak bisa diulang. Data v1 yang sama dengan ambang 0,5 px/frame memberi K 58–83 %, ep4 23 % / 20 % | K **64 %** [41..80], p1 **34 %**, p3 **41 %** (ambang 0,021 W/s) |
| 4 | Ambang "bergerak" 0,35 px/frame | Per frame, bukan per detik: di 24 fps ambang efektif 20 % lebih rendah (8,4 vs 10,5 px/s), jadi gerak kita lebih mudah terhitung | Semua ambang v2 per detik |
| 5 | Stroke 0,27 s vs kita 0,33/0,38 s | Sel ikut menghitung paralaks dan latar; ambang per frame (poin 4) memperpanjang stroke kita | Stroke per zona (karakter saja) K badan/tangan **0,17 s** [0,10..0,30], kepala 0,23 s; kita 0,13–0,25 s. Tidak ada bukti gestur kita lebih lambat |
| 6 | Motion blur anisotropi 0,84–0,88 | Kontrol memakai sumbu x/y, bukan arah gerak yang sama | Dengan kontrol arah sama: K sel bergerak 0,95–1,00 vs kontrol 0,98; ep4 0,97–1,02; ep4 terkompresi 0,94–1,06. **Tidak ada motion blur terukur** |
| 7 | "Frame duplikat 3 %" / dokumen kamera "6–16 % duplikat" | Detektor beda rata-rata < 0,25 ikut menghitung gerak kecil sebagai duplikat (faf6bea0: 12 % menurut cara lama, 1 % sebenarnya) | Frame beku di tengah gerak K **0,5 %** [0..4,4], kita 0,8–1 %. Kacaurus on ones |
| 8 | Wajah ganti seketika 1 frame | n = 1 strip | Benar sebagian: 50 % perubahan wajah K terjadi dalam 1 frame (p50 1,5 frame) |
**Uji kompresi (apel ke apel):** ep4 hp vs ep4 720p 250 kbps: kamera diam 0,34→0,37, luas bergerak 0,26→0,24, kecepatan karakter sama ±5 %. Kompresi TikTok tidak mengubah kesimpulan.

## 1. Fakta terukur (v2)
| Ukuran | Kacaurus n=24 | ep4 p1 / p3 | Arti |
|---|---|---|---|
| Kamera diam (tanpa ±2 frame cut) | **64 %** [41..80] | 34 % / 41 % | selisih nyata, tetapi ½ dari klaim lama |
| Kecepatan kamera p50 / p90 (W/s) | 0,014 / **0,077** [0,032..0,148] | 0,033 / **0,27**; 0,026 / **0,24** | p90 kita 3,1–3,6x |
| Langkah kamera p90 per frame (px @720) | **1,8** [0,8..3,6] | **8,3 / 7,2** | judder datang dari sini |
| Bagian karakter yang bergerak, kamera diam, p50 / p90 | 1,7 % / 23 % | 1,3 % / 53 %; **16 %** / 51 % | p1 setara K; p3 terus bergerak |
| Karakter diam total (kamera diam) | **43 %** [19..53] | 49 % / **21 %** | p3: tokoh hampir tak pernah diam |
| Latar bergerak p50 / p90 (kamera diam) | 1,4 % / 9 % | 1,6 % / 12 %; 6,2 % / **40 %** | p3: daun/air/kerumunan |
| Close-up: karakter bergerak p50 / p90 | **1,9 % / 11 %** | 6 % / 55 %; 18 % / 44 % | kita bergerak 3–10x lebih banyak di CU (aturan "1 kata = 1 gerak" kepala) |
| Kecepatan gerak karakter p50 / p90 (H/s) | 0,14 / 0,42 | 0,12 / 0,43; 0,09 / 0,32 | **kecepatan tokoh kita sama atau lebih pelan** |
| Langkah karakter p90 per frame (% tinggi) | 3,3 % (setara 4,1 % bila 24 fps) | 4,75 % / 3,1 % | p3 di 24 fps sudah di bawah K |
| Hold (pose ditahan di antara gerak) | 18 /menit, p50 **0,10 s**, 72 % ≤ 0,2 s | 15 / 10 per menit, 0,08 / 0,04 s | K berhenti sebentar dan sering |
| Kepala vs badan/tangan | serempak (lag 0 frame, 89 % segmen) | serempak | tidak ada overlap terukur di 180 px |
| Wajah: ganti ekspresi / kedip per menit (proksi) | 7,3 / 1,9 (kedip 0,13 s) | 18,9 / 14,7; 4,7 / 0 | p1 wajah berkedip-ganti 3–4x lebih sering |
| Jalan/lari (n 82 segmen, 21 video) | 1,46 Hz [1,1..3,8], bobbing kepala **0,5 %** tinggi | 2,9 Hz / 1,8 Hz, 0,3–0,4 % | p1 langkah terlalu cepat |
| Gerak per kata (rata-rata tersinkron kata, n 1.234 kata) | puncak +0,10 s, amplitudo **0,9 %** area (hampir nol) | – | **K tidak bergerak per kata** |
| Gerak di awal frasa (n 188) | +2,3 % di 0 s, lalu turun di bawah dasar (−2,9 % di +0,3 s) | – | satu gestur di awal frasa, lalu diam |
| Cut per menit / shot p50 | 20 [16..23] / 2,7 s | 26,6 / 1,9 s; 16,5 / 3,3 s | p1 terlalu sering cut |

## 2. Ranking ulang penyebab kehalusan (dari data; tafsiran ditandai)
1. **Kamera** (paling besar): diam 64 % vs 34–41 %, langkah p90 1,8 vs 7–8 px/frame. Mengurangi kecepatan kamera ke tingkat K memperkecil langkah per frame **3,6x**; ganti 24→30 fps hanya **1,25x**.
2. **Karakter dan latar tidak terus bergerak saat kamera diam** (p3: tokoh bergerak 16 % vs 1,7 %, diam total 21 % vs 43 %, latar p90 40 % vs 9 %). Terbesar di close-up.
3. **Tidak ada gerak per kata.** Data: gerak tersinkron kata hampir nol; yang ada satu gestur di awal frasa lalu hold. *Tafsiran:* aturan lama "1 kata = 1 gerak mikro kepala" membuat CU kita selalu bergetar.
4. **Wajah lebih tenang** (proksi): ganti ekspresi 7/menit, kedip ±2/menit; p1 ±34 perubahan/menit.
5. **Frame rate**: K 30 fps on ones. Efeknya nyata tapi kecil (langkah −20 %). Kecepatan karakter kita sudah setara K.
6. Motion blur: tidak terbukti, abaikan.

## 3. Resep (nilai target)
| # | Ubah | Target | Di mana |
|---|---|---|---|
| 1 | Kamera diam | ≥ **60 %** durasi shot diam total; gerak p90 ≤ **0,08 W/s** (≤ 2,4 px/frame @720 pada 24 fps) | keys kamera; cek `ukur_gerak2.py` kolom `cam` |
| 2 | Hold karakter | saat kamera diam, tokoh diam total ≥ **40 %** waktu; hold 0,1–0,25 s di antara gestur | adegan |
| 3 | Gestur per frasa, bukan per kata | 1 gestur di awal frasa (0 s ± 0,1), durasi stroke 0,15–0,3 s, lalu hold; matikan denyut kepala per kata/suku kata di CU (amplitudo ≤ 1/3 sekarang) | `speakHead` |
| 4 | Close-up tenang | bagian karakter bergerak p50 ≤ **2 %**, p90 ≤ 15 % | CU |
| 5 | Latar tenang di belakang pembicara | latar bergerak p90 ≤ 10 % (daun/air/kerumunan ½ amplitudo) | p3-type adegan |
| 6 | Jalan | 1,5–2 Hz langkah, bobbing kepala 0,4–0,8 % tinggi | siklus jalan |
| 7 | Wajah | ekspresi ganti seketika (1–2 frame) ±7/menit; kedip 2–4 frame (0,1–0,15 s) ±2–3/menit | `setFace` |
| 8 | Cut | 18–22 cut/menit, shot p50 2,5–3 s | edit |
| 9 | Frame rate | lihat bagian 4 | render |

## 4. Keputusan 24 vs 30 fps (dari data)
- **Tidak ada bukti bahwa 30 fps adalah penyebab utama kehalusan.** Kecepatan tokoh kita sudah setara K; langkah karakter p3 di 24 fps (3,1 % tinggi) lebih kecil dari K yang dipindah ke 24 fps (4,1 %). Kamera kita 3,6x lebih cepat; itu yang terbaca sebagai judder.
- **Rekomendasi:** tetap **24 fps** untuk ep berikutnya, perbaiki kamera (#1) dan hold (#2–#4) dulu, lalu ukur ulang. Render 30 fps hanya jika setelah itu judder masih terlihat pada pan; biaya +25 %. Bila 30 fps dipakai, render frame 30 asli (jangan 24→30, itu membuat frame kembar).

## 5. Belum diketahui / batas
- Masker u2netp (saliency) 1 sampel/detik, dilatasi 6 px@180; tokoh yang bergerak cepat bisa keluar masker. Zona kepala/badan/kaki = 35/35/30 % kotak, kasar untuk tokoh chibi.
- Kedip/ganti ekspresi dari lonjakan galat fotometrik di zona kepala (divalidasi dengan strip b87 16,93 s = kedip 3 frame, 43,07 s = ganti ekspresi 1 frame), tetapi faf6bea0 memberi 30 kedip/menit (kemungkinan salah deteksi). Proksi, bukan hitungan pasti.
- Overlap kepala-tangan, interaksi tangan-benda, reaksi pendengar, dan pose idle per jenis **tidak terukur** pada resolusi 180x320; butuh anotasi strip manual.
- Siklus jalan dari spektrum vy zona kaki; segmen dengan kamera tracking ikut dihitung.
