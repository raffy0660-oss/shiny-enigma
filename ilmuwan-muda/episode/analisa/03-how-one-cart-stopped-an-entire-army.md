# 03 - How One Cart Stopped an Entire Army

Sumber: `How One Cart Stopped an Entire Army.mp4` | 720x1280 | 30 fps | 2005 frame = 66,83 dtk | analisis semua frame (tanpa subsampling). Audio tidak dianalisis; narasi diambil dari subtitle (186 kartu). Data mentah: `03-how-one-cart-stopped-an-entire-army.json` (potongan, kurva kamera per frame, luminans per frame, residu gerak per frame, kejadian subtitle).

Gaya: 3D engine real-time (look Unreal), karakter stick-figure 2D-cartoon (kepala bulat putih, badan datar bergaris tebal) di lingkungan 3D fotorealistik-stilistik, siang cerah tinggi-key, saturasi 0,39. Kamera = kamera virtual bebas yang hampir tidak pernah diam.

Konvensi angka: zoom = faktor skala (>1 push-in); pan/tilt = pergeseran KONTEN dalam % lebar/tinggi layar (pan + = konten ke kanan = kamera pan kiri; tilt + = konten turun = kamera tilt naik); roll + = konten berputar searah jarum jam. "Diam ketat" = zoom <5%/dtk, pan/tilt <2%/dtk, roll <2°/dtk; "drift" = sampai 3x batas itu.

## RINGKASAN 8 TEMUAN

1. Nol hard cut. 21 transisi: 18 cross-dissolve (6-12 frame, median 8 f = 0,27 dtk) + 3 foreground-wipe/whip (3-11 f). 9,2% frame berada di dalam transisi.
2. Pusat transisi jatuh median 2,5 frame dari awal kata subtitle terdekat; 90% (19/21) dalam +-5 frame. Transisi = penanda batas klausa.
3. 22 take: median 1,84 dtk, rata 3,04, min 0,50, maks 14,72; 9% < 1 dtk, 55% < 2 dtk. Paruh-2 rata 2,40 dtk vs paruh-1 3,68; 5 take terakhir rata 1,64 dtk. Pola: take panjang 14,7 / 7,8 / 7,8 dtk untuk "perakitan", sisanya pendek.
4. Kamera bergerak 61% waktu (drift 20%, diam ketat 18%); push 40% frame, pull 29%. Push tipikal 1,29x dalam 14 frame (0,47 dtk), puncak 0,85 ln/dtk; punch tercepat 1,76x/16 f ease-out (frame 31-46).
5. Shake genggam = 0 (amplitudo frekuensi-tinggi median 0,02% layar); getar hanya pada dampak (777-783 tamparan, 1613-1617 kobaran) +-1-3% selama 4-7 frame.
6. Subtitle: SELALU ada (100% frame), 186 kartu, 10,8 frame (0,36 dtk) per kartu, 1-3 kata, nol jeda antar kartu, tanpa animasi masuk (ganti seketika), putih+outline hitam, pusat y = 70% tinggi.
7. Cahaya BUKAN fokus: rata-rata luminans 0,44; hanya 5,7% frame < 0,25, 54,7% di 0,25-0,5, 39,7% > 0,5; rasio sorot:latar (10% piksel terterang / sisanya) rata 2,1; hanya 2,4% frame rasio > 3. Fokus nyata cuma di malam hujan (L 0,28, rasio 2,8) dan kerucut lorong (3,3% luas, 0,70 vs 0,32).
8. Aksi vs kata: dari 16 peristiwa, 3 mendahului (-3..-5 f), 7 bersamaan, 6 menyusul (+1..+8 f); dampak "slaps" menyusul 8 frame; ledakan "tight." mendahului 4 frame. Karakter benar-benar diam hanya 25% frame (35% bila ambang 2%).

## A. SHOT & TRANSISI

Metode: selisih histogram HSV 8x4x8 + selisih piksel 90x160 tiap pasangan frame (2004 pasang), diperiksa visual (strip 12 frame berurutan per titik). Tidak ada pasangan frame dengan lonjakan satu-frame khas hard cut (selisih piksel maks 0,20 pada whip, terverifikasi visual sebagai foreground-wipe). Kolom "jumlah frame" = panjang run selisih-histogram > 0,10; fade sebenarnya +1-2 frame di tiap ujung.

### A1. Transisi (21)

| # | frame | detik | jumlah frame | jenis | pembuat mulus |
|---|---|---|---|---|---|
| T1 | 58-66 | 1.93-2.23 | 9 | foreground-wipe | papan kayu menutup layar lalu keluar kiri; tembok sama di belakang |
| T2 | 76-78 | 2.53-2.63 | 3 | foreground-wipe + tilt-down | sudut tembok/pagoda melintas; tilt turun ke padang |
| T3 | 140-147 | 4.67-4.93 | 8 | dissolve 8f | arah gerak kamera sama (maju), warna hijau-biru sama |
| T4 | 176-183 | 5.87-6.13 | 8 | dissolve 8f | payung/komandan memudar ke prajurit, sama tinggi horizon |
| T5 | 235-240 | 7.83-8.03 | 6 | dissolve 6f | dua prajurit-dua tokoh sama posisi |
| T6 | 389-394 | 12.97-13.17 | 6 | dissolve 6f | komandan sama posisi kiri layar |
| T7 | 424-432 | 14.13-14.43 | 9 | dissolve 9f | gerobak/papan kuning di posisi serupa |
| T8 | 864-875 | 28.80-29.20 | 12 | dissolve 12f | siang->malam, hero di tengah dua shot |
| T9 | 1100-1108 | 36.67-36.97 | 9 | dissolve 9f | malam->pagi, gerobak sama |
| T10 | 1170-1175 | 39.00-39.20 | 6 | dissolve 6f | palet hangat oranye-ungu senja dipakai kedua sisi; horizon pasukan di ~45% tinggi |
| T11 | 1210-1217 | 40.33-40.60 | 8 | dissolve 8f | payung -> karakter berdiri sejajar, horizon sama |
| T12 | 1300-1306 | 43.33-43.57 | 7 | dissolve 7f | wajah komandan memudar ke pasukan |
| T13 | 1352-1358 | 45.07-45.30 | 7 | dissolve 7f | helm prajurit memudar ke pasukan |
| T14 | 1405-1410 | 46.83-47.03 | 6 | dissolve 6f | perisai kuning-hitam prajurit memudar ke perisai kuning; skala orang sama, kamera terus pan |
| T15 | 1450-1455 | 48.33-48.53 | 6 | dissolve 6f | prajurit memudar ke halaman |
| T16 | 1521-1528 | 50.70-50.97 | 8 | dissolve 8f | dari halaman ke ECU sumbu |
| T17 | 1756-1763 | 58.53-58.80 | 8 | dissolve 8f | sumbu/roket ke karakter |
| T18 | 1809-1814 | 60.30-60.50 | 6 | dissolve 6f | komandan memudar ke gerobak yang sudah menyala; palet emas sama; kamera push terus |
| T19 | 1822-1832 | 60.73-61.10 | 11 | foreground-wipe / whip (asap roket) | kepulan roket menyapu ke kiri, kamera ayun ke atas padang |
| T20 | 1907-1915 | 63.57-63.87 | 9 | dissolve 9f | langit putih -> padang |
| T21 | 1958-1967 | 65.27-65.60 | 10 | dissolve 10f | awan ledakan tetap di posisi, karakter di-fade-in |


