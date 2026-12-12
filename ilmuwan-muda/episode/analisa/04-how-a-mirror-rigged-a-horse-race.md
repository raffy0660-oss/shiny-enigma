# 04 - How a Mirror Rigged a Horse Race

Sumber: `How a Mirror Rigged a Horse Race.mp4` | 720x1280 | 30 fps | 1922 frame = 64,07 dtk | analisis semua frame (tanpa subsampling). Audio tidak dianalisis; narasi dari subtitle (186 kartu). Data mentah: `04-how-a-mirror-rigged-a-horse-race.json` (potongan, kurva kamera per frame, luminans per frame, residu gerak, kejadian subtitle).

Gaya: sama dengan video 03 (karakter stick-figure kepala bulat putih di dunia 3D bergaya kartun: papan kayu, loket, lintasan pacuan tanah oranye), tetapi lebih jenuh (saturasi 0,43) dan lebih "grafis": ada device visual cermin (iris lingkaran, zoom-through lensa). Palet: siang biru-oranye, senja ungu-oranye (1586-1736), interior merah-hijau (loket), interior ungu-biru malam (1751-1921).

Konvensi angka (sama dengan 03): zoom = faktor skala (>1 push-in); pan/tilt = pergeseran KONTEN dalam % lebar/tinggi layar (pan + = konten ke kanan = kamera pan kiri; tilt + = konten turun = kamera tilt naik); roll + = konten berputar searah jarum jam. "Diam ketat" = zoom <5%/dtk, pan/tilt <2%/dtk, roll <2 deg/dtk; "drift" = sampai 3x batas itu.

## RINGKASAN 8 TEMUAN

1. Ada 2 hard cut (1415-1417 flash-zoom 3 f; 1464 cut+whip 11 f) + 12 cross-dissolve (5-14 f, median 10) + 2 zoom-through lensa (22 f dan 9 f) + 4 iris lingkaran cermin (4-5 f) + 1 whip-pan (13 f) + 1 blur-pan (12 f) = 22 transisi; 11,9% frame berada dalam transisi.
2. 23 take: median 1,80 dtk, rata 2,79, min 0,50, maks 9,35; 26% < 1 dtk, 52% < 2 dtk. Terpendek berkelompok: iris cermin 0,50-0,78 dtk (3 take) dan reveal juri 0,52-0,92 (3 take). Setup 9,35 dtk di awal; payoff 5,95 dtk statis di akhir.
3. Pusat transisi jatuh median 2,75 frame dari onset kata terdekat; 95% (21/22) dalam +-5 f.
4. Kamera bergerak 57% waktu (drift 22%, diam ketat 20%); push 48% frame, pull 18%. Push tipikal 1,40x dalam 14,5 f (puncak 1,14 ln/dtk); zoom ekstrem 8,1x/24 f (1406-1429, puncak 7,1 ln/dtk) dan 8,1x/20 f (zoom-through lensa 1622-1641).
5. Whip/pan cepat: -83..-96% lebar dalam 24-32 f dengan puncak 140-200%/dtk, bentuk ease-in/ease-out kuadrat (bukan linear). Shake genggam 0 (amplitudo HF median 0,02%); getar/roll hanya pada gerak kuda (1679-1693 roll +8 deg) dan dampak palu.
6. Subtitle selalu ada (99,9% frame): 186 kartu, 10,3 f rata (0,34 dtk), 1-3 kata, nol jeda, tanpa animasi masuk, putih+outline hitam, pusat y 70%.
7. Cahaya: rata-rata luminans 0,46; hanya 3,0% frame < 0,25, 59,5% di 0,25-0,5, 37,5% > 0,5; rasio sorot:latar rata 2,28 (13% frame > 3). Fokus nyata: iris cermin (area 60% layar bernilai 0,47, di luar 0,05 = luar:dalam 0,10; vinyet 0,29) dan loket (L 0,27, p50 0,17, rasio 4,25, vinyet 0,42).
8. Aksi vs kata: 12 peristiwa terdata selisih -6..+6 f, median 0..+1; karakter benar-benar diam 32,7% frame (48,3% bila ambang 2%); ekspresi loket berganti 4x dalam 4 dtk (cemas -> menangis -> tertawa -> netral).

## A. SHOT & TRANSISI

Metode: selisih histogram HSV 8x4x8 + selisih piksel 90x160 tiap pasangan frame (1921 pasang), diperiksa visual (strip 12 frame berurutan per titik). Hard cut = satu-dua frame dengan lonjakan histogram 0,47-0,83 tanpa fade. Kolom "jumlah frame" = panjang run selisih-histogram > 0,10; fade sebenarnya +-1-2 frame lebih lebar. Perkiraan fade visual: T2 100-108 (9 f).

### A1. Transisi (22)

| # | frame | detik | jumlah frame | jenis | pembuat mulus |
|---|---|---|---|---|---|
| T1 | 44-56 | 1.47-1.90 | 13 | whip-pan (debu + pecahan) | pecahan celengan terbang searah pan; meja keluar kiri, lintasan masuk kanan |
| T2 | 99-109 | 3.30-3.67 | 11 | dissolve 9f | dua shot memakai horizon sama |
| T3 | 374-395 | 12.47-13.20 | 22 | zoom-through lensa + dissolve 22f | lingkaran lensa membesar mengisi layar, kota muncul di dalam lingkaran lalu lebur |
| T4 | 457-466 | 15.23-15.57 | 10 | dissolve 10f | jalan lurus ke tengah -> teman di tengah |
| T5 | 547-551 | 18.23-18.40 | 5 | iris-open lingkaran dari pusat cermin | bidang gelap + lingkaran kecil membesar dari tengah cermin, 4 frame |
| T6 | 568-572 | 18.93-19.10 | 5 | iris-close ke cermin | lingkaran mengecil ke tengah cermin, 5 frame |
| T7 | 592-595 | 19.73-19.87 | 4 | iris-open | sama persis (match-cut berulang), 4 frame |
| T8 | 607-610 | 20.23-20.37 | 4 | iris-close | sama persis, 4 frame |
| T9 | 658-667 | 21.93-22.27 | 10 | dissolve 10f | papan/kain besar -> papan skor tegak, vertikal sama |
| T10 | 816-826 | 27.20-27.57 | 11 | dissolve 11f | kepala dua tokoh memudar ke tribun, horizon di tinggi sama |
| T11 | 1046-1057 | 34.87-35.27 | 12 | dissolve 12f | kuda di pagar -> wajah hero, kepala jadi anchor |
| T12 | 1099-1105 | 36.63-36.87 | 7 | dissolve 7f | jendela -> ruang merah (ayun kamera) |
| T13 | 1176-1180 | 39.20-39.37 | 5 | dissolve/jump 5f | loncat waktu di loket |
| T14 | 1291-1302 | 43.03-43.43 | 12 | dissolve 12f | wajah petugas -> peti susu di lintasan, peti tepat di bawah wajah |
| T15 | 1396-1405 | 46.53-46.87 | 10 | dissolve 10f | kuda putih -> kuda balap |
| T16 | 1415-1417 | 47.17-47.27 | 3 | hard-cut / flash zoom 2f | dua frame close-up kuda lalu masuk boks juri |
| T17 | 1441-1446 | 48.03-48.23 | 6 | dissolve 6f | boks juri -> senja jalan |
| T18 | 1464-1474 | 48.80-49.17 | 11 | hard-cut + whip-pan 11f | motion blur horizontal |
| T19 | 1577-1585 | 52.57-52.87 | 9 | dissolve 9f | papan -> bukit ungu |
| T20 | 1622-1630 | 54.07-54.37 | 9 | zoom-through lensa 9f | lensa teman jadi pintu ke pacuan |
| T21 | 1661-1672 | 55.37-55.77 | 12 | blur-pan/dissolve 12f | blur horizontal kuda |
| T22 | 1737-1750 | 57.90-58.37 | 14 | dissolve 14f | kuda -> ruang taruhan |


