# 06 - The Pink Prison Cell Experiment

Sumber: 720x1280, 30 fps (1957 frame, 65,23 dtk), H.264, animasi 3D cel-shaded; dua palet kontras: pink magenta jenuh (sel) vs biru-teal-putih (lorong/kafetaria). Kamera virtual 3D; lebih banyak hold daripada video 05. Narasi VO (tanpa lip-sync) tentang eksperimen sel pink Baker-Miller P-618.

Narasi (rekonstruksi): "They painted the cell pink, and not any pink. P-618 Baker-Miller pink. The scientist mixes exactly one pint of red into a gallon of white. The guards repaint the whole thing... the first coat the wrong shade. The guards are thrilled... they're gonna love it in here. Then he gives them one strange rule: every prisoner goes in, comes out after exactly 15 minutes, he waits at the door with a stopwatch. The first guy thrown in is the biggest inmate in the building, 300 lbs of tattoos, laughing at the walls. But 15 minutes later when they pull him out, the scientist asks the skinniest guard to arm wrestle - the guard slams his hand down in seconds. Wait, what? Well, nobody can explain it. But within a year, jails all over the country are painting their cells pink, truckload ... Until one night a guard forgets about the guy in the pink cell. At 15 minutes he's sitting quietly. At 20 he's pacing. By the time they open the door, he's about to rip the bench out of the floor. The scientist swore pink drained the fight out of anyone in 15 minutes. So jails used it on violent prisoners. But it only works for 15 minutes. Keep someone any longer, the exact opposite."

## A. SHOT & TRANSISI

### A1. Transisi (semua, per frame)

Deteksi: selisih histogram HSV (12x4x8) + selisih piksel rata-rata antar pasangan frame berurutan pada seluruh 1957 frame; semua kandidat diperiksa lewat strip frame. Panjang = jumlah frame dengan selisih histogram > 0,12 yang berurutan (akurasi ±1 f).

| # | frame | detik | panjang | jenis | apa yang membuatnya mulus |
|---|---|---|---|---|---|
| 1 | 106-115 | 3.53-3.83 | 10 f (0.33 s) | dissolve | Poster resep P-618 (persegi pink di tengah, dinding bata biru-abu) -> bengkel cat abu-biru, meja di posisi poster; palet biru-abu dipertahankan; push-in lanjut. |
| 2 | 241-249 | 8.03-8.30 | 9 f (0.30 s) | dissolve | Pusaran cat pink di mangkuk (top-down) -> dinding pink sel; WARNA pink memenuhi frame menjadi latar; armatur lampu di tengah-atas. |
| 3 | 335-347 | 11.17-11.57 | 13 f (0.43 s) | dissolve (terlama 13 f) | Dinding pink + wajah ilmuwan (kiri-tengah) -> kafetaria biru-putih; palet pink -> biru; kepala bulat di posisi sama. |
| 4 | 450-456 | 15.00-15.20 | 7 f (0.23 s) | dissolve (munculnya karakter) | Lorong kosong dengan pintu sel pink -> lorong yang sama, ilmuwan muncul bertahap (ghost); latar identik, hanya karakter fade-in. |
| 5 | 606-617 | 20.20-20.57 | 12 f (0.40 s) | dissolve | Close-up ilmuwan + stopwatch -> shot lebar ilmuwan dengan pose sama (match pose); lorong biru. |
| 6 | 657-662 | 21.90-22.07 | 6 f (0.20 s) | dissolve | Ilmuwan menunggu -> penjaga menyeret napi di lorong yang sama; latar biru kontinu. |
| 7 | 857-866 | 28.57-28.87 | 10 f (0.33 s) | dissolve | Sel pink + urat merah -> lorong biru dengan ilmuwan; pink -> biru; pintu sel tetap di kiri. |
| 8 | 909-920 | 30.30-30.67 | 12 f (0.40 s) | dissolve | Lorong -> kafetaria terang bersinar matahari; lantai putih-ke-putih; garis kuning. |
| 9 | 1166-1170 | 38.87-39.00 | 5 f (0.17 s) | match-cut gerak (kamera naik menembus langit-langit) | f1155-1167: karakter terlempar ke atas + kamera tilt-up/naik; f1167 langit-langit biru/kaca, f1168 tekstur kerikil atap; cut keras di f1167->1168 (tak ada dissolve), disamarkan oleh gerak vertikal cepat (pd 0,29 = terbesar). |
| 10 | 1287-1298 | 42.90-43.27 | 12 f (0.40 s) | dissolve + pergeseran siang->malam | Truk pink di halaman siang -> bilik jaga malam biru; kamera menurun kontinu, garis bayangan silang gelap melintas. |
| 11 | 1390-1398 | 46.33-46.60 | 9 f (0.30 s) | zoom-through layar monitor (match-cut) | Kamera push ke monitor CRT kecil (f1388-1395, layar 100% frame di f1395); layar menampilkan sel pink; cut ke sel penuh di f1396 (tepi monitor sisa 1 f). |
| 12 | 1715-1724 | 57.17-57.47 | 10 f (0.33 s) | dissolve | Pintu sel pink bercahaya (kanan-tengah) dengan napi angkat tangan -> dalam sel pink: napi merajut; pink -> pink, bentuk persegi-pintu -> ruang. |