Yang membuat mulus: (a) dissolve selalu antar shot dengan horizon/anchor sama (komandan ke kiri layar, karakter sejajar, palet hijau-biru/emas sama) dan kamera masih bergerak (push/drift) selama fade sehingga tidak ada "momen diam"; (b) objek foreground besar (papan kayu menempel 100% lebar, sudut tembok, kepulan roket) menutup layar saat kamera 100-380%/dtk; (c) tiap transisi dikunci ke awal kata (lihat A3).

### A2. Tabel shot (take = antara dua transisi; durasi cut-ke-cut dihitung dari pusat transisi)

| no | frame (bersih) | mulai dtk | durasi cut-ke-cut dtk | skala | sudut | subjek / lokasi | kejadian |
|---|---|---|---|---|---|---|---|
| 1 | 0-57 | 0.00 | 2.07 | CU->ECU | eye/low | Hero (baju merah) menggeser papan kayu berlubang / tembok benteng batu, rumput | Hero menyandar ke papan, kepala miring; kamera dolly-in cepat ke papan (31-46) lalu papan jadi foreground-wipe |
| 2 | 67-75 | 2.23 | 0.50 | WS | low, tilt-up | Dinding benteng + menara pagoda / tembok benteng | Kamera tilt-up/pan menyusuri tembok ke menara (whip 61-72) |
| 3 | 79-139 | 2.63 | 2.22 | WS->MS | high-eye | Pasukan kuning + komandan berpayung ditandu / padang rumput, jalan tanah | Pull-back lalu dolly maju ke pasukan (95-110, 1,2x); asap debu kiri |
| 4 | 148-175 | 4.93 | 1.20 | MS | low | Komandan di tandu (payung), 2 prajurit pemikul / kaki bukit, benteng di belakang | Drift lambat konten kiri 2%, asap putih menyapu kanan |
| 5 | 184-234 | 6.13 | 1.93 | MS | eye | 3 prajurit mengasah pedang di batu asah / gerbang benteng | Push-in 1,6x + konten geser kanan 122% lebar (kamera pan kiri, puncak 130%/dtk) |
| 6 | 241-388 | 8.03 | 5.13 | MS | low | Hero mengebor papan dengan bor tangan; komandan masuk (285) / lorong gerbang, sorot cahaya kerucut | Hero mengebor (poni naik-turun); komandan bertanya; static 308-366 |
| 7 | 395-423 | 13.17 | 1.22 | MS | eye | Komandan bingung; hero angkat papan ke gerobak / halaman benteng, menara merah | Push-in halus 1,06x |
| 8 | 433-863 | 14.43 | 14.72 | CU/ECU/MS campuran | eye->low | Papan 82 lubang di gerobak; buluh bungkus kertas; tali; prajurit disentuh/tampar; pull-out crane / bengkel luar, rumput, tembok | Take panjang 14,3 dtk: push 472-482 (1,69x), buluh masuk lubang 505-611, kepala hero foreground-wipe 618-623, tamparan 764-781 (cincin merah), crane mundur 782-863 |
| 9 | 876-1099 | 29.20 | 7.82 | MS->CU | eye | Hero berbaring di atas gerobak + prajurit jaga lampu / malam hujan, lentera | Dolly-in ke wajah hero (880-885), lalu pull-out/orbit (899-947) |
| 10 | 1109-1169 | 36.97 | 2.28 | MS | eye | Gerobak + hero berbaring (pagi), tangga kena benteng / benteng matahari terbit | Kamera diam hampir total; pull kecil 1137-1145 |
| 11 | 1176-1209 | 39.20 | 1.37 | WS | low | Pasukan menyerbu, komandan berpayung / padang rumput matahari sore | Push-in kecil 1186-1208 (1,3x) |
| 12 | 1218-1299 | 40.60 | 2.98 | MS | low | Komandan merah + 2 prajurit + hero di halaman / lantai batu, obor | Static 1218-1272; push-in 1273-1298 (1,8x) ke wajah komandan |
| 13 | 1307-1351 | 43.57 | 1.73 | WS->CU | low | Massa pasukan mendekat; prajurit helm nyengir / padang rumput | Push 1312-1350 (1,12x) |
| 14 | 1359-1404 | 45.30 | 1.75 | WS | low | Pasukan padat bahu-ke-bahu / padang | Konten geser kiri ~38%/dtk konstan (kamera pan kanan, parallax) |
| 15 | 1411-1449 | 47.03 | 1.50 | MS | low | Prajurit kuning nyengir ('teeth') / padang | Push 1412-1448 (1,4x kumulatif) |
| 16 | 1456-1520 | 48.53 | 2.40 | MS | eye | Hero merobek mantel dari gerobak; komandan menyalakan tali (obor) / halaman batu | Kamera diam hampir total |
| 17 | 1529-1755 | 50.97 | 7.83 | CU/ECU | low->eye | Percikan menyusuri sumbu; 82 sumbu jadi kipas api; tabung mesiu->roket / gerobak, langit | Take 7,5 dtk; zoom-in ke api 1606-1617 (2,1x); pull-out 1639-1655 |
| 18 | 1764-1808 | 58.80 | 1.73 | MS | eye | Komandan + hero di depan gerobak roket / halaman | Tilt-down 1764-1807 (4,7% tinggi) |
| 19 | 1815-1821 | 60.50 | 0.52 | MS->CU | eye | Letusan roket dari gerobak / halaman | Push cepat 1816-1838 (1,44x) |
| 20 | 1833-1906 | 61.10 | 2.80 | WS aerial | high | Ratusan roket melesat ke pasukan / langit + padang | Roket sebagai garis putih; kamera diam, ledakan putih 1840-1845 |
| 21 | 1916-1957 | 63.87 | 1.72 | WS | high | Pasukan padat dihantam / padang | Pull+tilt 1930-1956 (0,61x), ledakan oranye 1934 |
| 22 | 1968-2004 | 65.60 | 1.42 | MS | eye | Hero berlengan menyilang di dinding; awan jamur / dinding benteng, langit | Hampir static; awan membesar perlahan |