Yang membuat mulus: (1) iris lingkaran: cermin besar di tengah layar -> lingkaran kecil membesar dari titik tengah cermin yang sama (match-cut posisi, 4-5 f), latar menggelap 100% (L 0,05) selama pantulan; dipakai 2x berpasangan dalam 3,2 dtk = ritme "race after race"; (2) zoom-through lensa: lingkaran kaca pembesar tepat di tengah layar membesar sampai mengisi layar (22 f dan 9 f), isi lingkaran = shot berikut, jadi tidak ada pemotongan; (3) dissolve dengan anchor sama (kepala di posisi sama, horizon sama, peti tepat di bawah wajah); (4) hard cut hanya saat kamera sedang zoom cepat 6-8x (1415-1417) atau whip blur (1464) sehingga mata tidak melihat tepi; (5) semua transisi jatuh pada onset kata (A3).

### A2. Tabel shot (take = antara dua transisi; durasi cut-ke-cut dari pusat transisi)

| no | frame (bersih) | mulai dtk | durasi cut-ke-cut dtk | skala | sudut | subjek / lokasi | kejadian |
|---|---|---|---|---|---|---|---|
| 1 | 0-43 | 0.00 | 1.67 | MS | eye | Hero (topi, dasi kupu-kupu) mengangkat palu, memecah celengan babi / meja kayu di pinggir lintasan | Palu naik 0-26 (tahan), antisipasi 27, pukul 28, ledakan pecahan 29-47; kamera pan kanan menyusul pecahan |
| 2 | 57-98 | 1.90 | 1.80 | WS->MS | low-eye | Kuda balap jauh -> kuda krem berjoki lewat pagar / lintasan tanah oranye | Whip-pan 44-56 (puncak 1,4 lebar/dtk) lalu dolly-in 2,8x pada kuda (70-98), debu |
| 3 | 110-373 | 3.67 | 9.35 | MS | eye->low | Ruang taruhan: 4 penonton menertawakan hero; hero duduk di bangku jendela / ruang taruhan kayu, papan skor | Orbit/push kecil 150-170 (karakter melintas foreground 158-165), lalu static 258-312 |
| 4 | 396-456 | 13.20 | 2.57 | WS | high | Jalan kota berdebu, mobil klasik, bukit / kota, jalan tanah | Tilt-down halus 1,5% (437-456), roll -1,7 deg |
| 5 | 467-546 | 15.57 | 2.92 | MS | eye | Teman bertopi jerami di bukit dengan cermin besar / padang bukit | Konten geser kanan 27% (kamera pan kiri) + push 1,16x 504-546 |
| 6 | 552-567 | 18.40 | 0.70 | circle MS | eye | Pantulan cermin: balapan, tribun, target merah / pantulan bundar di latar gelap | Pantulan bundar bergeser-kiri 14%; latar 100% gelap |
| 7 | 573-591 | 19.10 | 0.78 | MS | eye | Teman di cermin, kepala menoleh / bukit | static |
| 8 | 596-606 | 19.87 | 0.50 | circle MS | eye | Pantulan kedua: favorit menang / bundar | konten geser kiri 10% |
| 9 | 611-657 | 20.37 | 1.80 | MS | eye | Teman menutup cermin dengan kain, duduk / bukit | Static 612-620; pull-out 0,72x + konten kiri 28% 621-657 |
| 10 | 668-815 | 22.27 | 5.28 | MS | eye | Hero + 3 penonton di tong; penonton bertaruh; dua tokoh di jendela / ruang taruhan | Konten geser kiri 90% dalam 24 f (kamera pan kanan cepat, puncak 197%/dtk) 703-726; push 752-769 (1,28x); static 770-815 |
| 11 | 827-1045 | 27.57 | 7.68 | WS | low | Kuda favorit memimpin; kuda hero tertinggal; lapangan parkir / lintasan, tribun, pohon cemara | Push 827-889 (1,41x), pull + pan 890-951, push zoom 952-1004 (>6x) ke area parkir |
| 12 | 1058-1098 | 35.27 | 1.68 | MS | eye | Hero + teman di jendela memegang uang / ruang taruhan | Orbit pull+tilt 1058-1098 |
| 13 | 1106-1175 | 36.87 | 2.53 | MS | eye-high | Hero ke loket; petugas pucat berkeringat / loket hijau, merah | Konten kiri 26-41% (kamera pan kanan) 1099-1129; roll -4,3 deg |
| 14 | 1181-1290 | 39.37 | 3.95 | CU | eye | Petugas hijau (visor) berkeringat, uang menempel di wajah; botol susu di loket / loket hijau-merah | Kamera hampir diam; push 1,3x 1156-1175; static 1197-1250 |
| 15 | 1303-1395 | 43.43 | 3.47 | WS | low | Gerobak susu ditarik kuda putih, penonton di ujung / lintasan finish | Push 1,07x 1316-1333, push 1340-1395 (1,2x) |
| 16 | 1406-1414 | 46.87 | 0.52 | WS | low | Kuda-kuda balap / lintasan | Pendek 9 frame |
| 17 | 1418-1440 | 47.27 | 0.92 | WS->MS | low->eye | Zoom-in cepat ke boks juri: petugas hijau / boks juri bergaris merah | Zoom ~8x/24f (1406-1429), push puncak 7 ln/dtk |
| 18 | 1447-1463 | 48.23 | 0.85 | WS | low | Jalan kota senja / kota malam | Pull 0,8x + pan 1449-1463 |
| 19 | 1475-1576 | 49.17 | 3.73 | MS->CU | eye | Interior kantor telegram: meja, papan skor 'High Hat..' / kantor, dinding merah | Whip 1464-1474, push 2,5x 1479-1492, konten kiri 66-70% + tilt-up 1517-1544 |
| 20 | 1586-1621 | 52.87 | 1.50 | WS | eye->high | Bukit senja, teman memandang / bukit ungu-oranye | Blur diam |
| 21 | 1631-1660 | 54.37 | 1.35 | WS | low | Kuda nomor 9 muncul dari belakang / lintasan senja | Pull 1642-1660 (0,73x) |
| 22 | 1673-1736 | 55.77 | 2.57 | MS | low | Kuda krem sprint, joki melambai; jejak merah pada kaki / lintasan senja | Push 1,83x 1679-1693 + konten kiri 83% (1694-1721) |
| 23 | 1751-1921 | 58.37 | 5.95 | WS | eye | Ruang taruhan: papan menunjuk 'NINE', uang hujan / ruang taruhan malam | Static; push 1,14x awal; uang jatuh 1860-1895 |