**Ringkasan transisi**: 12 transisi dalam 65,2 dtk (1 per 5,4 dtk): 10 cross-dissolve (panjang median 10 f = 0,33 dtk; rata-rata 10,1 f; min 6; maks 13), 1 zoom-through layar monitor (f1388-1396), 1 match-cut gerak 'kamera menembus atap' (f1167->1168). Hard cut murni = 1 (di match-cut atap). Dissolve Pink lebih lambat (10 f) daripada Job (7 f). Dissolve dengan jangkar warna: pink -> pink (f241-249, f1715-1724), biru -> biru (f106-115, f606-662, f909-920); lintas palet pink <-> biru pada f335-347 dan f857-866; siang -> malam pada f1287-1298. Kamera hampir diam di sekitar dissolve (|zoom| rata-rata 0,14 ln/dtk sebelum dissolve, gerak > 0,1 ln/dtk di kedua sisi hanya 3 dari 12) -> beda dengan Job: dissolve Pink ditumpuk pada tahanan. Dissolve Pink tidak disinkronkan pada batas kata (median selisih 3,2 f vs 2,9 f acak).

### A2. Tabel shot (titik potong = tengah dissolve)

| no | frame | dur (s) | skala | sudut | subjek / lokasi | apa yang terjadi |
|---|---|---|---|---|---|---|
| 1 | 0-110 | 3.70 | MS->ECU | high ±30 derajat | Penjaga (topi biru) mengecat strip pink dengan roller bertiang di dinding bata teal; poster resep P-618 | f0-60: penjaga mengayun roller ke atas (f15), membungkuk menyapu (f30), tegak (f45-60); tetesan kecil jatuh; kamera hampir diam 2,0 s lalu pan-kiri 83% lebar + zoom x2.56 dalam 0,7 s (f61-81) ke poster, push x1.48. |
| 2 | 111-244 | 4.47 | MS->CU->top-down | eye -> top-down | Ilmuwan (rambut cokelat, dasi) mencampur cat di meja; mangkuk cat | Push x4.04 dalam 2,23 s (f115-181, ease-in kubik, puncak 2,7 ln/s di akhir); ilmuwan menuang kaleng merah (f180-215), kamera top-down f184-240 mengikuti aliran; merah->pink berputar (f215-241); roll +8 derajat. |
| 3 | 245-340 | 3.20 | MS->CU | eye | Dua penjaga + napi/pak ilmuwan di sel pink; ilmuwan dengan swatch P-618 | Hold 0,8 s; push x4.34 (f272-309) dalam 1,27 s (ease sinus, puncak 2,0 ln/s) ke ilmuwan; ilmuwan menunjuk/menggeleng (f300-340), swatch pink di kiri. |
| 4 | 341-453 | 3.77 | MS->WS | eye/high | Dua penjaga makan bersenang-senang di kafetaria 'POD C'; lorong sel | Hold 2,1 s (penjaga mengunyah, mengangguk); pan-kanan 31% + push x2.72 (f411-432) ke pintu C-4; penjaga berdiri f420. |
| 5 | 454-610 | 5.23 | MS->CU | eye | Ilmuwan memegang stopwatch di lorong; napi (rambut oranye) masuk sel C-4 | Napi berjalan masuk f497-523, pintu menutup f535-545, terbuka lagi f550-558 (15 menit 'dipotong' 1 s); push x3.49 + pan kanan 47% ke wajah ilmuwan (f557-583, ease-in kuad), pan 29% (f584-597) mengunci stopwatch. |
| 6 | 611-660 | 1.67 | MS | eye | Ilmuwan berdiri di pintu memegang stopwatch ('he waits') | Hampir diam; push x1.20 (f621-660); lengan terangkat memegang stopwatch konstan. |
| 7 | 661-861 | 6.70 | MS->CU | eye | Penjaga menyeret napi besar (300 lbs) ke sel C-4; napi tato; retakan lantai & urat merah | Penjaga berjalan (f661-700, langkah ±14 f), pintu terbuka f704-710 (penjaga lewat lensa f706-708 = foreground pass); push x2.64 ke napi (f704-740); retakan lantai merah muncul f762 (8 f setelah 'lbs'), urat merah tumbuh f796-812 (16 f) dari tubuh, serpihan dinding f840-856. |
| 8 | 862-916 | 1.83 | MS | eye | Ilmuwan & napi besar diseret keluar; napi tersenyum polos | Napi berubah ekspresi marah -> senyum (f870-900); kamera hampir diam (x0.9 dalam 1,8 s). |
| 9 | 917-1167 | 8.37 | WS->MS | eye/low | Kafetaria 'POD C' sinar matahari; penjaga vs napi gulat tangan; ilmuwan kecil di belakang | Hold; gulat: penjaga mendorong (f975-1010), bantingan = benturan f1044 (6 f setelah kata 'down in' f1038; satu-frame punch pd 0,117); 'Wait, what?' (f1080-1100) bahu terangkat; penjaga & napi terlempar f1132-1166 saat kamera tilt-up. |
| 10 | 1168-1293 | 4.20 | WS aerial | top-down -> oblique ±60 derajat | Pemandangan pertanian & penjara dari udara, sungai, awan; lalu truk pink di halaman | Kamera turun menyusur: pull-out x0.68 (f1198-1210), roll -12,9 derajat (f1211-1219), push x1.35 (f1252-1269); truk pink bergerak di halaman (f1245-1293). |
| 11 | 1294-1395 | 3.40 | WS->CU->ECU | high -> eye | Halaman -> bilik jaga malam; penjaga mengantuk; monitor CRT berisi sel pink | Push x5.86 + roll +15,5 derajat + pan kiri 36% + tilt-bawah 32% dalam 2,37 s (f1307-1377) menuruni ke bilik; penjaga menguap/kepala goyang; push ke monitor (f1388-1395). |
| 12 | 1396-1719 | 10.80 | MS->WS | eye/high | Sel pink: napi rambut oranye duduk di bangku; menghitung goresan; mondar-mandir; merobek bangku; kembali ke lorong; ilmuwan & penjaga | Duduk diam f1410-1450 (tahan 1,3 s); berdiri & mondar-mandir f1455-1500 (langkah ±12-14 f), bayangan jendela jatuh f1515-1545, tarik bangku -> retak f1515-1546; ledakan radial putih f1546-1553 (8 f) + serpihan; kamera pull-out x0.57 melewati pintu (f1552-1585); napi tertahan tangan terangkat f1650-1715; penjaga cemas, ilmuwan angkat bahu. |
| 13 | 1720-1956 | 7.90 | MS->CU | eye | Napi besar merajut syal pink-putih panjang di sel pink; stopwatch | Merajut kontinu (jarum bergerak ±8 f/siklus); syal memanjang; stopwatch masuk f1815-1830; ekspresi: tenang -> serius (f1905) -> marah (f1935); otot melengkung f1935-1940, urat merah + vinyet merah f1938-1956; kamera tilt-up 43% (f1724-1783), push x1.43 -> x1.56. |