Statistik durasi (22 take): median 1,84 dtk | rata 3,04 | min 0,50 (take 2 dan 19) | maks 14,72 (take 8) | < 1 dtk: 2 take (9%) | < 2 dtk: 12 take (55%) | >= 5 dtk: 4 take (6 / 8 / 9 / 17).
Ritme: urutan durasi = 2,07 0,50 2,22 1,20 1,93 5,13 1,22 14,72 7,82 2,28 1,37 2,98 1,73 1,75 1,50 2,40 7,83 1,73 0,52 2,80 1,72 1,42. Tidak monoton memendek (kemiringan -0,04 dtk/shot) tetapi ada pola "bangun panjang, klimaks pendek": 3 take panjang (14,7 / 7,8 / 7,8 dtk) menjadi tempat penjelasan mekanisme; 5 take terakhir (frame 1764-2004) rata 1,64 dtk dengan yang terpendek (0,52) tepat pada letusan roket; akhir ditahan 1,4 dtk pada pose karakter + awan jamur.

### A3. Penguncian transisi ke subtitle
Jarak pusat transisi ke onset kata terdekat: median 2,5 frame (rata |d| 2,8). Contoh: dissolve 1300-1306 pas pada kata "get" (1299) -> "closer" (1304); whip roket 1822-1832 pas "blast"(1816)->"off"(1829); dissolve ke hero akhir 1958-1967 pas "single"(1959). Satu kalimat naratif = satu take (kecuali take panjang 8).

## B. KAMERA

Metode: goodFeaturesToTrack (400 titik) + LK piramida + RANSAC similarity (estimateAffinePartial2D) antar frame pada 360x640; kurva per frame ada di JSON (`camera_per_frame`: zoom_ln, pan_x_frac, pan_y_frac, roll_deg, inliers, valid). Frame transisi / inlier < 10 ditandai valid=false. Karakter menempati banyak layar, jadi estimasi di take dengan banyak gerak karakter bising (+-1-2%); angka total per take adalah JUMLAH gerak, bukan posisi akhir.

### B1. Gerakan per take

| no | diam ketat % | drift halus % | bergerak % | zoom total (x) | pan total % lebar | tilt total % tinggi | roll total ° | puncak zoom ln/dtk | puncak pan %/dtk | puncak tilt %/dtk | karakter diam % frame | resid median |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 41 | 25 | 34 | 1.85 | +2 | +9 | +1.3 | 1.47 | 15 | 22 | 23 | 0.018 |
| 2 | 0 | 0 | 100 | 0.46 | +61 | +40 | -3.8 | 3.82 | 306 | 231 | 0 | 0.459 |
| 3 | 22 | 28 | 50 | 1.47 | +30 | -8 | -1.5 | 1.23 | 44 | 16 | 40 | 0.020 |
| 4 | 15 | 85 | 0 | 1.03 | -2 | +1 | +0.0 | 0.07 | 3 | 2 | 96 | 0.002 |
| 5 | 0 | 0 | 100 | 1.62 | +122 | +8 | -2.4 | 0.73 | 130 | 13 | 0 | 0.101 |
| 6 | 40 | 21 | 39 | 0.82 | +12 | -1 | +8.1 | 0.32 | 25 | 14 | 48 | 0.011 |
| 7 | 0 | 89 | 11 | 1.08 | +0 | +3 | -0.2 | 0.10 | 3 | 6 | 32 | 0.039 |
| 8 | 4 | 4 | 92 | 0.30 | -102 | -18 | -32.2 | 1.60 | 98 | 85 | 10 | 0.058 |
| 9 | 21 | 23 | 57 | 1.09 | +103 | +1 | +27.3 | 1.18 | 96 | 13 | 31 | 0.027 |
| 10 | 85 | 10 | 5 | 1.00 | +0 | -0 | -0.2 | 0.21 | 1 | 2 | 47 | 0.012 |
| 11 | 0 | 0 | 100 | 1.49 | +7 | -5 | +0.7 | 0.49 | 12 | 7 | 0 | 0.074 |
| 12 | 62 | 11 | 27 | 1.92 | -2 | +5 | -0.2 | 1.36 | 6 | 10 | 6 | 0.036 |
| 13 | 18 | 82 | 0 | 1.13 | -0 | +2 | -0.8 | 0.12 | 0 | 2 | 68 | 0.003 |
| 14 | 0 | 0 | 100 | 1.01 | -54 | +2 | +4.0 | 0.04 | 38 | 2 | 0 | 0.058 |
| 15 | 0 | 0 | 100 | 1.48 | -14 | -0 | +3.3 | 0.47 | 13 | 3 | 55 | 0.008 |
| 16 | 84 | 16 | 0 | 1.07 | -1 | -1 | -0.6 | 0.07 | 2 | 1 | 50 | 0.010 |
| 17 | 0 | 22 | 78 | 2.48 | -40 | +54 | -34.7 | 2.65 | 54 | 106 | 13 | 0.063 |
| 18 | 0 | 100 | 0 | 1.04 | +1 | +5 | -0.7 | 0.05 | 2 | 4 | 86 | 0.001 |
| 19 | 17 | 67 | 17 | 1.02 | -0 | +0 | +0.2 | 0.17 | 1 | 2 | 67 | 0.002 |
| 20 | 11 | 8 | 81 | 3.09 | +21 | +12 | +9.0 | 1.26 | 23 | 13 | 0 | 0.048 |
| 21 | 5 | 32 | 63 | 0.64 | +1 | +14 | -0.1 | 1.02 | 3 | 25 | 0 | 0.093 |
| 22 | 0 | 49 | 51 | 1.42 | -2 | -12 | +1.2 | 0.73 | 7 | 25 | 46 | 0.010 |


