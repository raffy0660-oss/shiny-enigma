# Resep gerak karakter: kenapa Kacaurus terasa halus (analis, 5 Des 2026)

Sumber: 9 video baru Irav `ref_video/v2/` (61c4cbe9 = ba7e4601, md5 sama, jadi **8 video unik, 1.630 s, 48.900 frame asli**). Semua 30,03 fps nyata (label 22,5 hanya metadata; jarak frame 1/30 s). Pembanding: `out/ep4_p1_final.mp4` dan `ep4_p3_final.mp4` (24 fps).
Alat: `scripts/ukur_gerak_karakter.py` (flow Farneback dikurangi gerak kamera affine; sel 4x8) + `scripts/ringkas_gerak.py`. Data: `analisa_ref/gerak/<id>.json`, `raw/*.npz`, `_agregat.json`, `_kecepatan_layar.json`. Bukti gambar: `analisa_ref/gerak/contoh/*.jpg` (frame asli berurutan).
Angka: median 8 video [min..max]. px = px pada lebar 720.

## 1. Fakta terukur
| Ukuran | Kacaurus | ep4 p1 / p3 | Arti |
|---|---|---|---|
| Frame kamera DIAM (tanpa cut) | **49 %** [39..54] | **18 % / 6 %** | Kacaurus: separuh waktu kamera diam total |
| Kecepatan kamera p50 / p90 (px/s) | **10 / 35** [20..71] | 28 / 232, 23 / 174 | p90 kita 5x lebih cepat = 7–10 px per frame di 24 fps (judder) |
| Luas layar yang bergerak (residu) p50 | **3,7 %** [1,9..21] | 32 % / 39 % | Kacaurus: hanya satu tangan/kepala yang bergerak; kita: semua bergoyang (karakter, daun, air, paralaks kamera) |
| Frame "beku total" saat kamera diam | 15 % | 41 % / 12 % | Tokoh Kacaurus boleh diam total (tanpa idle wobble) |
| Animasi ditahan (hold/on-2s) | **2,7 %** frame, duplikat 3 %, korelasi lag-1 0,91 | 2,9 % / 1,1 % | Kacaurus **on ones, 30 fps**, bukan step |
| Akselerasi relatif (median \|Δv\|/\|v\|) | 0,37 [0,30..0,81] | 0,76 / 0,48 (setara 30 fps: 0,61 / 0,38) | p3 (dengan paket SMOOTH) sudah setara; p1 belum |
| Jerk relatif | 0,58 | 1,28 / 0,73 (setara 30 fps: 0,82 / 0,47) | idem |
| Energi > 6 Hz pada kecepatan | 23 % | 24 % / 15 % | tidak beda; getaran bukan masalah utama lagi |
| Stroke gerak (diam→gerak→diam) durasi p50 | **0,27 s** [0,23..0,30] | 0,33 / 0,38 s | gestur Kacaurus pendek dan tegas |
| Bentuk kecepatan stroke: puncak/rata, posisi puncak | **1,67** [1,53..1,83], **0,46** | 1,97 / 1,78, 0,50 | Kacaurus = ease-in-out lembut, sedikit cepat di depan; kita lebih "runcing" |
| Stroke dengan overshoot balik > 10 % | 18 % [11..35] | 31 % / 21 % | Kacaurus: settle kecil sesekali, bukan per gerak |
| Kecepatan gerak sel (saat kamera diam) p50 / p90 px/s | 107 / 345 | 154 / 690, 135 / 472 | gestur kita 1,3–2x lebih cepat di layar |
| Anisotropi blur (gradien searah/tegak lurus gerak) pada 4–8 / 8–16 / >16 px/frame | **0,88 / 0,87 / 0,84** (kontrol diam 1,0) | 1,01 / 1,02 / 1,00 (p1), 0,96 / 0,97 / 0,85 (p3) | Kacaurus sedikit lunak searah gerak; kita tidak |

## 2. Yang terlihat di strip (dilihat sendiri)
- `b87_tangan_cepat_29.0.jpg`: tangan Pak Haji bergerak ±35 px/frame, **tepi tetap tajam, tanpa smear/ghost**; frame 3→4 tangan hampir berhenti (ease-out). Ada garis tepi terang tipis (rim), bukan outline hitam.
- `b87_tertawa_gestur_29.0.jpg`: kepala miring halus per frame (frame 0→4), tetapi **ekspresi wajah ganti seketika dalam 1 frame** (mata ^^ → mata bulat, frame 4→5). Wajah = tekstur 2D yang di-swap, badan = interpolasi.
- `b87_bicara_lala_14.3.jpg`: close-up bicara: mulut berubah bentuk ±1x per kata, kepala nyaris diam (selisih piksel pipi 0,01). Bukan buka-tutup 6 Hz.
- `b87_serah_uang_63.8.jpg`, `b87_lari_79.3.jpg`, `b87_jalan_90.4.jpg`: tangan bergerak satu per satu (overlap kecil), lari tanpa motion blur terlihat, kaki tidak tampak meluncur pada shot ini.