Statistik durasi (23 take): median 1,80 dtk | rata 2,79 | min 0,50 (take 8) | maks 9,35 (take 3) | < 1 dtk: 6 take (26%) | < 2 dtk: 12 take (52%) | >= 5 dtk: 4 take (3 / 10 / 11 / 23).
Urutan durasi: 1,67 1,80 9,35 2,57 2,92 0,70 0,78 0,50 1,80 5,28 7,68 1,68 2,53 3,95 3,47 0,52 0,92 0,85 3,73 1,50 1,35 2,57 5,95. Paruh-1 rata 3,19 dtk; paruh-2 2,42 dtk; 5 take terakhir 3,02 (karena payoff 5,95). Ritme: bukan monoton memendek (kemiringan -0,02 dtk/shot) tetapi berombak: (i) setup panjang 9,35; (ii) montage cepat pada iris cermin (frame 547-610): 3 take 0,5-0,78 dtk diselingi take teman 0,78-1,8 dtk sebagai "penjelasan trik"; (iii) 0,52-0,92 pada reveal juri (1406-1463) menjelang pembeberan; (iv) dua take 1,5 dan 1,35 sebelum kuda sprint; (v) payoff statis 5,95 dtk (uang jatuh + kata "nobody's laughing anymore").

### A3. Penguncian transisi ke subtitle
Jarak pusat transisi ke onset kata terdekat: median 2,75 frame (rata |d| 2,8). Contoh: zoom-through lensa mulai 372 = 3 f sebelum "Well,"(375) dan dissolve ke jalan 388 = 1 f sebelum "the racetrack"(389); iris-open 547 = 1 f sebelum "Race"(548); iris-close 568 = 0 f dari "race,"(568); hard cut 1415 = 0 f dari "find out"(1415); zoom-through kedua 1620 = 1 f setelah "watched"(1619).

## B. KAMERA

Metode: sama dengan 03 (400 titik + LK + RANSAC similarity pada 360x640; kurva per frame di JSON). Catatan: take 6 dan 8 (pantulan bundar) memiliki bidang gelap statis; angka kamera di take itu mencerminkan gerak lingkaran/iris bukan kamera (abaikan). Take 11 (lintasan) mencatat zoom 15,8x karena zoom-in ekstrem ke area parkir jauh (952-1004), sebagian adalah perubahan skala parallax objek jauh.

### B1. Gerakan per take

| no | diam ketat % | drift halus % | bergerak % | zoom total (x) | pan total % lebar | tilt total % tinggi | roll total ° | puncak zoom ln/dtk | puncak pan %/dtk | puncak tilt %/dtk | karakter diam % frame | resid median |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 5 | 76 | 19 | 1.02 | -14 | +1 | -1.2 | 0.57 | 103 | 15 | 48 | 0.014 |
| 2 | 2 | 12 | 85 | 4.18 | -25 | -3 | -0.1 | 2.10 | 68 | 13 | 71 | 0.001 |
| 3 | 48 | 17 | 35 | 3.64 | +17 | +10 | -4.9 | 2.31 | 42 | 32 | 54 | 0.008 |
| 4 | 0 | 90 | 10 | 0.94 | +3 | +0 | -5.5 | 0.36 | 2 | 5 | 30 | 0.016 |
| 5 | 27 | 28 | 46 | 1.35 | +39 | +2 | +8.2 | 0.44 | 87 | 6 | 14 | 0.034 |
| 6 | 0 | 0 | 100 | 1.04 | -15 | -0 | +0.6 | 1.05 | 34 | 6 | 0 | 0.054 |
| 7 | 89 | 6 | 6 | 0.98 | +0 | +0 | +0.1 | 1.28 | 14 | 8 | 33 | 0.027 |
| 8 | 0 | 0 | 100 | 1.04 | -12 | -0 | +0.4 | 1.39 | 48 | 8 | 0 | 0.056 |
| 9 | 22 | 9 | 70 | 0.72 | -28 | -1 | -0.9 | 0.46 | 38 | 8 | 35 | 0.031 |
| 10 | 39 | 23 | 38 | 2.15 | -103 | +13 | +5.7 | 0.72 | 197 | 25 | 22 | 0.025 |
| 11 | 10 | 8 | 82 | 15.82 | +8 | +7 | -2.0 | 2.46 | 77 | 26 | 41 | 0.019 |
| 12 | 0 | 2 | 98 | 0.60 | +15 | -12 | -3.7 | 0.92 | 66 | 17 | 28 | 0.018 |
| 13 | 0 | 7 | 93 | 1.39 | -119 | +3 | -13.8 | 1.42 | 166 | 10 | 22 | 0.047 |
| 14 | 8 | 47 | 45 | 1.23 | -26 | -11 | -4.4 | 0.23 | 60 | 33 | 33 | 0.019 |
| 15 | 0 | 25 | 75 | 2.00 | +12 | +5 | +0.9 | 1.54 | 59 | 24 | 67 | 0.006 |
| 16 | 0 | 88 | 12 | 1.03 | +0 | +0 | -0.1 | 0.38 | 0 | 0 | 75 | 0.007 |
| 17 | 0 | 0 | 100 | 6.02 | +4 | +6 | +4.4 | 6.97 | 32 | 36 | 14 | 0.076 |
| 18 | 0 | 0 | 100 | 0.72 | +13 | -2 | -1.0 | 0.78 | 70 | 11 | 0 | 0.048 |
| 19 | 4 | 8 | 88 | 1.61 | -150 | -8 | -10.4 | 2.25 | 203 | 66 | 28 | 0.029 |
| 20 | 0 | 11 | 89 | 5.74 | +31 | +4 | +1.9 | 2.17 | 51 | 13 | 0 | 0.043 |
| 21 | 0 | 0 | 100 | 1.78 | +3 | +9 | +14.0 | 3.60 | 136 | 63 | 0 | 0.177 |
| 22 | 0 | 2 | 98 | 1.30 | -124 | +1 | +4.1 | 2.77 | 190 | 26 | 0 | 0.140 |
| 23 | 46 | 39 | 15 | 1.36 | +3 | +1 | +1.1 | 0.23 | 6 | 7 | 18 | 0.027 |