### B2. Gerakan utama dan bentuk easing

Easing dipasang dari kurva kecepatan ter-integral (RMSE terhadap 7 fungsi easing standar). `t` = waktu ternormalisasi 0-1, `P(t)` = progres 0-1.

| frame | dtk | gerak | besar | durasi | puncak | bentuk (fungsi) | catatan |
|---|---|---|---|---|---|---|---|
| 31-46 | 1,03-1,53 | push-in (ke papan) | 1,76x | 16 f (0,53 dtk) | 2,44 ln/dtk di frame awal; puncak/rata 2,3 | ease-out kuadrat: P=1-(1-t)^2 (RMSE 0,020 vs linear 0,190) | punch-in; mulai 3 f sebelum kata "holes"(34); kepala hero membesar ke lensa (squash/stretch) |
| 61-72 | 2,03-2,40 | whip pan+tilt (papan keluar -> menara) | 1,05 layar | 12 f | 3,8 layar/dtk, puncak di 64% durasi | ease-in kuadrat: P=t^2 | foreground-wipe papan; roll -3,1 deg selama whip |
| 472-482 | 15,7-16,1 | push-in ke papan berlubang | 1,69x | 11 f | 1,5 ln/dtk | linear | mulai 5 f sebelum kata "every"(477) |
| 541-560 | 18,0-18,7 | push + tilt-down ke buluh | 1,95x | 20 f | 1,47 ln/dtk di 32% | ease-out kuadrat | "Wrapped"(547); tilt +13,9% |
| 1273-1298 | 42,4-43,3 | push ke wajah komandan | 1,81x | 26 f | 1,37 ln/dtk di 36% | ease-out kuadrat | mulai 2 f setelah "he just"(1271), selesai tepat di "get"(1299) |
| 1606-1617 | 53,5-53,9 | zoom ke api (kobaran) | 2,08x | 12 f | 2,9 ln/dtk di 64% | ease-in-out kuadrat | 1613-1617 getar 1-3% (ledakan api) |
| 1816-1838 | 60,5-61,3 | push saat letusan | 1,46x | 23 f | 1,38 ln/dtk di 91% | ease-in kuadrat (akselerasi ke letusan) | "blast"(1816) |
| 1930-1956 | 64,3-65,2 | pull-out + tilt-down (ledakan) | 0,61x (=1,64x mundur) | 27 f | 1,07 ln/dtk | ease-in-out kuadrat | tilt +13,9% |
| 694-725 | 23,1-24,2 | roll + pull (ancaman "touch") | roll -23,7 deg, 0,65x | 32 f | 0,66 ln/dtk | linear lambat | satu-satunya dutch-roll besar; pada "nobody's allowed to touch" |

Statistik gerak (frame valid, 91% total): push 40% | pull 29% | pan 58% | tilt 54% | roll > 2 deg/dtk 45% | diam ketat 18,5% | drift 20,4% | bergerak jelas 61,1%.
Push (23 segmen >= 8 f, zoom > 1,08): median 1,29x, 14 frame, puncak median 0,85 ln/dtk, maks 1,50 ln/dtk. Pull (20 segmen): median 0,79x (= 1,27x mundur), 15,5 frame, puncak 0,72 ln/dtk. Pan (28 segmen > 8% lebar): median 17% lebar dalam 16 frame, puncak median 54%/dtk, maks 380%/dtk (whip).
Roll: median |roll kumulatif 0,5 dtk| 0,66 deg, p95 6,3 deg, maks 12,3 deg. Tilt/roll tipikal pada tamparan 777-781: roll 1-3 deg selama 5 frame.
Shake: amplitudo frekuensi-tinggi (selisih terhadap rata-rata bergerak 7 f) median 0,02% layar, p95 0,35%; frame di atas 1% hanya di dampak (31, 67-74, 188-204 [push-pan cepat], 755-783, 1017, 1613-1617). Frekuensi getar dampak ~15-30 Hz (alternasi tanda tiap 1-2 frame) selama 4-7 frame; tidak ada getar sinambung.
Parallax: latar 3D (tembok, menara, bukit) bergeser berbeda dari karakter di take 3, 5, 14 (pan 38%/dtk dengan karakter tetap di lantai); karakter tidak "menempel" ke layar, kamera mengitari mereka (orbit pendek).
Motion blur: kamera bergerak >100%/dtk (whip) -> jejak linier = perkiraan 0,5 x perpindahan per frame (shutter 180): whip 380%/dtk = 12,7% lebar/frame -> blur ~6% (45 px); panning biasa 54%/dtk -> ~0,9% (6 px). Terlihat pada frame 61-72 (garis dinding vertikal kabur).

## C. AKSI / ANIMASI KARAKTER

Subtitle sebagai jam: kartu (frame awal-akhir) -> aksi. Lip-sync: TIDAK ada sinkron fonem; mulut karakter bicara (komandan, hero) hanya membuka/menutup ritmis atau pose "O"/teriak yang ditahan; tak ada animasi saat narator bicara (narator di luar layar). Ekspresi diganti per pose (pose-to-pose, tidak tween halus): hero: alis datar-percaya diri -> mata bulat-panik (885) ; komandan: alis menukik marah (300-345) -> bingung (zigzag kuning di kepala, 375-380) ; prajurit: seringai (1400-1440). Tidak ada siklus jalan/lari yang jelas: tokoh stick-figure meluncur dengan bob 12-16 frame/siklus (pembawa tandu, take 3-4); tidak ada kerumunan berkaki-lari.