**Statistik durasi shot**: n=13; rata-rata 5.02 s; median 4.20 s; min 1.67 s; maks 10.80 s; shot < 1 dtk = 0.0%; shot < 2 dtk = 15.4%. Rata-rata paruh pertama 3.67 s vs paruh kedua 6.17 s.

**Ritme**: shot memanjang menuju klimaks, bukan memendek. Rata-rata paruh pertama 3,67 s vs paruh kedua 6,17 s. Shot terpendek 1,67 s (f611-660) dan 1,83 s (f862-916) = potongan 'aturan 15 menit'; dua shot terakhir 10,8 s (sel, f1396-1719, termasuk ledakan bangku) dan 7,9 s (merajut). Tak ada shot < 1 dtk (0%); 15,4% < 2 dtk. Padat shot di sepertiga awal (6 shot dalam 22 dtk).

## B. KAMERA (per frame)

Kamera 3D virtual dengan pola "hold lalu push": 39,8% frame diam (hold 0,6-2,4 s), diselingi push cepat x2,7-5,9. Gerak vertikal pada f1155-1167 (kamera naik menembus atap) adalah gerak paling cepat (zoom 7,2 ln/dtk di f1167). Parallax latar kuat pada f661-740 (masuk lorong/pintu) dan f1307-1377 (turun ke bilik).

### B1. Ringkasan

| besaran | nilai |
|---|---|
| diam (di bawah ambang: zoom <0,10 ln/dtk, pan/tilt <0,06 lebar/dtk, roll <6 derajat/dtk) | 39.8% frame |
| push-in | 29.6% |
| pull-out | 6.9% |
| pan kanan / kiri | 4.9% / 3.0% |
| tilt atas / bawah | 4.2% / 0.3% |
| roll | 1.4% |
| tak terukur (dalam dissolve/fitur tak cukup) | 10.0% |
| zoom |dz| median / persentil-95 | 0.098 / 1.686 ln per dtk (= x1.10 / x5.40 per dtk) |
| pan x |dx| median / p95 | 0.019 / 0.430 lebar layar per dtk (1.9% / 43.0%) |
| tilt y |dy| median / p95 | 0.013 / 0.250 lebar layar per dtk |
| roll |dr| median / p95 | 0.78 / 10.86 derajat per dtk |
| residu frekuensi tinggi (shake) RMS | 0.30% lebar (batas atas; mayoritas derau pelacakan, tidak ada getar periodik) |

**Temuan**: diam 39,8% frame; push-in 29,6%; pull-out 6,9%; push:pull = 4,3:1; pan 7,9%; tilt 4,5%; roll 1,4%. Push-in (n=14, >= 0,4 s): median 1,06 s, zoom total median x1,81, maks x5,86 (f1307-1377 dengan roll +15,5 derajat dan 2,4 s) dan x4,34 (f272-309, 1,27 s); puncak kecepatan median 1,43 ln/dtk (lebih cepat dari Job 0,46) maks 2,69 ln/dtk. Pull-out (n=6): median x0,76, puncak 1,13 ln/dtk; terbesar x0,57 (f1562-1585, 'mundur lewat pintu') dan x0,56 (f1933-1951). Pan (n=6): median 21-45% lebar dalam 0,7-0,8 s (maks pan-kiri 83% lebar + zoom x2,56 dalam 0,7 s f61-81). Tilt-up 43% lebar dalam 2,0 s (f1724-1783, ease-out kuad). Median |zoom| hanya 0,098 ln/dtk (10%/dtk) tetapi p95 1,69 ln/dtk: distribusi bimodal (diam atau cepat). Roll: median 0,78 derajat/dtk, p95 10,9 derajat/dtk; roll hanya pada f1211-1219 (-12,9 derajat) dan f1307-1377 (+15,5 derajat). Shake periodik: tidak ada; punch 1 f pada bantingan f1044 (pd 0,117), burst ledakan f1546-1553. Net zoom per shot: shot 11 x8,5; shot 3 x4,6; shot 5 x4,6; shot 2 x4,5; shot 1 x4,3; shot 4 x3,2; shot 7 x2,9.

### B2. Segmen gerak kamera (durasi >= 0,4 dtk; sisa = diam/kecil)

Konvensi: zoom_total = faktor skala akhir/awal (>1 push-in); pan x = total gerak kamera ke kanan (+) dalam % lebar; tilt = total kamera ke atas (+) dalam % lebar; roll = rotasi isi gambar (derajat, + = searah jarum jam). Puncak dalam satuan komponen per dtk (zoom: ln/dtk; pan/tilt: lebar/dtk; roll: derajat/dtk). Easing = templat kecepatan terbaik (RMSE profil kecepatan ternormalisasi).