### B2. Gerakan utama dan bentuk easing

| frame | dtk | gerak | besar | durasi | puncak | bentuk (fungsi) | catatan |
|---|---|---|---|---|---|---|---|
| 38-69 | 1,27-2,30 | whip-pan (meja -> lintasan) | konten -83% lebar | 32 f | 1,42 lebar/dtk di 29% | ease-out kuadrat: P=1-(1-t)^2 (RMSE 0,07 vs linear 0,17) | mulai 4 f SEBELUM "on the"(42); pecahan celengan terbang searah pan |
| 70-98 | 2,33-3,27 | dolly-in ke kuda krem | 2,8x | 29 f | 2,1 ln/dtk | ease-out | debu naik; mulai ~4 f setelah "horse"(66) |
| 153-170 | 5,10-5,67 | push-in ke kerumunan | 2,09x | 18 f | 1,69 ln/dtk di 47% | ease-in-out kuadrat (RMSE 0,047 vs 0,053) | karakter melintas foreground 158-165 |
| 372-395 | 12,4-13,2 | zoom-through lensa | > 6x (lingkaran mengisi layar) | 24 f | - | linear (iris) + dissolve | match-cut ke jalan |
| 703-726 | 23,4-24,2 | whip-pan ke dua tokoh | konten -90% | 24 f | 2,04 lebar/dtk di 65% | ease-in kuadrat: P=t^2 | "bet."(734) menunggu pan selesai 726 |
| 827-889 | 27,6-29,7 | push + tilt ke kuda favorit | 1,45x | 63 f | 0,5 ln/dtk di 8% | ease-out kuadrat (settle lambat) | pasca-dissolve 816-826 |
| 952-1004 | 31,7-33,5 | zoom ke lintasan kosong jauh -> parkir | ~7x (mungkin lebih) | 53 f | 2,6 ln/dtk di 31% | ease-in-out kuadrat | "far behind, practically in the parking lot" |
| 1406-1429 | 46,9-47,7 | zoom cepat ke boks juri | 8,1x | 24 f | 7,1 ln/dtk (x1,27 per frame) di 61% | ease-in kuadrat (RMSE 0,133 vs 0,206) | setelah hard-cut 1415-1417 |
| 1479-1492 | 49,3-49,8 | push ke meja telegram | 2,56x | 14 f | 2,3 ln/dtk | linear | roll -6,8 deg |
| 1517-1544 | 50,6-51,5 | konten kiri 66-70% + tilt-up | -136% (dua segmen) | 28 f | 2,0 lebar/dtk | linear | menelusuri papan skor "High Hat..." |
| 1593-1621 | 53,1-54,1 | zoom ke wajah/lensa teman | 5,9x | 29 f | 2,2 ln/dtk | linear | menuju zoom-through |
| 1622-1641 | 54,1-54,7 | zoom-through lensa ke pacuan | 8,07x | 20 f | 7,0 ln/dtk di 16% | ease-out kuadrat | roll +11 deg selama zoom |
| 1679-1693 | 56,0-56,5 | push + roll ke kuda sprint | 1,83x, roll +8 deg | 15 f | 2,8 ln/dtk | - | getar kuda |
| 1694-1721 | 56,5-57,4 | konten kiri 96% (ikuti kuda) | -96% | 28 f | 1,91 lebar/dtk di 78% | ease-in kuadrat | motion blur horizontal |
| 1750-1774 | 58,3-59,1 | push halus pasca-dissolve | 1,15x | 25 f | 0,23 ln/dtk di 8% | ease-out | settle ruang akhir |

Statistik gerak (frame valid, 88% total): push 48% | pull 18% | pan 59% | tilt 45% | roll > 2 deg/dtk 31% | diam ketat 20,5% | drift 22,4% | bergerak jelas 57,1%.
Push (26 segmen >= 8 f, zoom > 1,08): median 1,40x, 14,5 frame, puncak median 1,14 ln/dtk, maks 6,97 ln/dtk. Pull (14 segmen): median 0,78x (= 1,28x mundur), 14,5 frame, puncak median 0,97 ln/dtk. Pan (30 segmen > 8% lebar): median 19% lebar dalam 14 f, puncak median 63%/dtk, maks 197%/dtk.
Roll: median |roll kumulatif 0,5 dtk| 0,34 deg, p95 5,5 deg, maks 10,8 deg (1680, kuda sprint). Tilt/roll tipikal pada iris: 0.
Shake: amplitudo HF median 0,02% layar, p95 0,42%; di atas 1%: 596/611-612 (iris), 1421-1423 (zoom juri), 1631-1634 dan 1648-1704 (kuda, roll +-3-8 deg, ~6-7 f per siklus = goyang langkah kuda), selain itu nol. Tidak ada shake genggam.
Parallax: lintasan 3D: tribun/pagar/horizon bergeser berbeda terhadap kuda saat dolly (827-889), karakter ruang taruhan berpindah terhadap papan skor saat orbit kecil (150-170, 1058-1098).
Motion blur: whip pan 1464-1474 (garis horizontal pada jendela dan papan), pan kuda 1661-1690 (latar bukit kabur horizontal; blur ~0,5 x perpindahan per frame = 3% lebar pada 190%/dtk = 22 px), zoom 1406-1429 (radial). Debu/sprite blur pada kuda 840-880 ringan.

## C. AKSI / ANIMASI KARAKTER

Lip-sync: tidak ada sinkron fonem; mulut karakter terbuka/tertutup menurut ekspresi (tawa, "O", seringai). Narator di luar layar. Tokoh utama (hero berkostum mint + dasi kupu-kupu merah) hampir selalu deadpan: alis datar, mata setengah tertutup, senyum miring tipis, ekspresi ganti pose-ke-pose (hero: smug -> mata bulat kecil "tengkorak" kaget pada 808-815, 'In the'). Pose tahan lama; gerak berulang pendek.