Per adegan (frame -> detik, kata subtitle, aksi, selisih):

1. Take 1 (0-61; 0-2,0 dtk) "He drilled 82 holes into wood" (He 0, drilled 9, 82 14, holes 34, wood 55): hero memegang papan, kepala miring, mata sipit, bibir "o" (pose tahan 30 f); kepala membesar ke lensa 31-37 (stretch ~1,9x, ikut push 1,76x) tepat 3 f sebelum "holes"; papan menutup layar 58 (3 f setelah "wood"). Anticipation: tak ada; overshoot: tidak; secondary: rambut/poni goyang 1-2 px, ular bor hitam melingkar (kabel) bergetar di frame 38-57.
2. Take 2-3 (67-139; 2,2-4,6 dtk) "because down the hill an army is marching straight": kamera tilt-up lalu tilt-down; "hill"(89) = padang + pasukan kecil muncul; "an army"(100) = payung komandan naik ke layar 101-105 (muncul dari bawah, 1,2x push); pasukan bergoyang dua langkah-bob; asap/debu putih kiri-kanan (sprite billboard) bergerak tipis.
3. Take 4 (148-175; 4,9-5,8 dtk) "for his fort.": komandan tegak di tandu, pedang terangkat, mulut "O" (tahan 28 f), dua pemikul bob 2 px; kamera drift (konten geser kiri 2,2% total).
4. Take 5 (184-234) "everyone else sharpens swords,": tiga prajurit mengasah di batu asah; percikan di titik kontak pada 195-224; kamera push 1,25x + pan (konten 44%) mengitari; kepala bergoyang 3-4 f/siklus.
5. Take 6 (241-388; 8,0-12,9 dtk) "the corner, still drilling. His commander asks, 'Are we fighting them or grating cheese?'": hero berbuat bor tangan (poni naik-turun, lengan 6-8 f/siklus) di bawah kerucut cahaya; komandan MASUK dari kiri pada 285 = tepat pada onset "commander"(285); mulut komandan membuka lebar ritmis 300-360; alis menukik; 375-380 zigzag kuning di atas kepalanya (kebingungan) saat "cheese?"; kamera diam 308-366 (2,0 dtk, diam ketat 40%).
6. Take 7-8 (395-863; 13,2-28,8 dtk): "But it gets weirder. He bolts the wood onto a cart" - hero memasang papan ke gerobak (423-440: papan ke kiri-atas, ayunan 8 f). 470-504 "into every hole goes something": kamera push 1,69x (472-482) ke papan berlubang (tiap lubang gelap); batang buluh pertama masuk 505-511 (= "something" 505). "long and thin. Wrapped in paper, each with a string": ratusan buluh bambu panjang masuk layar 515-600, tabung kertas putih kecil di ujung (547-583); foreground wipe oleh batang di 543-549 (bar kuning melintas). "Then he twists all the strings into one rope": kepala hero masuk dari kanan atas 618-623 (foreground-wipe, 3 f setelah "he twists"(616)), memelintir tali dengan pose membungkuk; tali menggulung di rumput 663-690 (kamera pull-out, roll -23,7 deg 694-725). "One soldier reaches for it and he slaps his hand so hard the whole fort hears it": prajurit hijau membungkuk meraih (741-763), hero (merah) menampar: antisipasi 765-776 (hero memutar tangan, helm prajurit naik 788); IMPAK 777-781 (5 f): cincin merah radial, cipratan merah-tanah, vinyet; prajurit terlempar ke atas-kiri (helm terbang 783-795), kamera crane/pull-out + konten geser kanan menyusul (782-863, zoom 0,9x, pan +19%) memperlihatkan benteng dan orang tersentak (tangan di telinga). Aksi menyusul kata: "slaps"(769) -> impak 777 (+8 f = 0,27 dtk); "so hard"(793) -> terlempar 783-795 (-10..+2 f: bersamaan). Reaksi sekitar: partikel rumput/debu, 12-15 prajurit kecil melompat 5-8 f.
7. Take 9 (876-1099; 29,3-36,6 dtk, malam hujan) "it pours. So he throws his coat over the cart and lies on top like a human umbrella.": dolly-in ke wajah hero 880-885 (hero berdiri, mata membesar bulat 885-891 = "pours." onset 881 +4); mantel dilempar 909-937 (lengan terayun 4-5 f); hero berbaring tengkurap di atas 957-1020; pose tahan: hanya mata/alis (1000-1030 kedip 1 kali, tutup mata 1026-1028) + prajurit di bawah menyebut "drop gets in there and we're all dead" (1031-1080) mengangkat kepala; hujan (garis vertikal sprite 30 f/siklus). Pose tahan >= 40 f dua kali.
8. Take 10-11 (1109-1209; 37,0-40,3 dtk) "The next morning, ladders slam against the walls and the army charges.": gerobak pagi, hero berbaring diam; tangga menghantam tembok (1130-1160, ujung atas muncul tiap 8-10 f); lalu pasukan menyerbu (1176-1209): payung komandan bob, pasukan kuning maju; kamera push 1,3x.
9. Take 12 (1218-1299; 40,6-43,3 dtk) "Everyone screams at him to do something, but he just watches them get": 4 tokoh teriak (mulut buka-tutup tak sinkron), tangan mengepal naik-turun 6-10 f; hero diam (pose tahan 80 f); kamera diam 1218-1272, push 1,8x 1273-1298.
10. Take 13-15 (1307-1449; 43,6-48,3 dtk) "closer and closer until they're packed shoulder to shoulder, close enough to see their teeth.": massa pasukan dengan sprite berulang; prajurit helm di depan menyeringai: mata menyipit, gigi tampak 1330-1350 (nyengir 8-10 f); konten bergeser kiri 38%/dtk (kamera pan kanan, parallax), lalu push 1,4x ke wajah-wajah.
11. Take 16 (1456-1520; 48,5-50,7 dtk) "That's when he rips off the coat and lights the rope.": hero menarik mantel (1454-1470: kain merah muda terbang 15 f), memperlihatkan gerobak emas dengan 82 lubang; komandan menyalakan tali dengan obor 1500-1512; kamera diam 84%; jeda 1,5 dtk antara menarik dan menyalakan.
12. Take 17 (1529-1755; 51,0-58,5 dtk) "The spark races down it and splits into 82 tiny flames, and each one hits a tube of gunpowder strapped to an arrow, turning every one of them into a rocket.": percikan kuning menyusuri tali 1531-1560; "splits"(1561)-"into 82"(1575): bunga api bercabang 82 tepat di onset "into 82" (1575, selisih 0); kobaran dengan sinar radial 57-68% lebar layar 1590-1635; zoom ke api 2,08x (1606-1617); roket pertama menembak 1650-1665; kamera pull + tilt, lalu tilt-down 1764-1807.
13. Take 18-19 (1764-1821; 58,8-60,7 dtk) "All 82 blast off": komandan + hero mundur, roket meluncur dari gerobak (letusan emas 1816); kamera push 1,46x (1816-1838).
14. Take 20-21 (1833-1957; 61,0-65,2 dtk) "the card at once, flying every which way. But with the army packed that tight.": 82 garis asap putih membentuk kipas ke pasukan (1840-1906); flash putih 1840-1846 (frac >0,8 sampai 34%); pasukan kecil di padang; ledakan oranye "tight."(1938) pada 1934 = -4 f mendahului kata; 
15. Take 22 (1968-2004; 65,6-66,8 dtk) "Not a single one misses.": hero berlengan menyilang di tembok (pose tahan 37 f; hanya alis turun 1990), awan jamur oranye naik dari puncak y=27% ke 15% tinggi layar (1968-1980) lalu stabil dengan luas 11-13% layar dan dasar putih menyala.