| shot | frame | dur | gerak | zoom total | pan x % | tilt % | roll | puncak (f) | easing (galat) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-60 | 2.03 | diam | x1.14 | -1.5 | -1.1 | -0.9 | - | - |
| 1 | 61-81 | 0.70 | pan-kiri | x2.56 | -83.2 | 0.3 | -1.9 | 1.64 (f75) | ease-in-out smoothstep (v=6t(1-t)) (0.27) |
| 1 | 82-106 | 0.83 | push-in | x1.48 | -15.1 | 1.1 | 0.5 | 1.92 (f82) | ease-out kubik (v=3(1-t)^2) (0.17) |
| 2 | 115-181 | 2.23 | push-in | x4.04 | -0.8 | -9.8 | 8.0 | 2.69 (f181) | ease-in kubik (v=3t^2) (0.15) |
| 2 | 206-220 | 0.50 | pan-kanan | x1.04 | 7.4 | 4.8 | -4.6 | 0.19 (f212) | ease-in-out smoothstep (v=6t(1-t)) (0.22) |
| 2 | 228-244 | 0.57 | diam | x1.03 | -0.4 | 0.1 | 0.8 | - | - |
| 3 | 249-271 | 0.77 | diam | x1.04 | -0.2 | -1.4 | 0.2 | - | - |
| 3 | 272-309 | 1.27 | push-in | x4.34 | -7.0 | 6.9 | -0.0 | 1.99 (f292) | ease-in-out sinus (v=sin(pi t)) (0.07) |
| 3 | 310-335 | 0.87 | diam | x1.03 | 0.3 | 0.5 | 0.1 | - | - |
| 4 | 347-410 | 2.13 | diam | x1.12 | 1.1 | 0.7 | -0.6 | - | - |
| 4 | 411-432 | 0.73 | push-in | x2.72 | 31.1 | 11.9 | 1.6 | 2.26 (f421) | ease-in-out sinus (v=sin(pi t)) (0.05) |
| 4 | 433-453 | 0.70 | diam | x1.04 | 0.3 | -0.2 | -0.0 | - | - |
| 5 | 454-497 | 1.47 | diam | x0.91 | -5.1 | -0.8 | 0.8 | - | - |
| 5 | 498-523 | 0.87 | pan-kiri | x1.00 | -6.7 | -0.6 | 1.2 | 0.09 (f516) | linear (konstan) (0.18) |
| 5 | 524-537 | 0.47 | diam | x1.00 | -1.2 | -0.4 | 0.3 | - | - |
| 5 | 538-550 | 0.43 | pull-out | x0.94 | 1.4 | -0.6 | -0.1 | 0.17 (f544) | linear (konstan) (0.22) |
| 5 | 557-583 | 0.90 | push-in | x3.49 | 47.3 | 9.1 | -0.3 | 2.31 (f579) | ease-in kuad (v=2t) (0.13) |
| 5 | 584-597 | 0.47 | pan-kanan | x1.52 | 29.2 | 4.7 | -0.4 | 1.29 (f584) | ease-out kuad (v=2(1-t)) (0.10) |
| 6 | 621-660 | 1.33 | push-in | x1.20 | 1.3 | 0.8 | -0.8 | 0.17 (f632) | ease-in-out smoothstep (v=6t(1-t)) (0.25) |
| 7 | 661-685 | 0.83 | pan-kanan | x1.13 | 22.9 | 0.8 | 0.6 | 0.44 (f672) | ease-in-out smoothstep (v=6t(1-t)) (0.26) |
| 7 | 704-740 | 1.23 | push-in | x2.64 | -0.8 | -2.2 | -5.0 | 1.92 (f730) | ease-out kuad (v=2(1-t)) (0.38) |
| 7 | 741-755 | 0.50 | pull-out | x0.84 | -4.8 | 1.3 | -1.5 | 0.48 (f742) | ease-out kuad (v=2(1-t)) (0.27) |
| 7 | 787-815 | 0.97 | diam | x1.05 | -0.3 | 0.2 | 0.1 | - | - |
| 7 | 840-857 | 0.60 | diam | x0.99 | -1.2 | 0.1 | 0.0 | - | - |
| 8 | 882-909 | 0.93 | diam | x0.95 | 2.2 | -0.3 | -0.9 | - | - |
| 9 | 917-975 | 1.97 | diam | x1.08 | 3.2 | 0.3 | 2.9 | - | - |
| 9 | 976-994 | 0.63 | push-in | x1.08 | 2.5 | 0.8 | 3.8 | 0.14 (f986) | linear (konstan) (0.13) |
| 9 | 995-1041 | 1.57 | diam | x1.09 | 0.2 | 0.4 | 1.2 | - | - |
| 9 | 1047-1065 | 0.63 | diam | x0.96 | 0.9 | -1.1 | -0.2 | - | - |
| 9 | 1066-1083 | 0.60 | pull-out | x0.91 | 1.9 | -0.8 | -0.6 | 0.19 (f1073) | linear (konstan) (0.22) |
| 9 | 1084-1131 | 1.60 | diam | x1.04 | 0.6 | -0.8 | -0.8 | - | - |
| 9 | 1132-1143 | 0.40 | push-in | x1.17 | 0.5 | -4.6 | -1.5 | 0.59 (f1141) | ease-in kuad (v=2t) (0.24) |
| 10 | 1198-1210 | 0.43 | pull-out | x0.68 | 7.2 | 6.3 | 1.4 | 2.15 (f1198) | ease-out kuad (v=2(1-t)) (0.07) |
| 10 | 1252-1269 | 0.60 | push-in | x1.35 | -0.3 | 0.8 | -2.3 | 1.55 (f1252) | ease-out kubik (v=3(1-t)^2) (0.06) |
| 10 | 1270-1287 | 0.60 | diam | x1.03 | 0.3 | 0.1 | -0.5 | - | - |
| 11 | 1307-1377 | 2.37 | push-in | x5.86 | -36.0 | -32.2 | 15.5 | 0.93 (f1319) | ease-in-out smoothstep (v=6t(1-t)) (0.28) |
| 12 | 1402-1471 | 2.33 | diam | x1.07 | 0.5 | 3.5 | -3.0 | - | - |
| 12 | 1483-1515 | 1.10 | diam | x1.05 | -0.3 | 1.3 | -0.2 | - | - |
| 12 | 1516-1528 | 0.43 | tilt-atas | x1.04 | 0.9 | 5.9 | -0.5 | 0.21 (f1525) | ease-in kuad (v=2t) (0.27) |
| 12 | 1562-1585 | 0.80 | pull-out | x0.57 | 10.3 | 0.6 | -0.7 | 1.78 (f1562) | ease-out kubik (v=3(1-t)^2) (0.09) |
| 12 | 1602-1639 | 1.27 | diam | x1.02 | 0.0 | 0.9 | 0.0 | - | - |
| 12 | 1640-1666 | 0.90 | push-in | x2.07 | -8.3 | -1.1 | -0.5 | 1.32 (f1653) | ease-in-out sinus (v=sin(pi t)) (0.04) |
| 12 | 1667-1715 | 1.63 | diam | x1.08 | 0.1 | 3.8 | 0.9 | - | - |
| 13 | 1724-1783 | 2.00 | tilt-atas | x0.71 | 1.0 | 42.9 | -5.2 | 0.37 (f1729) | ease-out kuad (v=2(1-t)) (0.13) |
| 13 | 1791-1844 | 1.80 | push-in | x1.43 | -12.0 | -1.3 | 3.2 | 0.26 (f1836) | linear (konstan) (0.27) |
| 13 | 1845-1878 | 1.13 | pan-kanan | x1.18 | 18.2 | 9.7 | 2.5 | 0.24 (f1854) | ease-in-out smoothstep (v=6t(1-t)) (0.22) |
| 13 | 1879-1925 | 1.57 | push-in | x1.56 | 0.6 | 10.5 | -0.8 | 0.38 (f1911) | ease-in-out smoothstep (v=6t(1-t)) (0.22) |
| 13 | 1933-1951 | 0.63 | pull-out | x0.56 | -0.6 | -3.2 | -0.2 | 2.13 (f1938) | ease-out kuad (v=2(1-t)) (0.23) |