## 3. Kenapa halus: urutan dampak (tafsiran dari angka di atas)
1. **Kamera tenang** (49 % diam, p90 35 px/s ≈ 1,2 px/frame). Mata hanya melihat gerak tokoh. Kita: p90 174–232 px/s = 7–10 px/frame di 24 fps; seluruh gambar men-judder dan paralaks ikut terbaca sebagai "goyang".
2. **Hanya satu bagian yang bergerak** (3,7 % luas). Tokoh lain diam total, latar statis. Kita 32–39 %.
3. **30 fps on ones.** Langkah per frame 20 % lebih kecil dari 24 fps untuk gerak yang sama. Akselerasi relatif kita setelah dikoreksi fps sudah sama (p3 0,38 vs 0,37), jadi sisa selisihnya memang frame rate.
4. **Stroke pendek dengan ease lembut** (0,27 s, puncak/rata 1,67, puncak di 46 %), overshoot hanya 18 %.
5. **Wajah 2D swap seketika, badan interpolasi.** Ekspresi tidak di-blend, sehingga tidak ada "morph" lambat.
6. **Motion blur: lemah atau tidak ada.** Anisotropi 0,84–0,88 bisa berasal dari blur rana pendek atau dari kompresi TikTok. Strip tangan 35 px/frame tidak menunjukkan smear, jadi kalaupun ada, rananya pendek. Dampaknya paling kecil.

## 4. Resep untuk pipeline kita (konkret)
| # | Ubah | Nilai | Di mana |
|---|---|---|---|
| 1 | Kamera | ≥ 40 % durasi shot kamera **diam total**; gerak p90 ≤ 40 px/s @720 (= **≤ 0,06 lebar layar/s**), push-in ≤ 1,5 %/s skala | `cam*.js` / keys ep berikutnya; cek dengan `ukur_gerak_karakter.py` kolom `camspd` |
| 2 | Frame rate | render **30 fps** (`bash scripts/render_ep4.sh <part> 3 1080 1920 30`), encode `-r 30` dari frame 30 (JANGAN 24→30, itu membuat 20 % frame duplikat) | biaya +25 % |
| 3 | Fokus gerak | saat satu tokoh bicara/gestur, tokoh lain **diam total** atau napas ≤ 0,5 % tinggi badan, 0,25 Hz; daun/air di belakang pembicara: amplitudo ½ dari sekarang | adegan |
| 4 | Easing gestur | ganti `ss()` (puncak/rata 1,50) dan ramp IK pendek dengan **cubic-bezier(0,33, 0, 0,55, 1)** (puncak/rata 1,65, puncak di 42 %). Durasi stroke **0,25–0,35 s** untuk gestur tangan, 0,4–0,6 s untuk badan | helper `ease()` baru di `p*_common.js` |
| 5 | Overlap | lengan atas mulai t0, lengan bawah +40 ms, tangan +80 ms; kepala ikut +60 ms setelah bahu. Overshoot hanya pada ±1 dari 5 gestur, maks 8 % jarak, settle 0,15 s | `handBlend`/`reachK` |
| 6 | Penghalus | pertahankan filter 1-4-6-4-1 ±2 frame (p3 sudah setara Kacaurus); di 30 fps pakai bobot sama (±67 ms). JANGAN perpanjang lebih dari ±3 frame (gestur 0,27 s akan tumpul) | `P3_FILTER` |
| 7 | Blending klip | crossfade antar-klip 0,25–0,35 s dengan ease poin 4 (bukan linear) | `clipPose(weight)` |
| 8 | Wajah | ekspresi ganti **seketika** (1 frame) pada kata kunci, jangan di-blend; mulut 1 bentuk per kata (±2–3 ganti/s), bukan getar 6 Hz; kedip 3 frame (100 ms) | `setFace` |
| 9 | Motion blur | tidak prioritas. Bila dicoba: hanya untuk gerak > 15 px/frame, 3 sub-frame dalam rana 0,25 frame (biaya x3) | opsional |

## 5. Belum diketahui
- Siklus jalan (Hz, bobbing, kaki meluncur): shot jalan di sampel terlalu pendek dan sering terpotong; belum diukur.
- Frekuensi kedip: hanya 1 kedipan terukur (b87 85,8 s, 3 frame). Napas idle tidak terdeteksi (di bawah ambang 0,35 px@180).
- Residu gerak kita ikut menghitung air terjun, daun, dan paralaks kamera; luas 32–39 % bukan murni karakter.
- Motion blur vs kompresi tidak bisa dipastikan dari video 2D terkompresi.