Aksi sinkron ringkas: 16 peristiwa terdata: 3 mendahului kata (-3, -4, -5 f: push papan, push lubang, ledakan), 7 tepat bersamaan (0 f: komandan masuk, buluh, 'Wrapped', 'into 82', letusan, mantel dirobek, mantel dilempar), 6 menyusul (+1, +2, +2, +3, +4, +8 f; terlama tamparan). Median selisih 0 f; 12 dari 16 dalam +-3 f.
Kontinuitas gerak: karakter benar-benar diam (residu setelah kompensasi kamera < 1% piksel) pada 25,3% frame valid (35,4% bila ambang 2%); 6 dari 22 take bermedian residu < 1% (take 4, 13, 15, 16, 18, 19; take 6, 10, 22 mendekati 1,0-1,2%). Karakter diam bukan momen kosong: selalu ditemani gerak kamera (push/drift) atau efek partikel; tahan pose 28-80 f dipakai pada kalimat penjelas ("watches", "umbrella"). 

## D. CAHAYA & WARNA

Metode: luminans = 0,2126R+0,7152G+0,0722B pada gamma-sRGB (0-1), area subtitle (66-74% tinggi) dikecualikan; "sorot" = 10% piksel terterang, "latar" = 90% sisanya; luas sorot = area blur(sigma 6)>0,75; vinyet = rerata tepi 12% / tengah 25-75%; hangat = rerata (R-B) di 10% terterang vs 30% tergelap.

### D1. Per take

| no | L rata | p5 | p50 | p95 | >0,8 % | >0,5 % | maks >0,8 % | sorot:latar (top10%/sisa) | luar:dalam (sisa/top10%) | luas blur>0,75 % | vinyet (tepi/tengah) | hangat sorot (R-B) | hangat bayangan (R-B) | saturasi |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.56 | 0.14 | 0.61 | 0.81 | 5.1 | 71.9 | 11.5 | 1.57 | 0.64 | 2.8 | 0.93 | +0.19 | +0.05 | 0.34 |
| 2 | 0.47 | 0.12 | 0.50 | 0.76 | 3.1 | 49.8 | 5.2 | 1.81 | 0.56 | 1.1 | 1.12 | -0.00 | -0.07 | 0.34 |
| 3 | 0.58 | 0.30 | 0.58 | 0.84 | 9.0 | 66.6 | 12.2 | 1.54 | 0.65 | 8.2 | 1.00 | +0.09 | +0.08 | 0.42 |
| 4 | 0.53 | 0.24 | 0.49 | 0.86 | 9.5 | 48.1 | 10.0 | 1.75 | 0.57 | 11.2 | 0.82 | +0.05 | +0.04 | 0.37 |
| 5 | 0.37 | 0.13 | 0.33 | 0.74 | 4.2 | 18.1 | 7.9 | 2.37 | 0.42 | 1.6 | 0.71 | +0.03 | -0.03 | 0.24 |
| 6 | 0.33 | 0.10 | 0.28 | 0.73 | 3.6 | 18.1 | 4.8 | 2.75 | 0.37 | 1.5 | 0.72 | +0.08 | -0.02 | 0.34 |
| 7 | 0.41 | 0.14 | 0.39 | 0.79 | 4.7 | 34.0 | 5.3 | 2.26 | 0.44 | 2.7 | 1.08 | +0.07 | +0.07 | 0.41 |
| 8 | 0.35 | 0.12 | 0.33 | 0.67 | 2.4 | 20.7 | 5.8 | 2.27 | 0.45 | 1.2 | 0.84 | +0.14 | +0.04 | 0.40 |
| 9 | 0.28 | 0.08 | 0.26 | 0.62 | 3.5 | 7.7 | 7.2 | 2.81 | 0.36 | 1.5 | 0.69 | +0.07 | -0.03 | 0.37 |
| 10 | 0.41 | 0.09 | 0.30 | 0.94 | 15.0 | 27.4 | 15.8 | 2.70 | 0.37 | 15.0 | 1.11 | +0.10 | +0.00 | 0.28 |
| 11 | 0.46 | 0.13 | 0.43 | 0.88 | 12.8 | 44.0 | 13.0 | 2.15 | 0.46 | 11.2 | 0.81 | +0.10 | +0.04 | 0.41 |
| 12 | 0.51 | 0.14 | 0.52 | 0.85 | 7.0 | 54.4 | 11.9 | 1.88 | 0.53 | 3.9 | 0.93 | +0.11 | -0.10 | 0.42 |
| 13 | 0.51 | 0.22 | 0.53 | 0.72 | 2.3 | 56.7 | 3.5 | 1.55 | 0.65 | 0.8 | 0.99 | +0.20 | +0.03 | 0.43 |
| 14 | 0.43 | 0.14 | 0.39 | 0.80 | 5.1 | 34.9 | 6.9 | 2.16 | 0.46 | 2.9 | 0.97 | +0.10 | +0.02 | 0.48 |
| 15 | 0.49 | 0.12 | 0.50 | 0.91 | 11.5 | 49.7 | 11.8 | 2.06 | 0.49 | 10.1 | 0.86 | -0.01 | +0.00 | 0.40 |
| 16 | 0.56 | 0.21 | 0.56 | 0.86 | 13.3 | 62.5 | 20.1 | 1.68 | 0.60 | 13.7 | 0.89 | +0.24 | -0.23 | 0.47 |
| 17 | 0.58 | 0.22 | 0.59 | 0.88 | 15.8 | 64.4 | 28.0 | 1.66 | 0.61 | 15.4 | 0.91 | +0.20 | +0.07 | 0.45 |
| 18 | 0.57 | 0.26 | 0.57 | 0.90 | 13.6 | 60.0 | 17.4 | 1.70 | 0.59 | 13.8 | 0.94 | +0.22 | -0.42 | 0.51 |
| 19 | 0.57 | 0.25 | 0.58 | 0.86 | 14.3 | 63.4 | 14.8 | 1.62 | 0.62 | 15.2 | 0.97 | +0.15 | -0.05 | 0.37 |
| 20 | 0.61 | 0.27 | 0.59 | 0.95 | 26.8 | 64.2 | 33.1 | 1.67 | 0.60 | 27.5 | 0.81 | +0.03 | -0.11 | 0.31 |
| 21 | 0.53 | 0.24 | 0.54 | 0.82 | 7.0 | 58.2 | 11.5 | 1.68 | 0.60 | 9.3 | 0.89 | +0.25 | -0.01 | 0.38 |
| 22 | 0.54 | 0.22 | 0.49 | 0.97 | 21.7 | 46.3 | 33.6 | 2.00 | 0.50 | 22.6 | 0.61 | +0.10 | -0.07 | 0.38 |