**Bentuk easing**: dari 28 segmen >= 8 f: ease-in-out smoothstep 7, ease-out kuad (v=2(1-t)) 6, linear 5, ease-out kubik 3, ease-in-out sinus 3, ease-in kuad 3, ease-in kubik 1. Resep: 'hold lalu push' -> push sinus x2,7-4,3 dalam 0,7-1,3 s dengan puncak 2,0-2,3 ln/dtk (f272-309, f411-432). Build-up lambat -> ease-in kubik x4,0 dalam 2,2 s, puncak 2,7 ln/dtk di AKHIR (f115-181), lalu pindah ke top-down. Reveal mundur -> ease-out kubik x0,57 dalam 0,8 s, puncak 1,8 ln/dtk di awal (f1562-1585). Pan-kiri/pan-kanan -> smoothstep dengan puncak 1,6-1,9 lebar/dtk (f61-81).

## C. AKSI / ANIMASI KARAKTER

Tokoh stik berkepala bulat; tiap tokoh punya warna kepala/topi sendiri; tanpa lip-sync (VO). Kejadian per waktu:
- f0-60: penjaga menyapu strip pink; anticipation: roller diangkat f15 (tahan ±10 f) lalu sapuan turun f30; kembali tegak.
- f180-215: ilmuwan menuang kaleng merah; aliran cat merah menjadi pusaran pink f215-241 (simulasi fluida stylized, 26 f).
- f497-558: napi berjalan masuk sel 26 f, pintu menutup/membuka dalam 1 s ('15 menit' tertekan jadi ±0,5 s).
- f762-774: retakan lantai merah menyebar 12 f setelah 'lbs' (onset kata f755, jeda 7-8 f); f796-812: urat merah tumbuh ke luar dari tubuh 16 f, aksi menyusul kata 'of tattoos' (f788) 8-10 f.
- f1038-1046: bantingan tangan terjadi 6 f setelah kata 'down in' (f1038); punch satu frame (pd 0,117) = kamera kecil bergetar 1 f.
- f1155-1167: penjaga & napi dilempar ke atas (stretch & spin), kamera tilt-up lalu cut menembus atap.
- f1470-1500: napi mondar-mandir, langkah ±12-14 f (kaki karet, lutut menekuk besar), ekspresi: bosan -> gelisah -> marah (f1515: gigi terkatup).
- f1546-1553: ledakan bangku: burst radial putih + serpihan ±40 partikel + garis kecepatan, 5 f setelah kata 'bench' (f1541); kamera pull-out x0.57 (f1562-1585).
- f1938: urat merah + vinyet merah overlay (tumbuh 8 f); kata 'opposite' onset f1938 = serentak.
- Tanpa lip-sync (VO). Hold-pose: 17,5% frame hampir beku penuh (selisih piksel < 0,006), 4,6% dengan residual kamera-terkompensasi < 0,5% area; shot paling diam: kafetaria f347-410 (15% frame), shot gulat (10,8%), shot pembuka (9,9%).

