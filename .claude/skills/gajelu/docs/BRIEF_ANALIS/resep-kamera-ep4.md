# Resep kamera ep4 (analis video, 3 Des 2026)

Data: `analisa_ref/kamera/` (34 JSON per video, `_agregat.json`, `_katalog.json`, `_kejadian.json`, `_getar_fit.json`, `ukuran/_ukuran.json`, strip bukti `contoh/*.jpg`, uji `uji/`). Skrip: `scripts/ukur_kamera.py` (resumable), `katalog_kamera.py`, `fit_getar.py`, `strip_kamera.py`, `lembar_ukuran_shot.py`. Kode: `web/gjcam.js`, uji `web/gjcam_uji.html`, `tools/gjcam_sim.mjs` + `tools/gjcam_uji.py`.
K = Kacaurus (dipakai **16 video unik**; 86e02a8a duplikat 77b2d48a, 562d1202/d625afb7/abf8fb0e kompilasi video lain, dikeluarkan), E = 14 video Inggris. Pola = muncul di ≥ 8/16 video K. Preferensi Irav menang atas referensi.

**Batas jujur.** (1) Semua frame asli diukur (tanpa resample). fps sumber: r_frame_rate tercatat 22,5 atau 30, tetapi rata-rata nyata semua video ≈ 30 fps (nb_frames / durasi); 6-16 % frame K duplikat. Tidak ada video 60 fps, dan analisa "60 fps" lama hanya interpolasi; resolusi waktu tidak bisa melebihi fps sumber. (2) Gerak global 2D dari 180x320 (GFTT + LK + similarity RANSAC); tokoh besar yang bergerak bisa terbaca sebagai gerak kamera (contoh "handheld" palsu b6fa4e3d 72 s). Dasar derau estimator 0,006 % (kartu judul diam). (3) Dolly vs zoom lensa hanya bisa ditebak dari parallax (residu fit relatif); keyakinan rendah bila residu 1,15-1,6x. (4) Ukuran shot dilabel **manual** dari lembar kontak (wajah voxel/stickman tidak terbaca detektor wajah): 259 shot K (tiap shot ke-5) + 126 shot E. (5) Rack focus **tidak terbukti**: 177 kandidat otomatis, 2 strip dicek = salah (ekspresi/caption berubah). (6) Fit easing pada posisi kumulatif ternormalisasi; rmse median sineInOut 0,037.

## 1. Angka inti K (target ep4)
| Ukuran | K (16 video, 39 menit) | ep4 Part 1 sekarang (`out/ep4_p1_final.mp4`) |
|---|---|---|
| Shot per menit | **21,9** | 12,7 |
| Durasi shot median (p10 / p90) | **2,63 s** (1,17 / 4,50) | 4,12 s (2,54 / 7,29) |
| Kalimat per shot | **0,98** (1 kalimat = 1 shot) | 2,02 |
| Potong 0-0,6 s sebelum awal kalimat | **74,5 %** (acak 23,6 %) | 89,7 % (sudah baik) |
| Potong → kata pertama berikut | median **0,094 s** (p25 0,073, p75 0,12) = 3 frame | median 0,033 s |
| Potong di tengah kata | 3,4 % (acak 30,9 %) | 7,7 % |
| Waktu kamera statis (zoom < 2,5 %, pan/tilt < 3 %) | **20,8 %** | 0 % |
| Waktu push-in / pull-out | 70 % / 5 % | 79 % / 16 % |
| Waktu pan / tilt ≥ 4 % per shot | **15 % / 11 %** | 54 % / 11 % |
| Push-in per shot: total median / laju rata / puncak | **1,076 / 2,73 %/s / 5,7 %/s** | 1,099 / 2,19 / 4,58 |
| Ukuran shot (bobot waktu): ECU+CU / medium / wide / OTS / insert | **21 % / 29 % / 25 % / 6 % / 19 %** | 0 % / 45 % / 50 % / 0 % / 5 % (label 40 shot) |
| Easing shot > 1,5 s yang bergerak | ease-in-out 69 % | ease-in-out 82 % |
| Transisi lunak (flash putih/dissolve 0,3-0,4 s) | 0,69 / menit (9/16 video) | 0 |