### D2. Ringkasan (2005 frame)

| ukuran | nilai |
|---|---|
| frame luminans rata < 0,25 | 5,7% |
| frame 0,25-0,5 | 54,7% |
| frame > 0,5 | 39,7% |
| luminans rata (min / rata / maks per frame) | 0,20 / 0,44 / 0,66 |
| p5 / p50 / p95 rata-rata per frame | 0,16 / 0,43 / 0,78 |
| piksel > 0,8 : rata / median / p90 / maks frame | 7,9% / 5,0% / 18,7% / 33,6% |
| piksel > 0,5 : rata / median / maks frame | 38,5% / 35,5% / 83,1% |
| rasio sorot:latar (top10% / sisa) rata, median, p10-p90 | 2,11, 2,06, 1,58-2,74 |
| frame dengan rasio > 2,5 / > 3 | 22% / 2,4% |
| rata luminans di luar sorot relatif dalam sorot | 0,50 |
| vinyet tepi/tengah rata | 0,85 (terendah per take: 0,61 take 22, 0,69 take 9, 0,71 take 5-6) |
| saturasi rata | 0,39 |
| hangat: R-B di sorot / di bayangan | +0,12 / -0,01 |
| pusat 5% terterang (rata) | x tersebar sigma 0,19 lebar, y = 42% tinggi (di sepertiga atas = langit/api), sigma 0,11 |

Arah & kualitas cahaya: matahari tinggi-rendah dari belakang-kiri (backlight / rim, bayangan rumput panjang menuju kamera-kanan, frame 255, 1215), bayangan keras berbatas tegas, lantai batu halaman (1218-1299) berbayangan diagonal panjang; kontras hangat (sorot kuning) vs bayangan netral-biru. Langit biru-putih (p95 0,95 pada 1109-1169 dan 1968-2004) = sumber terang terbesar, bukan subjek. Malam (876-1099): L 0,28, p5 0,08, lentera hangat 1,1% luas pada 0,82 vs 0,22 di luar (3,7:1), hujan garis vertikal sebagai volumetrik, biru-ungu dingin R-B bayangan -0,03. Kerucut lorong (241-388): berkas hangat pada lorong gerbang = 3,3% luas layar, 0,70 di dalam vs 0,32 di luar (2,2:1), kabut/debu di dalam berkas (volumetrik), terletak di lorong kiri-tengah, bukan di subjek (hero di kanan-bawah berkas). Ledakan/api: piksel > 0,9 hanya 1,7-3,5% luas layar tetapi tersebar 57-68% lebar (sinar radial, frame 1590-1635); flash putih 1840-1846 (piksel >0,8 naik ke 34%). Pantulan: tidak ada pantulan bidang; refleksi spekular pada helm. Bloom/glow: hanya pada api/ledakan, tidak pada siang. Kabut: asap putih sprite (ketinggian 20-35% layar) pada take 3-4, tidak bervolume. Grain: tidak ada. DOF: latar bukit/langit memudar lembut pada 30-100 (kedalaman medan dangkal rendah), karakter tajam. Color grading: hijau-biru jenuh siang (R/G/B 0,449/0,444/0,410), ungu-merah muda senja pada 740-860, biru-abu hujan pada malam.

Apa yang membuat cahaya terasa fokus (dan mana yang tidak): hanya melalui kontras luminans lokal, bukan sumber tunggal: rasio sorot:latar 2,8 pada malam dan 2,75 pada lorong vs 1,5-1,9 pada siang rata; vinyet 0,69-0,72 pada malam/lorong vs 0,93-1,08 pada siang. Siang rata (take 1,3,12,13,16-20) rasio 1,54-1,88 = menyebar. Target ideal kita (1 sumber dominan + sisa redup): rasio >= 3,5, luar:dalam <= 0,3, p50 <= 0,25, piksel > 0,5 <= 12%, vinyet <= 0,5 - video ini memenuhinya di 0 dari 22 take.