**Kontinuitas gerak**: hold lebih banyak dari Job: 17,5% frame hampir beku (selisih piksel mentah < 0,006), 34,3% < 0,01; setelah kompensasi kamera, 4,6% frame punya area residu < 0,5% layar (12,4% < 1%). Median area residu 4,5% layar. Shot paling diam: kafetaria f347-410 (karakter mengunyah/menggeleng kecil, 15% frame beku), gulat f917-1167 (10,8%), pembuka f0-110 (9,9%). Siklus langkah (estimasi visual, strip f661-691 dan f1470-1500): ±12-14 f/langkah, kaki karet dengan lutut menekuk; napi berjalan masuk 26 f. Kerumunan: 3 penjaga + 1 napi berjalan serempak (f661-700). Squash/stretch: lontaran f1155-1167 dan bangku robek f1546; secondary motion: bayangan jendela, serpihan, syal merajut bertambah panjang. Hubungan dengan narasi: aksi MENYUSUL kata kunci 5-10 f (0,17-0,33 s): retakan 7-8 f setelah '300 lbs', urat merah 8-10 f setelah 'of tattoos', bantingan 6 f setelah 'down in', ledakan bangku 5 f setelah 'bench'; serentak pada 'opposite' (urat merah f1938 = kata f1938). Shot berganti pada tahanan (dissolve) tidak disinkronkan ke batas kata.

## D. CAHAYA & WARNA

Luminans = Y' (Rec.601, 0-1, ruang gamma) pada resolusi 180x320. "Sorot" = 10% piksel terterang tiap frame; "luar" = 90% sisanya. Rasio sorot:latar = rata-rata sorot / rata-rata luar. R/B = rasio kanal merah terhadap biru (>1 hangat, <1 dingin) di sorot dan di luar. Vinyet = luminans sudut (4 pojok) / pusat.

| shot | dur | L rata | p5 / p50 / p95 | >0,8 % (maks) | >0,5 % (maks) | sorot:latar | luar/dalam | pusat sorot (x,y) | vinyet | R/B sorot vs luar | sat | catatan |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 3.70 | 0.328 | 0.20 / 0.30 / 0.61 | 1.9 (2.9) | 11.7 (16.0) | 2.28 | 0.44 | 0.58, 0.56 | 0.65 | 0.89 vs 0.52 | 0.47 | Berkas cahaya diagonal dari jendela atas-kanan sebagai kerucut volumetrik (±12% layar), bayangan teal-gelap; sorot paling fokus di video ini (L 0,33). |
| 2 | 4.47 | 0.522 | 0.20 / 0.50 / 0.95 | 15.8 (29.4) | 46.3 (66.0) | 2.00 | 0.50 | 0.53, 0.51 | 0.73 | 1.03 vs 1.03 | 0.26 | Cahaya bengkel kuning hangat + biru; top-down mangkuk di bawah lampu meja. |
| 3 | 3.20 | 0.548 | 0.17 / 0.52 / 0.87 | 10.8 (20.2) | 59.4 (72.6) | 1.70 | 0.59 | 0.52, 0.40 | 0.82 | 1.05 vs 1.30 | 0.44 | Pink magenta jenuh dengan lampu plafon putih; datar. |
| 4 | 3.77 | 0.619 | 0.31 / 0.62 / 0.91 | 16.4 (17.8) | 74.9 (83.5) | 1.57 | 0.64 | 0.55, 0.63 | 0.88 | 0.99 vs 0.72 | 0.28 |  |
| 5 | 5.23 | 0.565 | 0.19 / 0.57 / 0.93 | 20.3 (23.4) | 55.7 (72.7) | 1.79 | 0.56 | 0.41, 0.62 | 0.99 | 1.03 vs 0.74 | 0.33 |  |
| 6 | 1.67 | 0.488 | 0.18 / 0.46 / 0.83 | 7.1 (10.0) | 41.7 (59.2) | 1.96 | 0.51 | 0.51, 0.62 | 1.05 | 0.95 vs 0.62 | 0.38 |  |
| 7 | 6.70 | 0.522 | 0.23 / 0.52 / 0.77 | 7.8 (30.0) | 57.2 (80.9) | 1.64 | 0.62 | 0.47, 0.54 | 0.76 | 1.16 vs 1.18 | 0.39 |  |
| 8 | 1.83 | 0.548 | 0.21 / 0.53 / 0.90 | 18.6 (24.5) | 51.9 (58.1) | 1.79 | 0.56 | 0.49, 0.65 | 1.14 | 1.03 vs 0.75 | 0.30 |  |
| 9 | 8.37 | 0.476 | 0.13 / 0.45 / 0.95 | 9.2 (38.9) | 43.0 (90.5) | 2.16 | 0.47 | 0.45, 0.57 | 0.88 | 0.98 vs 0.67 | 0.35 | Sinar matahari keras melalui jendela tinggi menggaris-garis lantai (pola bayangan jendela), debu volumetrik; rasio 2,16. |
| 10 | 4.20 | 0.652 | 0.38 / 0.64 / 0.93 | 23.8 (40.5) | 71.9 (95.0) | 1.51 | 0.67 | 0.50, 0.43 | 0.84 | 1.17 vs 1.15 | 0.36 |  |
| 11 | 3.40 | 0.387 | 0.07 / 0.39 / 0.78 | 6.5 (14.8) | 34.8 (66.5) | 2.50 | 0.43 | 0.58, 0.58 | 0.74 | 1.05 vs 0.82 | 0.51 | Malam: biru tua (p5 0,069) dengan lampu meja oranye + layar monitor pink sebagai sorot kecil; rasio 2,5. |
| 12 | 10.80 | 0.526 | 0.24 / 0.53 / 0.79 | 5.4 (15.6) | 58.4 (89.1) | 1.64 | 0.62 | 0.50, 0.42 | 0.73 | 1.06 vs 1.11 | 0.42 | Sel pink dengan 'cone' jendela dari kiri atas (f1440-1500), bayangan napi raksasa di dinding (f1515-1545). |
| 13 | 7.90 | 0.636 | 0.35 / 0.66 / 0.87 | 11.9 (21.2) | 83.8 (94.1) | 1.45 | 0.69 | 0.51, 0.50 | 0.76 | 1.07 vs 1.24 | 0.30 |  |