Per adegan (frame -> detik, kata subtitle, aksi):

1. Take 1 (0-43; 0-1,4 dtk) "He bet his savings on the slowest horse race": hero berdiri di meja, palu terangkat di tangan kanan, babi pink di kanan; pose tahan 0-26 (27 f = 0,9 dtk, hanya goyang 1-2 px dan kedip pada 8 dan 14); ANTISIPASI: palu naik lebih tinggi pada 27 (2 f setelah "savings"(25)); PUKUL 28 (babi retak pada 28); LEDAKAN pecahan 29-47 (kepingan pink + kertas + koin ke atas-kanan, 18 f), hero tetap diam tanpa reaksi -> komedi deadpan. Babi pecah menjadi awan pecahan pada 29-30 (tanpa squash/stretch, langsung ledakan partikel). Kamera pan kanan (whip 44-56) menyusul pecahan.
2. Take 2 (57-98; 1,9-3,3 dtk) "slowest horse in the race.": lintasan: 8 kuda jauh berlari ke kanan (debu, bayangan panjang kiri-bawah), dolly-in 2,8x ke kuda krem berjoki di balik pagar berhias 70-98; kuda hanya bob 6-7 f/siklus; "race." (80) tepat saat kuda krem memasuki tengah layar (0 f).
3. Take 3 (110-373; 3,7-12,4 dtk, 8,8 dtk) "The whole betting room is laughing at him because all day long he hasn't bet a single dollar. He just sits by the window, smiling, because he has a mirror.": 4 penonton tertawa (mulut terbuka lebar bergantian, tubuh membungkuk 6-8 f/siklus; konfeti kertas di lantai); kamera push + orbit 150-170 (2,09x) melewati orang tertawa (foreground-wipe 158-165). 171-234: hero duduk di bangku jendela, uang kertas melayang jatuh (218-234, "dollar."), hero deadpan menahan 60 f; 235-300: jendela, hero kedip, senyum tipis; 307-320 "mirror.": hero mengangkat tangan (313) membawa benda kecil (cermin/lensa) = aksi 6 f setelah kata; 321-374 "Wait, what's a mirror going to do?": pria bermisai dengan rokok memutar kepala, alis naik, bertanya (2 pose, mulut membentuk "o"); tahan 258-312 (kamera diam 55 f).
4. Take 4 (396-456; 13,2-15,2 dtk) "the racetrack is right over the hill from town, and": zoom-through lensa 372-395 membuka ke jalan kota dari atas; 2 mobil klasik bergerak, kamera tilt-down halus 1,5% + roll -1,7 deg.
5. Take 5 (467-546; 15,5-18,2 dtk) "his buddy is up on that hill with the biggest mirror he could find.": teman bertopi jerami: topi lepas-pasang di kepala 466-500 (menggantung di tepi kanan), mata membulat 480 lalu mata senyum tertutup melengkung 505-530; cermin besar bingkai emas di tripod; kamera konten +27% ke kanan + push 1,16x.
6. Iris A (547-610; 18,2-20,4 dtk) "Race after race, the favorite wins": pantulan bundar: tribun penuh orang, target merah, kuda favorit melintas dari kiri ke kanan; bergeser-kiri 14% di lingkaran; hero teman terlihat di antara (573-591, 611-657).
7. Take 9-10 (611-657; 20,4-21,9 dtk) "and the hill stays dark.": teman menurunkan kain menutupi cermin (627-645, kain naik 18 f ease-in), duduk bersandar 645-657 dengan topi menutupi mata (pose tahan 12 f); kamera pull-out 0,72x + konten kiri 28%.
8. Take 10 (668-815; 22,3-27,2 dtk) "And by the fifth, the regulars are betting on whether he'll ever bet. 'Hey, mirror man. Maybe try wiping it. In the last race,'": 3-4 tokoh di tong, mulut/bibir sinis (2 pose); pan cepat 703-726 (-90%) ke dua tokoh; hero memegang pretzel (735-800), pria berokok (jas kotak-kotak) bergerak dengan rokok di mulut (775-800); 808 "In the" hero kaget: mata mengecil (pupil titik) 5 f.
9. Take 11 (827-1045; 27,6-34,9 dtk) "the favorite's so far ahead it's Jockey is waving to his mom. And horse nine is so far behind, it's practically in the parking lot.": kuda cokelat favorit galop kiri->kanan, siklus langkah ~6-7 f (autokorelasi puncak 6-7), joki melambai (900-930) -> spanduk "THAT'S MY BOY!" melintas tribun pada 915 dan tanda "MOM" 930 (gag visual bersamaan dengan "mom."(929)); lalu kamera meninggalkan pemimpin: zoom-in 3x-7x ke lintasan kosong jauh 952-1004; kuda nomor 9 putih kecil berjalan santai di tempat parkir (mobil, tanda "PARKING 10c" 1005-1045; ekor dan kaki bob 8 f/siklus).
10. Take 12-13 (1058-1175; 35,3-39,2 dtk) "the hill flashes and he puts every dollar he has on horse nine.": kilau matahari/cermin menyilaukan jendela (1075-1085: flare putih); hero dan pria rokok memegang kotak uang hijau (pose senyum miring 1062-1098); kamera orbit pull+tilt 1058-1098; dissolve 7 f ke loket 1099-1105; hero bergerak ke loket 1110-1130 (konten kiri 40%, roll -4,3 deg); "nine." (1147) ia masih memegang kotak uang.
11. Take 14 (1181-1290; 39,4-43,0 dtk) "The guy behind the counter almost feels bad taking it, pal. That horse lost a race to the": petugas ber-visor hijau: 1167-1195 cemas (keringat menetes 1170-1185, alis turun), 1200-1228 menangis (air mata deras, tangan memegang uang di mata 1215, mulut bergetar), 1230-1275 selembar uang menempel di dahi, 1245-1275 tertawa terbahak (mulut lebar, 30 f), 1276-1290 senyum datar - 4 ekspresi dalam 120 f (30 f per ekspresi), kamera hampir diam dan lamban 1,3x. Aksi vs narasi: kata "bad"(1207) = menangis (1200-1215) -> bersamaan; "pal."(1237) = mulai tertawa (1245) -> +8 f.
12. Take 15 (1303-1395; 43,6-46,5 dtk) "milk cart. It was pulling the milk cart. You see, back then, betting rooms": kuda putih menarik gerobak "MILK RUN DAIRY" dari kejauhan ke dekat (1320-1395): kuda berlari dengan debu, gerobak melintas; kamera push 1,07x lalu 1,2x; tidak ada pose tahan.
13. Take 16-17 (1406-1440; 46,9-48,0 dtk) "didn't find out who won": kuda-kuda finis (9 f), flash zoom close-up kuda 1415-1417 (2 f), zoom 8,1x ke boks juri 1418-1429 lalu juri hijau diam di boks 1430-1440 (pose tahan 11 f, hanya kepala bergerak).
14. Take 18-19 (1447-1576; 48,5-52,6 dtk) "until the winner came clicking in over a wire. And until it did, bets stayed open.": senja kota (1447-1463), hard cut + whip ke kantor telegram 1464-1474 (kamera berayun lewat jendela "BETS OPEN"), push 2,5x ke meja dengan kawat dan alat telegram 1479-1492 ("in over a wire"(1485-1496)), papan skor "HIGH HAT 1-5..." tilt-up 1517-1544, tokoh bertopi bulu masuk dari kiri dengan papan "RACE 8" 1536-1545 (= "did,"(1526)+10), dua tokoh duduk di tong (1546-1576, pose tahan 30 f, kedip).
15. Take 20 (1586-1621; 52,9-54,1 dtk) "hill. His buddy just watched": bukit senja (ungu-oranye), teman kecil di kejauhan, zoom 5,9x dalam 29 f ke wajah teman; ia mengangkat lensa ke mata (1619-1625).
16. Take 21-22 (1631-1736; 54,1-58,0 dtk) "Horse nine come out of nowhere and steal it by a nose.": zoom-through lensa 1622-1630 -> kuda putih kecil muncul dari kiri-bawah (1631-1660, blur bukit horizontal 1661-1672), sprint dengan kaki memerah (garis coretan merah di kaki "jejak kecepatan" 2D di atas model 3D), kamera konten kiri 96% (1694-1721) dan roll +8 deg (1679-1693), "a nose."(1708) = kuda putih menyalip hidung dengan kuda cokelat di 1715-1722 (+7..+14 f setelah onset kata).
17. Take 23 (1751-1921; 58,4-64,1 dtk) "So while the room is still laughing, the wire starts clicking, and by the time it spells out nine, nobody's laughing anymore.": 6 tokoh + 1 di tangga biru; tertawa 1764-1800 (mulut terbuka, bahu goyang), papan "WINNER" di atas: huruf berganti N -> NI -> NINE di 1830-1860 (bersamaan "the time"/"spells"), uang hijau jatuh dari atas 1856-1895 (= "nine,"(1855)+1) dan menumpuk di lantai 1890-1921; ekspresi: tawa -> mata membelalak (1845-1875) -> tatap diam (1900-1921, tahan 21 f). Tidak ada kamera gerak berarti (46% diam ketat).