**Diagnosis "video dokumentasi" (tafsiran, didukung angka di atas):** ep4 P1 memakai push pelan yang benar, tetapi (a) tidak ada close-up sama sekali (K 21 %), (b) shot 1,6x lebih panjang dan 2 kalimat per shot, (c) kamera tidak pernah diam dan pan terus 54 % waktu (K 15 %), (d) tidak ada aksen (jolt, snap, kick, insert). Kamera mengamati rombongan dari jauh, bukan bercerita per kalimat.

## 2. Katalog gerak (semua jenis yang terdeteksi; strip bukti di `analisa_ref/kamera/contoh/<jenis>_N.jpg`, perbandingan dengan simulasi gjcam di `docs/ref/kamera_uji_<jenis>.jpg`)
| Gerak | Video K / E | /menit K | Parameter terukur K (median) | Fit easing | Pola? | gjcam |
|---|---|---|---|---|---|---|
| Push-in pelan | 16/16 · 5/14 | 12,7 | +7,2 % dalam 2,5 s, rata 3,1 %/s, puncak 5,4 %/s, mulai 0,1 s setelah potong, berhenti 0,13 s sebelum potong | sineInOut 316/496 (asym 1,5/1,5) | **ya** | `push` |
| Drift sangat pelan (zoom 0,25-1,5 %/s) | 16/16 | 3,6 | hampir diam | linear | ya | `drift` |
| Diam (statis) | 16/16 | — | 20,8 % waktu | — | ya | (tanpa layer) |
| Pan | 14/16 · 9/14 | 1,1 | 8,2 % lebar dalam 1,0 s, puncak 22,8 %/s | sineInOut 19/44 | ya | `pan` |
| Tilt | 13/16 · 10/14 | 0,9 | 7,1 % tinggi dalam 1,0 s, puncak 20 %/s | sineInOut 22/35 | ya | `tilt` |
| Truck/ikut tokoh (parallax) | 15/16 · 13/14 | 1,5 | 12 % dalam 2,0 s, puncak 21 %/s | sineInOut 30/60 | ya | `truck`, `track` |
| Crane/boom (parallax) | 12/16 · 14/14 | 1,0 | 11,5 % dalam 1,5 s | sineInOut 23/40 | ya | `crane` |
| Roll/dutch | 16/16 · 14/14 | 2,1 | 3,2° per shot (sering ikut gerak lain) | campur | ya (kecil) | `roll` |
| **Jolt/sentak aksen** (geser/zoom cepat + pantul) | 15/16 · 14/14 | 2,4 | zoom 5,9 % (p75 14 %), geser 2,5 % (p75 6,8 %), naik 0,15-0,35 s, redam 6-8 /s; c3ca6f3f 90,8 s: geser 12 %, 2,5 Hz | pegas teredam | **ya** | `jolt` |
| Settle setelah potong | 11/16 · 11/14 | 0,46 | geser 5,7 % dalam 0,6 s pertama, 12 %/s lalu diam | expoOut/cubicOut | ya | `settle` |
| Pull-out pelan | 10/16 | 0,72 | −6 % dalam 1,9 s | campur | ya | `push({to:<1})` |
| Push-in cepat | 9/16 · 14/14 | 0,44 | +44 % dalam 1,5 s, puncak 58 %/s | sineInOut 8/17 | ya (jarang) | `push` |
| Dissolve / flash putih | 9/16 · 14/14 | 0,69 | 11 frame (0,37 s), K = flash putih (c3ca6f3f 54,5 s, 4c5c89ef 37,0 s) | — | ya (jarang) | potongan + overlay putih |
| Diam lama lalu kick | 7/16 · 3/14 | 0,28 | diam 3,0 s lalu +27 %, puncak 67 %/s | sineInOut 7/11 | tidak (< 8/16) | `RESEP.reaksi_kick` |
| Snap-zoom-in | 6/16 · 6/14 | 0,26 | +25,6 % dalam 0,44 s, puncak 71 %/s, 1,7 s setelah potong | sineInOut | tidak | `snapZoom` |
| Pull-out cepat (reveal) | 6/16 · 13/14 | 0,20 | −41 % dalam 1,15 s, puncak 87 %/s; 5/8 dolly (parallax) | sineInOut 6/8 | tidak | `RESEP.reveal_mundur` |
| Whip | 6/16 · 13/14 | 0,18 (E 2,2) | 66 % layar dalam 14 frame, 199 %/s | — | **jangan** (Irav) | `whip` (hanya uji) |
| Snap-zoom-out | 2/16 · 6/14 | 0,05 | −34 % dalam 0,7 s | — | tidak | `snapZoom({to:0.7})` |
| Orbit/arc | kandidat 15/16 (parallax+pan) | — | tidak bisa dipisah dari truck tanpa 3D | — | tidak pasti | `arc` |
| Handheld sway | — | — | K wide 0,047 % rms, CU 0,11 %, OTS 0,19 % (≈ < 1 px di 1080): **praktis tanpa goyang** | — | — | `handheld({amp:0.1})` |
| Reveal dari belakang benda | 4/16 · 12/14 | 0,28 | kandidat otomatis, belum diverifikasi | — | tidak | `move` di belakang props |
| Rack focus | tidak terbukti | — | — | — | tidak diketahui | `rackFocus` |