### D1. Ringkasan seluruh frame

| besaran | nilai |
|---|---|
| frame dengan L rata < 0,25 / 0,25-0,5 / > 0,5 | 0.2% / 36.4% / 63.4% |
| L rata-rata / median / simpangan baku antar frame | 0.531 / 0.551 / 0.095 |
| persentil rata-rata p5 / p50 / p95 | 0.228 / 0.524 / 0.854 (p95/p5 = 6.0) |
| luas piksel > 0,8 : rata-rata / maks satu frame | 11.2% / 40.5% |
| luas piksel > 0,5 : rata-rata / maks satu frame | 55.7% / 95.0% |
| rasio sorot:latar rata-rata / median | 1.81 / 1.74 |
| luminans luar sorot / dalam sorot | 0.57 |
| vinyet (sudut/pusat) | 0.81 |
| saturasi HSV rata-rata | 0.367 |

**Penilaian: sama seperti 05 - high-key menyebar, bukan fokus-tunggal.** 63,4% frame L rata > 0,5; hanya 0,2% < 0,25 dan 9,7% < 0,4; luas > 0,5 rata-rata 55,7% layar; sorot:latar 1,81 (rasio >= 3: 1,3% frame; >= 2: 25,3%); luar/dalam 0,57; vinyet sudut 0,81x pusat (27% frame < 0,7); pusat sorot median x=0,49, y=0,52 dan 90% frame di kotak tengah 40%x40%. L antar-shot lebih stabil (simpangan baku 0,095) dibanding Job (0,128).

Fokus visual dibuat oleh: (1) warna jenuh blok pink/biru dan kontur hitam tokoh (sat 0,37), (2) kontras palet (pink sel vs biru lorong; R/B sorot vs luar 1,0-1,3), (3) kamera push pada subjek (x2,7-5,9), (4) beberapa sorot nyata: berkas jendela diagonal di shot 1 (kerucut volumetrik ±12% layar, L 0,33, rasio 2,28), sinar matahari keras menembus jendela tinggi dengan pola bayangan & debu (shot 9; rasio 2,16; luas > 0,8 maks 38,9%), sel pink dengan kerucut jendela kiri-atas dan bayangan napi raksasa di dinding (f1440-1545), bilik malam biru tua dengan lampu meja oranye + layar monitor pink (shot 11: L 0,39, p5 0,069 = frame terendah; rasio 2,50; sat 0,51).

Arah cahaya: ambient atas (lampu plafon putih) hampir di semua adegan; matahari samping-atas pada kafetaria; belakang/jendela di sel; bayangan jatuh: keras-bercel, bayangan jendela panjang di lantai kafetaria dan bayangan raksasa di dinding sel (f1515-1545); pantulan: lantai sel pink/lantai kafetaria putih memantul (L di sudut tak turun). Bloom: radial putih f1546-1553 (radius ±40% lebar) saat bangku meledak; selain itu glow ringan di lampu.

**Bandingkan dengan "satu sumber dominan + sisa redup"**: target L 0,18-0,28, sorot:latar >= 4-6, luas > 0,5 <= 12%, luar/dalam <= 0,25. Referensi: L 0,53, rasio 1,8, luas > 0,5 55,7%, luar/dalam 0,57 -> ±2x terlalu terang & 2-3x terlalu datar; paling mendekati shot 11 malam (rasio 2,50, L 0,39), shot 1 (2,28, 0,33), shot 9 (2,16). Hanya 1,3% frame mencapai rasio >= 3 (maks 3,93).

## E. EFEK & GRAFIS

**Subtitle** (diukur dari mask teks putih berkontur hitam, seluruh frame): 176 pergantian teks, 2.70 kata-blok/dtk; durasi blok median 11.0 f (0.37 s), rata-rata 11.1 f, persentil 10/90 = 4 / 18 f.