Aksi vs kata (12 peristiwa terdata): palu 28 (+3), zoom lensa 372 (-3), dissolve jalan 388 (-1), iris 547 (-1), 568 (0), 592 (-6), 607 (-4), hard cut juri 1415 (0), zoom juri 1417 (+2), lensa teman 1620 (+1), uang jatuh 1856 (+1), whip kantor 1464 (+6 dari "winner" 1458; -3 dari "came" 1467). Median 0..+1 f; selisih -6..+6. Aksi emosi (tertawa/menangis) menyusul +8 f.
Kontinuitas gerak: karakter benar-benar diam (residu setelah kompensasi kamera < 1% piksel) 32,7% frame valid (48,3% ambang 2%); take bermedian residu < 1%: 2, 3, 15, 16. Hanya 2 momen diam >= 40 f: hero di jendela 258-312 (55 f) dan dua pria di tong 770-815 (46 f); pose akhir 1900-1921 menahan 21 f; sisanya selalu ada gerak kecil (kedip, goyang, kertas jatuh).

## D. CAHAYA & WARNA

Metode sama dengan 03 (luminans 0,2126R+0,7152G+0,0722B pada sRGB; sorot = 10% piksel terterang; luas sorot = area blur(sigma 6)>0,75; vinyet = tepi 12% / tengah; hangat = R-B).

### D1. Per take