## E. EFEK & GRAFIS

- Subtitle: 186 kartu, 10,8 frame rata (min 3, max 26, median 11), 1-3 kata sekaligus (kartu 1 kata dominan; "an army", "for his fort.", "with a string." 2-3 kata), tampil terus sepanjang video (100% frame), nol jeda antar kartu. Lebar rata 286 px (40% lebar), tinggi kotak putih median 70 px (termasuk turun naik huruf; tinggi ascender ~34 px), font sans tebal gaya Arial Black/Helvetica Black, putih #FFF + outline hitam ~4 px + bayangan lembut; posisi: tengah x, y atas 862 / bawah 927 px dari 1280 -> pusat 70% tinggi (di sepertiga bawah, di bawah kaki karakter). Animasi masuk: tidak ada (ganti seketika; lebar/jumlah piksel konstan pada 6 frame pertama). Penekanan kata: tidak ada perubahan warna/ukuran; tanda baca (. , ?) dipertahankan; kartu akhir kalimat lebih panjang (16-26 f vs 5-11 f) = jeda napas narator.
- Judul/kartu: tidak ada. Tidak ada logo/watermark.
- Partikel: asap putih sprite (take 3-4), percikan asah (take 5), cipratan merah-tanah + helm terbang (777-795), hujan (take 9), serpihan kertas/rumput, ledakan oranye 3D volumetrik, 82 garis asap putih.
- Retakan: tidak ada. Flash: putih 1840-1846 (7 f) dan kilau di ledakan 1934. Getar: hanya dampak.
- Cincin radial merah + vinyet gelap pada 777-781: kejadian VFX 2D; luminans turun 19% (0,395 -> 0,32) selama 18 f lalu pulih 0,42 pada 791.
- Dissolve: 8 f rata; tak ada flash/glow pada dissolve.
- Color grading: konsisten per fase waktu: siang biru-hijau, senja ungu-merah muda (740-860), malam biru-gelap, pagi oranye-ungu (1109-1169), siang sore emas (1176-1300).
- Motion blur: terlihat pada whip dan roket (garis asap). DOF: hanya latar jauh.

## F. RESEP (angka untuk ditiru)

1. Transisi default = cross-dissolve 6-10 frame (median 8); jatuhkan PUSAT transisi 0-5 frame dari onset kata pertama klausa baru (90% dalam +-5 f); jangan pakai hard cut.
2. Untuk perpindahan lokasi di dalam satu kalimat pakai foreground-wipe 3-9 frame: benda besar (papan, tembok, kepala karakter, kepulan asap) menutup 100% layar sambil kamera 100-380%/dtk; arah benda = arah gerak kamera.
3. Ritme take: median 1,8 dtk, 55% < 2 dtk; sisipkan 3 take panjang 7-15 dtk (aksi berurutan, kamera tetap bergerak 90% waktu); 5 take klimaks rata 1,6 dtk dengan satu take 0,5 dtk pada letusan.
4. Push-in punch pada kata kunci: 1,6-1,8x dalam 16-26 frame, ease-out kuadrat P=1-(1-t)^2, puncak kecepatan di frame pertama (1,4-2,4 ln/dtk); mulai 2-3 frame SEBELUM kata.
5. Push biasa selama kalimat: 1,06-1,3x dalam 0,5-1,0 dtk (14 f median); 40% waktu push, 29% pull, hanya 18% diam ketat; setelah satu push selalu ada 1 drift/diam 1-2 dtk.
6. Pull-out reveal: 0,6-0,8x dalam 15-27 frame, ease-in-out kuadrat, dipicu kata kerja dampak ("slaps" +8 f).
7. Dutch roll ancaman: -23 deg dalam 32 frame (linear lambat) sekali per video; roll normal <= 3 deg; roll 12 deg per 0,5 dtk maksimum.
8. Kamera tidak digenggam: amplitudo frekuensi-tinggi 0,02%; getar HANYA pada dampak: 4-7 frame, +-1-3% lebar & +-1-3 deg, tanpa peluruhan.
9. Dampak fisik (tamparan): antisipasi 11 f, impak 5 f dengan cincin radial merah, luminans -19% selama 18 f, vinyet, objek terlempar 12 f; kamera pull-out + konten geser kanan 19% selama 80 f mengikuti.
10. Aksi vs kata: aksi visual mulai 0-5 f sebelum kata; dampak yang berat menyusul 8 f; ledakan klimaks boleh mendahului 4 f; jangan menunda aksi >10 f.
11. Pose tahan: 25% frame karakter benar-benar diam; tahan 28-80 f pada kalimat penjelas sambil kamera drift/push; ekspresi ganti pose-ke-pose tiap 30-45 f (komandan: marah -> bingung); tanpa lip-sync, mulut hanya buka-tutup.
12. Subtitle: kartu per 10-11 frame, 1-3 kata, nol jeda, tanpa animasi masuk, putih + outline hitam 4 px, huruf ascender 34 px (font ~46 px) di 720x1280, pusat y 70%, kartu akhir kalimat 16-26 f.
13. Cahaya fokus (disarankan; video ini tidak melakukannya): lorong 3,3% area 0,70 vs 0,32 -> naikkan ke rasio sorot:latar >= 3,5, luar:dalam <= 0,25, mean L 0,22-0,28, piksel > 0,5 <= 12%, vinyet 0,5-0,7; malam: lentera 1% luas 0,82 vs 0,22 (3,7:1) + hujan sebagai volumetrik.
14. Klimaks ledakan 3 tahap: flash putih 7 f (piksel >0,8 -> 34%), ledakan oranye (sinar/bloom 57-68% lebar), awan jamur + karakter diam menyilang lengan 37 f tanpa transisi di akhir.
15. Grading per fase waktu: siang matahari backlight + bayangan panjang keras, saturasi 0,39, hijau-biru; senja ungu-merah muda; malam biru dingin dengan satu titik hangat (R-B sorot +0,12 vs bayangan -0,01).