- **Subtitle** (sama dengan 05): tengah x=50%, baris tunggal y ≈ 70,4% tinggi (atas y=883, dasar y=921 dari 1280; tinggi huruf besar ≈ 37 px); lebar blok median 160 px (22% lebar), p90 311 px, maks 552 px; 1 kata 34% (≤130 px), 2-3 kata 66%; 11% blok >= 300 px (misal 'the first coat', 'the whole thing', 'pull him out'). Font tebal geometris putih + kontur hitam 4-5 px; tidak ada animasi (ganti keras 1 f); tidak ada penekanan warna/ukuran; selalu tampil.
- **Teks/kartu**: poster resep P-618 'BAKER-MILLER PINK / 1 PINT RED + 1 GALLON WHITE / EXACTLY!' (f75-110), swatch P-618 (f300-340), papan 'POD C', 'C-4', stopwatch.
- **Retakan**: retakan lantai merah muncul f762-774 (12 f, menyebar dari kaki), urat merah menumbuh dari tubuh f796-812 (16 f) lalu serpihan dinding f840-856; overlay urat merah + vinyet merah lagi di f1938-1956 (8 f muncul, tahan 18 f).
- **Partikel**: serpihan balok bata ±40 partikel + garis kecepatan + burst radial putih f1546-1553; debu volumetrik di kafetaria f917-1150; tetesan cat/percikan f0-15, f180-241; serpihan pink melayang f1650-1715.
- **Flash**: burst putih ±3 f pada f1546-1548 (bangku robek); tidak ada flash lain.
- **Goyang**: tidak ada shake periodik; punch 1 f pada f1044 (bantingan); ledakan f1546-1553.
- **Color grading**: dua palet: magenta pink jenuh (sel, sat 0,37) vs biru-teal-putih (lorong) + siang hijau (aerial f1168-1293, L 0,65 tertinggi) + malam biru (f1294-1395). Perubahan palet = alat narasi. Tanpa grain.
- **DOF/blur**: blur ringan di latar saat dissolve pertama (f111-120) dan blur dorong di aerial; tidak ada DOF latar kuat.
- **Motion blur**: kecil: Laplacian median ±1535 (diam) -> 1312 (1,5-3 ln/dtk) -> 937 (>3 ln/dtk); blur hanya pada puncak push dan tilt cepat (f1155-1175).

## F. RESEP (aturan berangka)

1. Transisi antar-adegan = cross-dissolve 9-13 f (median 10 f, 0,33 dtk) di atas kamera yang hampir diam; 2 pengecualian match-cut gerak (kamera naik menembus atap 13 f; zoom-through monitor 8 f) tanpa dissolve.
2. Dissolve memakai jangkar warna: pink -> pink (pusaran cat -> dinding sel; pintu sel -> sel), biru -> biru; saat pindah palet (pink <-> biru) beri dissolve terpanjang 12-13 f dan pertahankan posisi kepala bulat di tengah.
3. Durasi shot memanjang menuju akhir: median 4,2 s; paruh awal rata-rata 3,7 s, paruh akhir 6,2 s; shot terakhir 7,9-10,8 s untuk klimaks; shot terpendek 1,7 s untuk detail prosedural (stopwatch); tidak ada shot < 1,6 s.
4. Kamera: 40% frame diam (hold 0,6-2,4 s), lalu push cepat: x2,7-4,3 dalam 0,7-1,3 s, easing sinus/smoothstep, puncak 2,0-2,3 ln/dtk (f272-309, f411-432), mendarat di wajah/benda pada frame terakhir.
5. Build-up sebelum klimaks: push lambat ease-in kubik x4,0 dalam 2,2 s (puncak 2,7 ln/dtk di akhir) lalu berganti shot (top-down) pada puncak kecepatan.
6. Aksi menyusul kata kunci 5-10 f (0,17-0,33 s): retakan +7 f, urat +8 f, bantingan +6 f, ledakan +5 f; letakkan benturan 5-6 f setelah onset kata.
7. Efek merah 'tumbuh': retakan 12 f, urat 16 f dari tubuh keluar; overlay merah + vinyet total 8 f muncul dan ditahan 18 f; warna latar pink dipertahankan (jangan ganti palet).
8. Benturan: punch 1 f + tahan pose 6 f; ledakan: burst radial putih 8 f (radius 40% lebar) + ±40 serpihan (estimasi) + garis kecepatan sambil kamera pull-out x0,57 dalam 0,8 s ease-out kubik (puncak 1,8 ln/dtk di awal).
9. Pergeseran siang -> malam: dissolve 12 f + garis bayangan silang gelap; turunkan L dari 0,65 -> 0,39 dan p5 -> 0,07, tambah satu sumber oranye hangat kecil (lampu meja) dan satu layar pink kecil sebagai sorot.
10. Kamera mengikuti turun dengan roll: push x5,9 + roll +15,5 derajat + pan 36% + tilt-bawah 32% dalam 2,4 s (puncak 0,93 ln/dtk di f1319) untuk 'jatuh' ke bilik malam.
11. Match-cut gerak: kamera tilt-up/naik 13 f (f1155-1167) lalu cut keras ke tekstur atap/udara di frame berikutnya; perubahan skala dari interior ke aerial disamarkan oleh gerak vertikal puncak (selisih piksel 0,29).
12. Zoom-through layar: push ke monitor kecil selama 8 f sampai layar menutup 100% frame, cut ke isi layar (sel pink) pada f berikut.
13. Cahaya: ambient high-key (L 0,53; 63% frame > 0,5) dengan 1 kerucut jendela diagonal untuk fokus awal (12% layar, L 0,33) dan 1 shot malam (L 0,39, p5 0,07); untuk fokus lebih ketat pakai L 0,2-0,3, sorot:latar >= 4 (referensi 1,8), vinyet <= 0,5 (referensi 0,81).
14. Subtitle: sama dengan 05: putih + kontur hitam 4-5 px, font tebal 56 px, y=70% tinggi, tengah, 1-3 kata, 2,7 blok/dtk (median 11 f), ganti keras 1 f, tanpa penekanan.
15. Hold pose 17% frame (selisih piksel < 0,006) ketika menyampaikan fakta (kafetaria, lorong); tambahkan gerak mikro (mengunyah, menggeleng ±1,5 f) bila hold > 1 s agar tidak mati.

---
Catatan metode: kamera diestimasi dari LK optical-flow (<=300 fitur, 180x320) + RANSAC similarity per pasangan frame; "zoom" mencakup dolly 3D (adegan 3D bukan zoom optik), parallax latar vs karakter membuat estimasi memakai gerak dominan (latar). Frame dalam dissolve dibuang. Data kurva per frame ada di JSON: `06-the-pink-prison-cell-experiment.json`.