| no | L rata | p5 | p50 | p95 | >0,8 % | >0,5 % | maks >0,8 % | sorot:latar (top10%/sisa) | luar:dalam (sisa/top10%) | luas blur>0,75 % | vinyet (tepi/tengah) | hangat sorot (R-B) | hangat bayangan (R-B) | saturasi |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.54 | 0.13 | 0.54 | 0.96 | 17.3 | 56.4 | 20.5 | 1.93 | 0.52 | 15.9 | 0.73 | +0.08 | +0.31 | 0.55 |
| 2 | 0.65 | 0.26 | 0.68 | 0.92 | 29.5 | 79.4 | 41.3 | 1.49 | 0.68 | 34.4 | 0.85 | +0.10 | +0.14 | 0.40 |
| 3 | 0.45 | 0.11 | 0.44 | 0.88 | 15.4 | 40.8 | 28.6 | 2.21 | 0.46 | 12.4 | 0.73 | -0.08 | -0.00 | 0.36 |
| 4 | 0.60 | 0.25 | 0.61 | 0.86 | 10.8 | 76.1 | 12.5 | 1.51 | 0.66 | 20.3 | 0.97 | -0.08 | +0.11 | 0.44 |
| 5 | 0.68 | 0.27 | 0.75 | 0.90 | 37.6 | 83.4 | 44.3 | 1.39 | 0.72 | 45.9 | 1.00 | -0.06 | +0.15 | 0.37 |
| 6 | 0.29 | 0.05 | 0.23 | 0.88 | 7.9 | 22.0 | 8.1 | 3.81 | 0.26 | 1.1 | 0.29 | +0.15 | -0.01 | 0.49 |
| 7 | 0.68 | 0.22 | 0.74 | 0.95 | 39.3 | 79.8 | 39.9 | 1.47 | 0.68 | 48.5 | 0.92 | -0.06 | +0.20 | 0.37 |
| 8 | 0.29 | 0.05 | 0.23 | 0.88 | 8.0 | 22.3 | 8.2 | 3.81 | 0.26 | 1.2 | 0.30 | +0.15 | -0.01 | 0.50 |
| 9 | 0.68 | 0.26 | 0.73 | 0.94 | 33.8 | 81.1 | 40.0 | 1.45 | 0.69 | 43.9 | 0.90 | -0.06 | +0.16 | 0.35 |
| 10 | 0.42 | 0.08 | 0.39 | 0.89 | 12.2 | 32.7 | 16.7 | 2.39 | 0.42 | 6.1 | 0.70 | +0.01 | +0.04 | 0.36 |
| 11 | 0.53 | 0.31 | 0.48 | 0.89 | 11.0 | 46.3 | 24.7 | 1.83 | 0.55 | 7.9 | 0.90 | +0.12 | +0.33 | 0.53 |
| 12 | 0.48 | 0.15 | 0.43 | 0.95 | 19.1 | 39.1 | 26.2 | 2.26 | 0.44 | 16.5 | 0.68 | -0.02 | +0.07 | 0.28 |
| 13 | 0.33 | 0.10 | 0.26 | 0.85 | 6.6 | 22.9 | 10.7 | 3.51 | 0.31 | 4.7 | 0.73 | +0.13 | +0.12 | 0.49 |
| 14 | 0.27 | 0.12 | 0.17 | 0.91 | 6.7 | 15.7 | 8.5 | 4.25 | 0.24 | 4.2 | 0.42 | +0.01 | +0.11 | 0.45 |
| 15 | 0.47 | 0.11 | 0.42 | 0.83 | 8.4 | 33.9 | 9.5 | 1.99 | 0.51 | 7.5 | 1.07 | -0.05 | +0.06 | 0.41 |
| 16 | 0.53 | 0.22 | 0.52 | 0.92 | 11.2 | 54.0 | 11.7 | 1.89 | 0.53 | 5.3 | 0.94 | +0.16 | +0.30 | 0.56 |
| 17 | 0.48 | 0.14 | 0.38 | 0.92 | 20.7 | 46.8 | 24.1 | 2.18 | 0.46 | 15.6 | 1.32 | +0.20 | +0.18 | 0.42 |
| 18 | 0.37 | 0.15 | 0.33 | 0.65 | 0.1 | 25.6 | 0.3 | 1.97 | 0.51 | 0.0 | 0.80 | +0.19 | +0.07 | 0.43 |
| 19 | 0.35 | 0.15 | 0.28 | 0.76 | 4.7 | 22.7 | 10.4 | 2.82 | 0.38 | 3.6 | 1.13 | +0.22 | +0.12 | 0.50 |
| 20 | 0.36 | 0.17 | 0.36 | 0.60 | 0.8 | 10.9 | 3.3 | 1.91 | 0.54 | 0.2 | 0.77 | +0.46 | -0.11 | 0.63 |
| 21 | 0.55 | 0.29 | 0.59 | 0.81 | 6.0 | 56.8 | 9.0 | 1.58 | 0.63 | 12.8 | 0.89 | +0.23 | +0.48 | 0.49 |
| 22 | 0.47 | 0.17 | 0.42 | 0.83 | 6.6 | 42.2 | 9.7 | 1.97 | 0.51 | 6.3 | 0.95 | +0.23 | +0.30 | 0.52 |
| 23 | 0.31 | 0.10 | 0.27 | 0.68 | 3.7 | 13.3 | 4.8 | 2.68 | 0.37 | 0.5 | 0.85 | -0.10 | -0.10 | 0.38 |


### D2. Ringkasan (1922 frame)

| ukuran | nilai |
|---|---|
| frame luminans rata < 0,25 | 3,0% |
| frame 0,25-0,5 | 59,5% |
| frame > 0,5 | 37,5% |
| luminans rata (min / rata / maks per frame) | 0,18 / 0,46 / 0,70 |
| p5 / p50 / p95 rata-rata per frame | 0,17 / 0,43 / 0,85 |
| piksel > 0,8 : rata / median / p90 / maks frame | 12,2% / 9,1% / 25,6% / 44,3% |
| piksel > 0,5 : rata / median / maks frame | 40,2% / 38,2% / 87,0% |
| rasio sorot:latar (top10% / sisa) rata, median, p10-p90 | 2,28, 2,05, 1,47-3,60 |
| frame dengan rasio > 2,5 / > 3 | 23,6% / 13,0% |
| rata luminans di luar sorot relatif dalam sorot | 0,48 |
| vinyet tepi/tengah rata | 0,83 (terendah: 0,29-0,30 iris, 0,42 loket, 0,68-0,73 interior) |
| saturasi rata | 0,43 |
| hangat: R-B di sorot / di bayangan | +0,04 / +0,11 (bayangan lebih merah: tanah oranye + kayu) |
| pusat 5% terterang (rata) | y = 39% tinggi (langit / tribun / jendela), sigma x 0,22 lebar |

Arah & kualitas cahaya: siang lintasan: matahari dari kiri-belakang kamera (bayangan panjang jatuh ke kanan-depan, tegas; 50-100, 827-950), langit biru gradasi + awan putih = area terang terluas (p95 0,92 pada take 2 dan 0,95 pada take 12). Interior ruang taruhan: lampu hangat atas + jendela biru (jendela = 12-17% area >0,75 pada take 3 dan 12); loket (1106-1290): ruangan merah gelap, dua pencahayaan: lampu atas-kiri hangat menyorot meja hijau + uang (1,9% area hangat-terang 0,77 vs 0,26), wajah petugas putih = sorot utama (vinyet 0,42, p50 0,17, rasio 4,25 = fokus paling baik video ini); senja (1586-1736): gradasi ungu->oranye, warm_top +0,46 / low -0,11 (kontras warna terbesar), cahaya dari bawah-horizon (rim oranye pada kuda); malam ruang akhir (1751-1921): jendela biru-ungu + bohlam hangat, L 0,31, rasio 2,68, uang hijau bersinar (piksel hijau > 0,8 pada 1860-1895).
Iris cermin (take 6, 8): lingkaran = 60% area layar, nilai 0,47 di dalam / 0,05 di luar (rasio luar:dalam 0,10), vinyet 0,29-0,30, bingkai bundar (cincin hijau-emas tipis) = fokus ekstrem dengan latar 100% gelap. Ini satu-satunya "spotlight" sejati; pola yang kita tiru.
Bloom: kilau cermin pada jendela (1075-1085) putih penuh ~15% area; tidak ada bloom lain. Kabut/volumetrik: tidak ada; debu partikel kuning (840-880). Grain: tidak ada. DOF: bukit senja (585-640, 1586-1660) kabur lembut; lintasan tajam. Pantulan: cermin besar (lingkaran) adalah perangkat cerita, bukan pantulan fisik; kaca jendela memantulkan langit biru.
Color grading: konsisten per lokasi: siang jenuh (biru langit + oranye tanah) | merah-hijau loket | ungu-oranye senja | biru-ungu malam; saturasi tertinggi pada senja (0,63) dan lintasan (0,53).