Dolly vs zoom (push-in pelan): 118 parallax, 281 tanpa parallax berarti (zoom lensa atau dolly jauh), 97 tidak pasti. **Tafsiran:** push dekat K berasal dari zoom/dolly kecil; untuk three.js pakai mode `fov` (tanpa parallax) untuk push pelan, `dolly` untuk pull-out reveal.

## 3. Kalimat/momen → gerak + parameter (pakai `web/gjcam.js`)
| Momen di naskah | Gerak | Parameter (K terukur → GajeLu) | Contoh K (video detik) |
|---|---|---|---|
| Hook (shot 1) | wide/medium, push langsung dari frame 0 | durasi median 2,7 s (1,3-5,8), total 1,03-1,46 (median 1,13 ≈ 4-6 %/s); 12/16 hook = push-in, 3 drift | 0ec5ae22 0-2,6 s; 219418f5 0-3,1 s; c373d940 0-4,3 s |
| Tokoh bicara (1 kalimat) | potong 0,1 s sebelum kata pertama ke CU/medium pembicara; push pelan | K: push dari 0,1 s, +7 % dalam 2,5 s, `sineInOut`. **Irav:** diam 0,6-1,0 s (±2 kata) lalu push jelas 4-6 %/s sampai total 1,12-1,20: `push({t0:t0+0.8,t1,to:1.15,ease:EASE.asym(2,1.6)})` | 219418f5 25,5 s; a3bf889d 82,5 s; 431f05b1 10,2 s |
| Reaksi (pendengar) | potong ke CU penerima, statis atau drift | 1,2-2,5 s, zoom ≤ 1,5 %/s: `drift({zoomPct_s:1})` | 4c5c89ef 63,9 s ("DARI SENIN?") |
| Kata tegas / kaget | jolt | `jolt({t0, zoom:1.06, f:2, k:7})` (geser 2-6 % opsional) | c3ca6f3f 90,8 s ("GENGSI"); 431f05b1 72,8 s; 43e088d8 14,2 s |
| Benda disebut | insert 2,6 s (19 % waktu K), push ≤ 1 %/s atau truck ke detail yang dibaca | `push({to:1.03})` atau `truck({dist:0.1-0.2})` sambil `push` | 77b2d48a 124,8 s (kertas remedial, geser ke "Jangan sombong"); 562d1202 275,9 s (kalkulator, snap +56 %) |
| Punchline | diam ≥ 0,5 s lalu snap-zoom ATAU pull-out cepat | snap `snapZoom({t0,dur:0.44,to:1.25,ease:'sineInOut'})`; reveal `push({t0,t1:t0+1.15,to:0.5,mode:'dolly'})` (terukur −39 %) lalu tahan ≥ 1,2 s | snap: b6fa4e3d 62,1 s; c373d940 17,3 s. Pull: 43e088d8 66,9 s (peta kardus → anak-anak); 8e754a24 61,3 s |
| Reaksi besar setelah jeda | diam 2,5-4 s lalu kick | `push({t0,t1:t0+0.95,to:1.27})` | f8bf7f4e 37,7 s ("LO BASAH SEMUA", two-shot → CU) |
| Berjalan / pindah tempat | truck/track sejajar tokoh | 12 % layar dalam 2 s (≈ 0,2 m pada jarak 3,2 m, FOV 35°); `track({lag:0.35})` | 6f162fc1 19,1 s (lari ke pos ronda); e1c80cfa 69,9 s |
| Masuk lokasi / naik turun | crane | 11 % dalam 1,5 s (≈ 0,28 m) `crane({dist:0.28})` | 0ec5ae22 77,1 s; b6fa4e3d 46,0 s |
| Awal shot baru (opsional) | settle | `settle({t0, dur:0.6, panPct:5})` | 4c5c89ef 65,3 s; 0ec5ae22 12,9 s |
| Pindah adegan/waktu | potong bersih; flash putih 0,37 s jarang (≤ 0,7/menit) | tanpa whip, tanpa woosh | c3ca6f3f 54,5 s; 4c5c89ef 37,0 s |
| Over-the-shoulder | 6 % waktu K; bahu blur di depan, push ±3 %/s | `push({to:1.08})` + `handheld({amp:0.35})` | 0ec5ae22 OTS dapur (lembar_00 #17-18) |

10 contoh per pola (K, dekat median): lihat §6.

## 4. Batas "tenang" + daftar JANGAN
- Push pelan ≤ 6 %/s puncak (K p90 rata 7,8 %/s). Pan/tilt puncak ≤ 25 %/s (K median 22). Gerak cepat (> 40 %/s) hanya snap/pull/kick di punchline, ≤ 1 per 2 menit (K gabungan 0,7/menit).
- JANGAN: whip/swish (K 0,18/menit, Irav melarang); woosh; shake acak terus-menerus (K tidak punya handheld: rms ≤ 0,1 %); getar > 6 Hz (Nyquist 24 fps); roll > 3° tanpa alasan; kamera pan terus sepanjang shot (ep4 sekarang 54 % waktu); dua kalimat dalam satu shot wide; push dua kali beruntun pada subjek sama tanpa potong.

## 5. Terjemahan three.js (FOV vertikal 35°, 9:16, `gjcam.js`)
- 1 % lebar layar ≈ 0,20° yaw; 1 % tinggi ≈ 0,35° pitch (`pctW2deg`, `pctH2deg`).
- Jarak kamera ke tokoh (tinggi frame yang terlihat = 0,63 x jarak): ECU 0,55 m (frame 0,35 m), CU 0,95 m (kepala+bahu, 0,6 m), medium 1,6 m (1,0 m), wide 4 m (2,5 m). Tafsiran untuk tokoh chibi ±1 m; cek di `face()` karena kepala besar.
- Push pelan K = zoom FOV 35° → 32,6° dalam 2,5 s, atau dolly 2,7 %/s x jarak (CU 0,95 m → 0,026 m/s).
- Easing default `sineInOut`; snap/kick `sineInOut` 0,44-0,95 s; settle `cubicOut`; jolt = pegas `x = A(1 − e^{−kt}(cos ωt + k/ω sin ωt))`, f 2 Hz, k 7.
- Uji tertutup (tanpa browser): adegan titik sintetis diproyeksikan dengan matriks three.js dari gjcam, dirender cv2, diukur dengan estimator yang sama (`analisa_ref/kamera/uji/gjcam_uji.json`). Hasil (sim vs target K): push 6,8 vs 7,8 %; snap 24,6 vs 24,6 %; pull-out dolly −38,7 vs −40,4 %; pan 8,2 vs 8,2 %; tilt 7,1 vs 6,85 %; truck 0,2 m 12,5 vs 12,1 %; crane 0,28 m 9,5 vs 9,6 %; roll 2,8 vs 3,2°; handheld amp 0,1 → 0,049 vs 0,047 %; jolt 12,6/7,1 vs 12,3/7 %; kick 31,6 vs 32 %; whip 47,7 vs 47,75 %. Laju puncak simulasi 10-40 % di bawah median puncak K, karena median puncak dan median total berasal dari kejadian berbeda. `web/gjcam_uji.html` siap dirender (`node scripts/render.js gjcam_uji.html out/gjcam 0 4 30 540 960 "m=jolt"`), tetapi belum dirender karena aturan analis melarang membuka Chromium.

## 6. Contoh K per pola (video detik, dekat median)
- **push-in pelan**: 219418f5 25,5 s; 8e754a24 18,1 s; a3bf889d 82,5 s; c373d940 9,9 s; c3ca6f3f 11,2 s; e1c80cfa 109,0 s; 4c5c89ef 158,9 s; 0ec5ae22 99,1 s; 431f05b1 10,2 s; 43e088d8 46,3 s (semua +7 %)
- **snap-zoom-in**: 4c5c89ef 63,9 s (+27 %); c373d940 17,3 s (+25 %); a3bf889d 76,9 s (+19 %); a3bf889d 3,8 s; b6fa4e3d 62,1 s (+40 %); 43e088d8 18,0 s; 77b2d48a 116,7 s (+40 %); 4c5c89ef 157,4 s; 77b2d48a 88,1 s (+54 %)
- **pull-out cepat**: c373d940 97,8 s (−40 %); 219418f5 98,7 s (−42 %); 4c5c89ef 304,7 s (−39 %); 431f05b1 59,2 s (−26 %); c373d940 138,8 s (−75 %); 8b5df92b 134,1 s (−80 %); 43e088d8 66,9 s (−81 %)
- **jolt**: 431f05b1 72,8 s; 8b5df92b 73,9 s; c373d940 79,5 s; e1c80cfa 120,9 s; 431f05b1 27,6 s; 43e088d8 14,2 s; c3ca6f3f 90,7 s; 0ec5ae22 21,8 s
- **diam lalu kick**: 431f05b1 15,0 s; f8bf7f4e 18,0 s; f8bf7f4e 37,7 s (+130 %); 77b2d48a 88,1 s
- **truck/ikut**: a3bf889d 74,2 s; 4c5c89ef 88,8 s; e1c80cfa 69,9 s; faf6bea0 24,6 s; 6f162fc1 8,4 s; 0ec5ae22 77,1 s; 43e088d8 103,8 s; b6fa4e3d 50,5 s; f8bf7f4e 0,1 s; 8b5df92b 94,3 s
- **pan**: 431f05b1 61,7 s; 8b5df92b 134,4 s; 6f162fc1 84,6 s; 8e754a24 28,7 s; b6fa4e3d 75,5 s; 219418f5 92,4 s; 4c5c89ef 496,3 s; 43e088d8 10,3 s
- **tilt**: 4c5c89ef 195,6 s; 8b5df92b 37,5 s; 77b2d48a 96,2 s; 219418f5 16,2 s; faf6bea0 40,6 s; 0ec5ae22 37,3 s; e1c80cfa 8,7 s
- **crane**: 0ec5ae22 77,1 s; 4c5c89ef 20,0 s; b6fa4e3d 46,0 s; c373d940 125,2 s; 431f05b1 59,2 s; c3ca6f3f 108,9 s; 43e088d8 59,9 s
- **settle**: 8b5df92b 18,0 s; f8bf7f4e 39,9 s; 0ec5ae22 12,9 s; 77b2d48a 128,2 s; 4c5c89ef 65,3 s; c373d940 104,2 s; 6f162fc1 91,0 s

## 7. Belum diketahui
- Siapa yang dibingkai saat bicara: ukuran shot per baris dialog belum dihitung, karena label hanya sampel 1/5 dan transkrip K tidak membedakan suara tokoh. Tafsiran dari strip: potongan ke CU pembicara dengan label nama.
- Rack focus dan reveal dari balik benda: kandidat otomatis belum terbukti.
- Orbit belum bisa dipisah dari truck; perlu pelacakan titik latar jauh vs dekat.
- Laju puncak di video kita setelah resep diterapkan: ukur ulang dengan `ukur_kamera.py out/<render>.mp4 --out analisa_ref/kamera/kita`.