Apa yang membuat cahaya terasa fokus: iris (60% area, luar:dalam 0,10, vinyet 0,29) dan loket (rasio 4,25, p50 0,17, vinyet 0,42, piksel > 0,5 hanya 15,7%); sedangkan lintasan siang rata (rasio 1,4-1,5, piksel > 0,5 76-83%) = menyebar. Target ideal: rasio >= 3,5, luar:dalam <= 0,25, p50 <= 0,25, piksel > 0,5 <= 15%, vinyet <= 0,45: video ini memenuhinya di 3 dari 23 take (take 6, 8 iris; take 14 loket); take 13 (rasio 3,5, vinyet 0,73) mendekati. 13% frame berrasio > 3 (vs 2,4% pada video 03).

## E. EFEK & GRAFIS

- Subtitle: 186 kartu, 10,3 frame rata (min 3, max 27, median 10), 1-3 kata ("his buddy", "find out", "the room"), tampil di 99,9% frame, nol jeda antar kartu. Lebar rata 264 px (37% lebar); font sans ultra-tebal (Arial Black-like), putih + outline hitam ~4 px + bayangan; pusat y = 898 px/1280 = 70,2% (kotak putih atas 882 / bawah 927); pusat x 50%. Animasi masuk: tidak ada (ganti seketika; jumlah piksel putih konstan 6 frame pertama). Tidak ada penekanan kata (warna/ukuran sama); tanda baca dipertahankan; kartu akhir kalimat/klausa lebih panjang (14-27 f). Subtitle tetap terbaca di atas iris hitam dan di atas uang putih.
- Judul/kartu teks: tidak ada. Teks pada properti 3D: papan skor "WINNER", "MILK RUN 100-1", "BETS OPEN", "RACE 8", "JUDGES", spanduk "THAT'S MY BOY!" dan "PARKING 10c" (bagian lingkungan, bukan overlay).
- Iris lingkaran (547-551, 568-572, 592-595, 607-610): 4-5 f, latar gelap + lingkaran hijau-emas tipis; zoom-through lensa 22 f dan 9 f (lingkaran + cincin emas tebal).
- Partikel: pecahan celengan + kepingan koin + kertas (29-47), debu lintasan kuning (50-100, 840-880), konfeti kertas lantai, uang kertas jatuh (218-234, 1215-1290 stuck di wajah, 1856-1921 hujan uang 60 f), jejak kaki kuda merah coretan 2D (1642-1736), kilau matahari putih (1075-1085).
- Retakan: celengan retak 28 (1 f). Flash: flare putih 1075-1085 dan flash close-up 1416; tidak ada flash putih penuh.
- Getar: hanya dampak palu + kuda sprint (roll +-3-8 deg, 6-7 f/siklus).
- Motion blur: whip dan pan kuda (3% lebar), zoom radial 1406-1429; DOF: bukit.
- Dissolve: 5-14 f; tanpa efek tambahan.
- Color grading: tidak ada filter global; palet per lokasi seperti di D.

## F. RESEP (angka untuk ditiru)

1. Prinsip: satu perangkat visual yang menjelaskan trik (di sini cermin) + satu bentuk berulang: lingkaran. Iris-open 4-5 f dari titik tengah objek (match posisi), tahan 11-16 f, iris-close 4-5 f; ulang 2x berpasangan dalam 3,2 dtk; latar luar lingkaran L <= 0,05, lingkaran 55-60% area.
2. Zoom-through lensa: objek lingkaran di tengah layar membesar 6-8x dalam 20-24 frame dengan ease-out kuadrat (puncak 7 ln/dtk di frame awal) mulai 0-3 f sebelum kata, isi lingkaran = shot berikut; di akhir 4-8 f cross-dissolve.
3. Transisi default = cross-dissolve 8-12 frame; pusat dijatuhkan 0-5 f dari onset kata (95% dalam +-5 f); anchor (kepala, horizon, peti) di posisi layar yang sama pada kedua sisi.
4. Hard cut dipakai hanya 2x per 64 dtk dan SELALU menempel pada gerak cepat: flash close-up 2 f lalu zoom 8x/24 f ease-in (1415-1429); atau cut + whip blur 11 f (1464).
5. Ritme: median 1,8 dtk; 26% take < 1 dtk (cluster 0,5-0,9 dtk saat "penjelasan trik"); 1 setup 9 dtk di awal; payoff statis 5-6 dtk di akhir (tanpa kamera, hanya uang jatuh 60 f).
6. Whip-pan: 80-96% lebar dalam 24-32 frame; ease-out kuadrat jika dipicu benda (pecahan: puncak di 29%), ease-in kuadrat jika menuju subjek (puncak di 65-78%); blur horizontal 3% lebar.
7. Dolly-in pada subjek komik: 2-2,8x dalam 18-29 frame, ease-in-out atau ease-out; push biasa 1,15-1,45x dalam 25-63 f (puncak awal 8%, settle lambat); 48% waktu push, 18% pull, diam ketat 20%.
8. Zoom ke detail jauh (lintasan kosong -> parkir): 7x dalam 53 f ease-in-out kuadrat dengan lebar sudut sempit, sebagai punchline "practically in the parking lot".
9. Kamera nol shake genggam (HF 0,02%); roll tipikal <= 3 deg; roll 8-11 deg hanya selama kuda sprint dan zoom-through (15-20 f).
10. Aksi komik: pose tahan 27 f -> antisipasi 1-2 f -> pukul -> ledakan pecahan 18 f (palu); karakter utama deadpan, tidak bereaksi (komedi dari kontras). Hero hanya mengubah ekspresi pada pukulan emosi besar (1 kali per 5 dtk).
11. Ekspresi sekunder berganti 30 f per pose (petugas: cemas -> menangis -> tertawa -> datar dalam 120 f); aksi emosi menyusul kata 0-8 f; aksi benda (uang jatuh, tanda "MOM") bersamaan 0-1 f dengan kata.
12. Subtitle: 1-3 kata, 10 f/kartu, nol jeda, tanpa animasi masuk, putih + outline hitam 4 px, pusat y 70% (882-927 px), lebar 25-45% layar; kartu akhir kalimat 14-27 f.
13. Cahaya fokus (iris/loket): lingkaran 60% area di 0,47 dengan luar 0,05; atau ruang merah gelap (L 0,27, p50 0,17, rasio 4,25, vinyet 0,42) dengan wajah putih sebagai satu-satunya sorot besar; target kita: rasio >= 3,5, p50 <= 0,25, piksel > 0,5 <= 15%.
14. Warna fase waktu: siang jenuh (sat 0,43-0,53), senja ungu-oranye (warm_top +0,46 vs low -0,11, sat 0,63), loket merah-hijau, ruang akhir biru-ungu + uang hijau sebagai satu-satunya warna terang di payoff.
15. Sinkron akhir: hujan uang mulai 1 f setelah kata "nine," (1855) dan pose mata membelalak tahan 21 f pada "anymore." sebagai hold final tanpa transisi.
