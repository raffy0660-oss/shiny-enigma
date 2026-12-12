# 13 - Why Sailors Carried Storm Oil

Sumber: `Why Sailors Carried Storm Oil.mp4` - 720x1280 (9:16), 30 fps, 1937 frame, 64,57 dtk (H.264 + AAC). Semua 1937 frame dianalisis tanpa subsampling: histogram HSV 8x4x8 + selisih piksel tiap pasangan frame; optical flow Lucas-Kanade (300 titik, RANSAC similarity) di 270x480; statistik luminans/sorot per frame (Rec.709 pada sRGB, tanpa linearisasi); residu gerak subjek setelah kompensasi kamera (135x240); deteksi pergantian subtitle di band y 64-78%. Semua batas transisi dicek visual dengan strip frame berurutan (1 frame per sel). Data per frame: `13-why-sailors-carried-storm-oil.json`.

Konvensi: zoom = skala konten (x>1 push-in, x<1 pull-out), ln-skala per frame di JSON; pan = geseran kamera ke kanan (+) dalam % lebar layar; tilt-up = isi gambar turun (+) dalam % tinggi; roll = rotasi isi gambar (+ = searah jarum jam, artinya kamera roll berlawanan). Peringatan: gerak kamera video ini 3D "terbang menembus adegan" (kapal, dek, jendela); saat zoom > ~3x atau inlier LK < 0,5 angka zoom/pan hanya perkiraan kasar (benda memenuhi layar, parallax kuat), bentuk easing tetap dapat dipercaya.

Catatan jenis video: ini BUKAN gaya noir/detektif. Gaya: kartun 3D cerah (karakter 2D bergaris hitam tebal, kepala bulat putih, tubuh stik, di dunia 3D bergaya cel), warna jenuh (saturasi rata-rata 0,65), siang cerah di paruh pertama lalu malam badai biru.

## Ringkasan (8 temuan)
1. 16 shot dipisah 15 transisi (101 frame = 5,2% durasi); rata-rata 3,83 dtk, median 3,47, min 0,37, maks 8,33; 12,5% shot < 1 dtk (2 dari 16), 12,5% < 2 dtk. Ritme TIDAK memendek menuju klimaks: sepertiga awal 4,35 dtk, tengah 2,53, akhir 4,85; shot terakhir (ombak + ledakan) justru terpanjang, 8,33 dtk.
2. Tidak ada hard cut murni. 14 dissolve 5-9 frame (median 7 f = 0,23 dtk) + 1 foreground wipe (kepala kapten, f798, 1 f) + 1 foreground-wipe berjalan (kepala bajak laut f711-717) di dalam shot 6. Kata di subtitle selalu berganti di tengah dissolve (median selisih -1 f, semua dalam +-6 f).
3. Kamera nyaris tak pernah diam: diam (< 2,5 %/dtk) hanya 8,9% frame; hanyut lambat 2,5-12 %/dtk 34,9%; gerak 12-40 %/dtk 29,5%; cepat > 40 %/dtk 26,6%. Arah dominan: push-in 50%, pull-out 19%, pan/tilt 22%. Tak ada shake (jitter HF 0,01-0,04 %/frame di shot yang tenang; 0,57 di shot terbang).
4. Gerak khas = "terbang menembus": satu shot memuat 3-4 adegan (mis. f0-176: koki menuang -> tilt-down lambung -> laut -> whip kiri -> push-in 11x ke kapal bajak laut -> bendera -> kru). Easing hampir selalu ease-in-out (cubic-bezier ~(0.4, 0, 0.5, 1)), ada varian ease-out cepat (0.5, 0.6, 0.4, 1).
5. Cahaya TIDAK fokus: lum rata-rata 0,40; frame < 0,25 = 5,5%, 0,25-0,5 = 74,0%, > 0,5 = 20,5%; rasio sorot:latar rata-rata 2,0:1 (komponen terang terhubung vs sisanya), top-10%:bawah-50% = 4,1:1; frame dengan rasio >= 3:1 hanya 4,1%. Vinyet tengah:pojok 1,52 (gelap di tepi atas, terutama adegan badai).
6. Paling "terfokus": shot 11 (kapal dari bawah) lum 0,18, 40% piksel < 0,1, rasio 2,6:1, hanya 3% piksel > 0,5; shot 10 (dek badai) rasio 2,6:1, sorot 3,7% layar. Bahkan itu masih jauh dari ideal (rasio 6-10:1, lum 0,10-0,20).
7. Efek: petir 5x (f866, 1181, 1219, 1259, 1287) berupa lonjakan lum +0,06 s.d. +0,11 selama ~8 frame, berdenyut ganda; sinar bulan diagonal 25-30 deg dari vertikal di shot 16; ledakan 2D (asap putih + bola api oranye) f1896-1936. Tidak ada grain; motion blur nol (Laplacian tidak turun saat kamera 60+ %/dtk).
8. Subtitle: putih tebal + outline hitam, 1-3 kata, 2,87 pergantian/dtk (median 10 f = 0,33 dtk), y tengah 70,4% tinggi, ganti instan tanpa animasi masuk. Aksi biasanya sejajar kata (selisih -6 s.d. +6 f); aksi minyak mendahului kata "oil" ~15 f.

## A. SHOT & TRANSISI

### A1. Transisi (frame awal-akhir = frame yang berisi campuran/sapuan)
| frame | detik | panjang (f) | jenis |
|---|---|---|---|
| 177-183 | 5.90-6.13 | 7 | dissolve |
| 381-389 | 12.70-13.00 | 9 | dissolve |
| 493-498 | 16.43-16.63 | 6 | dissolve |
| 562-566 | 18.73-18.90 | 5 | dissolve+swing |
| 679-686 | 22.63-22.90 | 8 | dissolve |
| 798-798 | 26.60-26.63 | 1 | foreground wipe (kepala kapten) |
| 810-816 | 27.00-27.23 | 7 | dissolve |
| 893-898 | 29.77-29.97 | 6 | dissolve |
| 921-927 | 30.70-30.93 | 7 | dissolve |
| 1099-1103 | 36.63-36.80 | 5 | dissolve |
| 1169-1175 | 38.97-39.20 | 7 | dissolve |
| 1281-1288 | 42.70-42.97 | 8 | dissolve |
| 1494-1500 | 49.80-50.03 | 7 | dissolve |
| 1570-1578 | 52.33-52.63 | 9 | dissolve |
| 1678-1686 | 55.93-56.23 | 9 | dissolve |

Apa yang membuat mulus:
- Dissolve f177-183, 381-389, 493-498, 679-686, 810-816, 893-898, 921-927, 1099-1103, 1169-1175, 1281-1288, 1570-1578, 1678-1686: crossfade linier 5-9 frame, tanpa getar/flash. Komposisi dicocokkan: titik fokus lama dan baru di area yang sama (mis. f493-498: kepala koki di kiri-tengah -> koki di tengah; f1494-1500: kepala koki bulat di tengah -> mangkuk bulat top-down yang sama di tengah = match-cut bentuk bulat; f1281-1288: jendela bundar menjadi jendela bundar dapur; f1570-1578: bola gelembung kuning -> kapal di sisi kanan-atas).
- f562-566: dissolve 5 frame DI TENGAH gerak kamera whip tilt-down (isi 100-125 %/dtk): panci masih transparan di pojok kiri-atas sementara kamera sudah di laut. Gerak yang sama (turun) membuat sambungan tak terlihat.
- f711-717: foreground wipe di dalam shot 6: bajak laut berbandana biru di latar depan membesar (f708-711) dan keluar ke kiri; di belakangnya adegan kapten bajak laut sudah ada. Benda yang menutup layar = karakter 3D yang sama yang tadi jadi subjek.
- f794-799: zoom-through wajah kapten (kepala memenuhi bawah-tengah di f797-798, 1 frame wipe di f798), lalu f799 sudut baru dari atas meriam menghadap laut (cut tersembunyi di balik kepala + arah gerak maju yang sama).
- f0-176 (shot 1) dan f567-678 (shot 5) adalah satu pengambilan kamera kontinu yang menembus beberapa tempat: tidak ada potongan, hanya kamera terbang (whip kiri f67-72 dengan lambung kapal sebagai foreground wipe).
- Hampir semua transisi mulai +-4 frame dari pergantian kata subtitle; kata baru muncul di tengah dissolve.

### A2. Tabel shot
| no | frame | dur (dtk) | skala | sudut | lokasi | apa yang terjadi |
|---|---|---|---|---|---|---|
| 1 | 0-176 | 5.90 | MS rendah -> ECU lambung -> CU laut -> WS kapal -> ECU bendera -> MS kru | low -> eye -> low | dek kapal koki -> laut -> kapal bajak laut | Koki putih menuang minyak dari panci; kamera tilt-down mengikuti aliran minyak sepanjang lambung kapal ke laut, percikan, whip kiri, push-in ke kapal bajak laut (layar oranye), terus ke bendera tengkorak dan kucing bajak laut di latar depan |
| 2 | 184-380 | 6.57 | MS/WS | eye, sedikit low (akhir: low menengadah ke langit) | dek kapal koki, siang cerah | Kapten (biru) mencengkeram kerah koki; koki datar; push-in lambat saat kapten bicara; koki menunjuk awan; tilt-up + pull-out ke langit gelap |
| 3 | 390-492 | 3.43 | CU (two-shot) | low sedikit | dek, langit mendung | Kapten panik lalu berteriak (mulut membuka-menutup), koki memutar mata/mendongak, kamera hampir diam (push 1,05x) |
| 4 | 499-561 | 2.10 | MS | high ringan | dek | Koki menuang minyak hijau dari panci ke laut; di akhir kamera whip tilt-down mengikuti aliran minyak |
| 5 | 567-678 | 3.73 | MS -> aerial -> WS -> MS | eye -> high/top-down -> high -> eye | kapal korban, badai mulai | Kapten di pagar, kait tambat melayang, kamera terbang ke buritan 'GRAVY BOAT' (aerial), turun ke dek, koki di ujung dek, kait berdentang, pan ke kapten di roda kemudi, roda berputar |
| 6 | 687-797 | 3.70 | MS -> CU | eye -> low | dek kapal bajak laut, langit gelap | Bajak laut tertawa memegang gelas; kamera menembus mereka (foreground wipe oleh kepala berbandana biru), kapten bajak laut (topi bulu) berbicara dengan meriam kuning, ia mendekat ke kamera dan mengedip |
| 7 | 799-809 | 0.37 | WS (POV di atas meriam) | low | laut, senja badai | Laut dengan kapal korban di kejauhan, dua garis ombak/buih, kamera maju |
| 8 | 817-892 | 2.53 | WS | eye (permukaan laut) | laut badai malam | Kapal kecil di laut bergelombang, ombak naik, petir (f866)  |
| 9 | 899-920 | 0.73 | MS | high | dek kemudi, badai | Kru mengikat diri ke roda kemudi/tiang (pendek, 22 f) |
| 10 | 928-1098 | 5.70 | MS -> top-down diagonal -> WS aerial | high, Dutch (roll s.d. +34 deg) | dek, laut badai | Koki di dek badai, bocah jas hujan kuning masuk, koki mengangkat panci dan menuang sedikit-sedikit di sisi lambung; kamera berputar (roll), jatuh sepanjang lambung; jejak minyak kuning di air |
| 11 | 1104-1168 | 2.17 | WS | low (menengadah) | laut badai, malam | Kapal bajak laut dari bawah; bajak laut berayun dengan tali ke kapal korban, kamera push+pan mengikuti |
| 12 | 1176-1280 | 3.50 | WS | eye | laut malam | Kapal jauh + dua lentera cyan/oranye, ombak raksasa naik di belakang, 3 kali petir (f1181, 1219, 1259) |
| 13 | 1289-1493 | 6.83 | CU jendela -> MS lebar -> MS -> CU | eye | dapur kapal (hangat, lentera) | Jendela bundar -> kamera mundur+pan kanan ke koki di dapur; mengaduk, mengangkat kaleng STORM OIL, menuang ke mangkuk, meniup sup (riak), push-in lalu tilt-down ke mangkuk |
| 14 | 1501-1569 | 2.30 | ECU -> CU top-down | top-down | meja kayu oranye | Permukaan sup/minyak dari atas, cincin riak; zoom-in 2,6x hingga cairan memenuhi layar |
| 15 | 1579-1677 | 3.30 | WS | low (sejajar laut) | laut badai | Kapal merah-putih di lereng ombak, jejak oranye minyak di belakang, percikan buih di kanan (f1606) |
| 16 | 1687-1936 | 8.33 | WS | low -> sedikit high | laut badai malam | Kapal naik di punggung ombak (roll ~17 deg), tilt-up, lalu kamera mundur+naik: ombak 'melengkung' 50 yard di belakang, sinar cahaya diagonal, ledakan awan putih + bola api oranye di kapal bajak laut (f1896-1936) |

Statistik durasi shot (16 shot, tidak termasuk dissolve): median 3,47 dtk, rata-rata 3,83, min 0,37 (shot 7), maks 8,33 (shot 16); 12,5% < 1 dtk; 12,5% < 2 dtk (shot 7 = 0,37, shot 9 = 0,73). Pola ritme: 5,9 - 6,6 - 3,4 - 2,1 - 3,7 - 3,7 - 0,4 - 2,5 - 0,7 - 5,7 - 2,2 - 3,5 - 6,8 - 2,3 - 3,3 - 8,3. Rata-rata paruh 1 (shot 1-8) 3,54 dtk, paruh 2 (shot 9-16) 4,11 dtk: bukan memendek. Satu transisi tiap 4,3 dtk. Shot sangat pendek (7 dan 9) dipakai sebagai "sambungan" (cut tersembunyi di balik kepala) bukan sebagai ritme. Dalam satu shot ada rata-rata ~5 segmen gerak kamera (lihat B).

## B. KAMERA

Segmen gerak (otomatis dari kurva per frame, dibersihkan; 'drift/diam' = gerak < 3% total; puncak = kecepatan maks; zoom dalam %/dtk untuk push/pull, pan/tilt dalam %/dtk). Kurva penuh (zoom_ln, pan_x, tilt_y, roll per frame) ada di JSON.
| shot | frame | detik | gerak | zoom total | pan x % | tilt y % | roll deg | puncak | easing |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-29 | 0.00-1.00 | pull-out | x0.63 | -21 | -38 | +5.7 | 142 | ease-in |
| 1 | 30-49 | 1.00-1.67 | tilt-down | x0.76 | -28 | -42 | -7.2 | 134 | ease-out |
| 1 | 50-55 | 1.67-1.87 | drift/diam | x1.01 | -0 | -0 | +0.2 | 10 | - |
| 1 | 56-79 | 1.87-2.67 | pan kiri | x1.22 | -73 | +27 | +7.2 | 125 | ease-in-out |
| 1 | 80-137 | 2.67-4.60 | push-in | x11.53 | -13 | +1 | +1.9 | 231 | ease-in-out |
| 1 | 143-176 | 4.77-5.90 | push-in | x1.05 | -0 | -0 | -0.2 | 8 | ease-in-out |
| 2 | 184-211 | 6.13-7.07 | pan kanan | x1.11 | +42 | -2 | +0.2 | 71 | ease-out |
| 2 | 212-246 | 7.07-8.23 | roll (konten CW) | x1.01 | +1 | +0 | +8.3 | 11 | ease-out |
| 2 | 247-255 | 8.23-8.53 | drift/diam | x1.00 | -0 | -0 | +0.1 |  | - |
| 2 | 256-264 | 8.53-8.83 | drift/diam | x1.00 | -1 | +0 | +0.6 | 3 | - |
| 2 | 265-270 | 8.83-9.03 | drift/diam | x1.01 | -0 | -0 | +0.2 | 4 | - |
| 2 | 271-276 | 9.03-9.23 | drift/diam | x1.00 | +0 | +0 | +0.1 |  | - |
| 2 | 277-330 | 9.23-11.03 | push-in | x1.54 | +14 | +6 | -6.8 | 50 | ease-in-out |
| 2 | 331-336 | 11.03-11.23 | drift/diam | x1.00 | +1 | +2 | -0.5 | 10 | - |
| 2 | 337-380 | 11.23-12.70 | pull-out | x0.36 | +16 | +43 | -9.0 | 129 | ease-in-out |
| 3 | 390-436 | 13.00-14.57 | push-in | x1.06 | -2 | -0 | -0.7 | 6 | ease-out |
| 3 | 437-451 | 14.57-15.07 | pan kiri | x1.02 | -3 | -1 | -0.5 | 7 | linear |
| 3 | 452-478 | 15.07-15.97 | push-in | x1.03 | -2 | -0 | +0.3 | 4 | linear |
| 3 | 479-484 | 15.97-16.17 | drift/diam | x1.00 | +0 | +0 | -0.3 |  | - |
| 3 | 485-492 | 16.17-16.43 | drift/diam | x1.01 | +0 | -0 | -0.2 | 8 | - |
| 4 | 499-546 | 16.63-18.23 | push-in | x1.30 | -1 | +2 | +2.1 | 26 | ease-out |
| 4 | 547-555 | 18.23-18.53 | pull-out | x0.90 | +6 | -8 | -0.0 | 83 | ease-in |
| 4 | 556-561 | 18.53-18.73 | tilt-down | x0.84 | +21 | -24 | -2.4 | 128 | linear |
| 5 | 567-576 | 18.90-19.23 | pan kanan | x0.99 | +19 | -9 | -0.3 | 98 | ease-in |
| 5 | 577-603 | 19.23-20.13 | push-in | x9.15 | +36 | -8 | -1.7 | 352 | ease-in |
| 5 | 604-610 | 20.13-20.37 | pan kiri | x1.03 | -15 | +4 | +1.3 | 73 | linear |
| 5 | 611-631 | 20.37-21.07 | pull-out | x0.24 | -84 | +9 | +6.0 | 296 | ease-in-out |
| 5 | 632-637 | 21.07-21.27 | drift/diam | x1.00 | +0 | +0 | -0.0 |  | - |
| 5 | 643-678 | 21.43-22.63 | push-in | x1.26 | +0 | +0 | -1.1 | 25 | ease-in-out |
| 6 | 687-797 | 22.90-26.60 | push-in | x4.90 | -16 | +34 | -5.5 | 374 | ease-in |
| 7 | 799-809 | 26.63-27.00 | push-in | x1.19 | -2 | +8 | -1.8 | 83 | ease-in |
| 8 | 817-829 | 27.23-27.67 | pull-out | x0.92 | +2 | -1 | +2.5 | 47 | ease-out |
| 8 | 830-870 | 27.67-29.03 | push-in | x1.17 | +1 | -3 | -0.1 | 16 | ease-in-out |
| 8 | 871-881 | 29.03-29.40 | drift/diam | x1.01 | +2 | +0 | -1.8 | 6 | - |
| 8 | 882-892 | 29.40-29.77 | drift/diam | x1.02 | +1 | -0 | -0.5 | 9 | - |
| 9 | 899-920 | 29.97-30.70 | push-in | x1.30 | -0 | +0 | -0.1 | 38 | linear |
| 10 | 928-974 | 30.93-32.50 | pan kiri | x0.93 | -30 | -4 | -16.6 | 61 | ease-in |
| 10 | 975-987 | 32.50-32.93 | pan kanan | x0.89 | +17 | +1 | -4.7 | 76 | ease-out |
| 10 | 988-1031 | 32.93-34.40 | roll (konten CW) | x1.03 | -2 | +1 | +34.1 | 34 | ease-in |
| 10 | 1032-1040 | 34.40-34.70 | pan kiri | x0.86 | -22 | +6 | +9.0 | 83 | linear |
| 10 | 1041-1098 | 34.70-36.63 | pull-out | x0.37 | -20 | +13 | -26.0 | 88 | ease-in-out |
| 11 | 1104-1137 | 36.80-37.93 | push-in | x1.82 | +32 | +6 | +0.9 | 82 | ease-in-out |
| 11 | 1138-1148 | 37.93-38.30 | pan kanan | x1.26 | +25 | +8 | +0.8 | 76 | linear |
| 11 | 1149-1160 | 38.30-38.70 | push-in | x1.11 | +4 | +2 | +3.1 | 44 | ease-out |
| 11 | 1161-1168 | 38.70-38.97 | pan kiri | x1.00 | -5 | -1 | +0.3 | 32 | ease-in |
| 12 | 1181-1191 | 39.37-39.73 | drift/diam | x1.00 | +0 | +0 | -0.1 |  | - |
| 12 | 1192-1203 | 39.73-40.13 | drift/diam | x0.98 | +1 | +1 | -1.2 | 7 | - |
| 12 | 1204-1209 | 40.13-40.33 | drift/diam | x1.00 | +1 | +1 | -0.6 | 7 | - |
| 12 | 1220-1231 | 40.67-41.07 | roll (konten CCW) | x1.01 | +3 | +3 | -3.2 | 11 | ease-out |
| 12 | 1232-1238 | 41.07-41.30 | drift/diam | x1.00 | +1 | +1 | -0.8 | 5 | - |
| 12 | 1239-1275 | 41.30-42.53 | push-in | x1.08 | +2 | -0 | -2.2 | 9 | ease-in-out |
| 13 | 1289-1297 | 42.97-43.27 | pull-out | x0.70 | +24 | -6 | +0.3 | 141 | linear |
| 13 | 1298-1303 | 43.27-43.47 | pan kanan | x0.82 | +20 | -5 | +0.4 | 106 | linear |
| 13 | 1304-1346 | 43.47-44.90 | pull-out | x0.64 | +16 | -6 | +1.6 | 81 | ease-out |
| 13 | 1347-1408 | 44.90-46.97 | push-in | x1.93 | +0 | +6 | +1.2 | 50 | ease-in-out |
| 13 | 1409-1422 | 46.97-47.43 | pan kanan | x1.01 | +6 | +0 | -0.6 | 24 | ease-in-out |
| 13 | 1423-1438 | 47.43-47.97 | pan kiri | x0.98 | -7 | +0 | -0.2 | 24 | ease-out |
| 13 | 1439-1446 | 47.97-48.23 | drift/diam | x1.00 | +1 | +1 | -0.1 | 4 | - |
| 13 | 1447-1458 | 48.23-48.63 | tilt-down | x1.02 | +0 | -8 | +0.2 | 27 | ease-in-out |
| 13 | 1459-1493 | 48.63-49.80 | push-in | x1.22 | -0 | -1 | +1.4 | 20 | linear |
| 14 | 1501-1561 | 50.03-52.07 | push-in | x2.64 | +2 | -19 | -2.3 | 85 | ease-in |
| 14 | 1562-1569 | 52.07-52.33 | drift/diam | x1.00 | -0 | +0 | +0.1 |  | - |
| 15 | 1579-1604 | 52.63-53.50 | pan kanan | x0.85 | +23 | +9 | +1.4 | 40 | ease-in-out |
| 15 | 1605-1614 | 53.50-53.83 | pull-out | x0.96 | +3 | +1 | +1.2 | 15 | linear |
| 15 | 1615-1677 | 53.83-55.93 | roll (konten CW) | x0.97 | +3 | +2 | +12.3 | 8 | linear |
| 16 | 1687-1700 | 56.23-56.70 | drift/diam | x0.98 | +1 | -1 | -1.6 | 10 | - |
| 16 | 1701-1771 | 56.70-59.07 | push-in | x1.61 | -3 | -18 | -6.8 | 37 | ease-in |
| 16 | 1772-1784 | 59.07-59.50 | roll (konten CW) | x1.04 | +2 | -1 | +10.4 | 31 | ease-in-out |
| 16 | 1785-1790 | 59.50-59.70 | push-in | x1.03 | -0 | +3 | +1.4 | 19 | linear |
| 16 | 1791-1807 | 59.70-60.27 | tilt-up | x0.95 | +0 | +14 | +1.3 | 28 | linear |
| 16 | 1808-1851 | 60.27-61.73 | pull-out | x0.28 | -47 | +27 | -6.8 | 171 | ease-in-out |
| 16 | 1852-1859 | 61.73-62.00 | drift/diam | x1.01 | +1 | -0 | -0.0 | 5 | - |
| 16 | 1860-1876 | 62.00-62.57 | drift/diam | x1.01 | +2 | +0 | +0.5 | 4 | - |
| 16 | 1877-1884 | 62.57-62.83 | drift/diam | x1.00 | +1 | +0 | +0.4 |  | - |
| 16 | 1885-1893 | 62.83-63.13 | drift/diam | x0.99 | +1 | +1 | +0.8 | 4 | - |
| 16 | 1899-1912 | 63.30-63.77 | drift/diam | x0.98 | +0 | +1 | +0.3 | 5 | - |
| 16 | 1913-1936 | 63.77-64.57 | push-in | x1.08 | -1 | -2 | +1.1 | 18 | ease-out |

### Bentuk easing (fit cubic-bezier CSS pada kurva kumulatif zoom; galat RMS 0,004-0,010)
- Push-in lambat saat dialog (f277-330, x1,55 dalam 54 f = 1,8 dtk; f1347-1408, x1,93 dalam 62 f): ease-in-out, bezier(0.6,0,0.7,1) dan (0.4,0.1,0.6,0.9). Kecepatan puncak 0,42-0,49 ln/dtk di 60-70% durasi.
- Push-in cepat ke kapal (f80-137, x11,5 dalam 58 f, 1,9 dtk): bezier(0.5,0.6,0.4,1.0) = ease-out kuat; progres 35% / 78% / 97% pada 25 / 50 / 75% waktu; puncak 2,2 ln/dtk di sepertiga awal.
- Pull-out + tilt-up ke langit (f337-380, x0,36): bezier(0.3,0.1,0.3,0.7); pull-out crane ombak (f1808-1851, x0,28): bezier(0.5,0.4,0.2,0.8) = start cepat, puncak -1,6 ln/dtk di 15-35% waktu.
- Zoom-in ke sup (f1501-1561, x2,64): bezier(0.5,0.6,0.4,0) = ease-in (makin cepat; 0,24 -> 0,75 ln/dtk) hingga cairan memenuhi layar lalu dissolve.
- Pull-back dapur (f1289-1346, x0,64): bezier(0.2,0.5,0.4,1) = ease-out.
- Push-in kecil saat tahan (f390-436 x1,06; f143-176 x1,05): linear/ease-out, 4-7 %/dtk; ini "napas kamera" agar adegan dialog tidak beku.
- Rumus yang bisa ditiru: progres p(t) = cubic-bezier(0.4, 0, 0.5, 1) untuk gerak sedang; (0.5, 0.6, 0.4, 1) untuk dorongan cepat; (0.5, 0.6, 0.4, 0) untuk zoom-in yang berakhir di tabrakan/dissolve.

### Hitungan
- % waktu: diam (< 2,5 %/dtk) 8,9%; hanyut lambat 2,5-12 %/dtk 34,9%; sedang 12-40 %/dtk 29,5%; cepat > 40 %/dtk 26,6%.
- Arah dominan (frame terestimasi): push-in 50,2%, pull-out 18,5%, pan/tilt 22,4%, sisa diam.
- Zoom total tipikal per gerakan: push dialog 1,05-1,55x (1-2 dtk); push dramatis 4,9-11,5x (2-3,7 dtk, f80-137, f687-797, f577-603); pull-out 0,24-0,36x (1-1,5 dtk).
- Kecepatan puncak: zoom 2,3-3,7 ln/dtk (f80-137: 2,3; f577-603: 3,5; f687-797: 3,7); pan 125-200 %lebar/dtk (f56-79: -73 % dalam 24 f; f604-631); tilt ~128 %/dtk (f547-561 whip turun).
- Roll: lambat 8-13 deg dalam 1-2 dtk di shot dialog (f212-246: 8,3 deg; f1615-1677: 12,3 deg); ayun besar 34 deg (f988-1031, shot 10) dan -26 deg (f1059-1098); roll kapal naik ombak 10-17 deg (f1766-1796). Roll rms 9 deg/dtk, maks 53 deg/dtk.
- Shake: tidak ada. Jitter HF (sisa dari rata-rata bergerak 9 frame) 0,014-0,04 % lebar/frame di shot tenang (3, 8, 9, 12); 0,1-0,57 di shot terbang karena error estimasi, bukan getar. Ledakan f1896 tanpa getar layar (pan < 0,3 %/frame).
- Gerak kamera vs subjek: karakter selalu bergerak sendiri (lihat C); parallax latar jelas di shot 1, 5, 10 (lambung/tiang dek bergeser lebih cepat dari karakter), shot 6 (kepala bajak laut latar depan lewat 2-3x lebih cepat dari kapten).

## C. AKSI / ANIMASI KARAKTER

Catatan: angka mikro-animasi (frame, % ) pada tabel di bawah adalah perkiraan visual dari strip frame berurutan (galat sekitar +-30%); angka kamera/cahaya/transisi terukur.

Karakter: kepala bulat putih, mata titik dengan alis-garis (ekspresi sederhana tapi lincah), tubuh stik/kostum; koki putih (narator, wajah datar), kapten biru (ekspresif), bajak laut. Garis hitam tebal 2D di dunia 3D. Lip-sync: HANYA karakter yang berbicara di dalam adegan (kapten f396-490, kapten bajak laut f720-797) membuka-menutup mulut tiap ~4-6 frame; koki/narator tidak memakai lip-sync (wajah datar, mulut tertutup), narasi = suara luar.

Persen aksi: 0 dari 16 shot karakternya benar-benar diam; hanya 1,9% frame (raw diff < 0,004) tanpa gerak apa pun, satu-satunya run >= 6 frame = f1271-1279 (kapal jauh). Shot 8 dan 12 (kapal jauh, tanpa karakter terlihat) punya 37% dan 46% frame tanpa residu gerak. Residu gerak subjek (setelah kompensasi kamera) rata-rata 0,012-0,043 (skala 0-1) per shot; tertinggi shot 5 (0,043), terendah shot 12 (0,012).

### Adegan per detik (aksi -> kata)
| shot / frame | detik | aksi | catatan animasi | hubungan dg narasi |
|---|---|---|---|---|
| 1 / 0-24 | 0,00-0,80 | Koki memiringkan panci, minyak mengucur | Panci miring bertahap sepanjang f0-24; aliran minyak muncul ~f12-22 | Aksi mendahului kata "oil" (f30) ~15 f = 0,5 dtk |
| 1 / 24-66 | 0,80-2,20 | Kamera tilt-down mengikuti aliran minyak ke laut; riak f36; percikan putih f46-66 (puluhan tetesan 2D + cincin buih lebar ~35% layar, hidup ~20 f) | Partikel 2D bergaris, gravitasi ke bawah; cincin melebar linear | Percikan mulai +4 f setelah kata "the sea" (f42) |
| 1 / 67-101 | 2,23-3,37 | Whip kiri menyingkap kapal bajak laut oranye, push-in 11x | Kapal bergoyang naik-turun ~1-2% tinggi; layar oranye berbintik | Muncul di kata "ship" (f72), kapal penuh di "close" (f90) |
| 1 / 102-176 | 3,40-5,87 | Bendera tengkorak (mulut bergigi) -> kru kecil tertawa dengan kucing bajak laut di latar depan | Kru tertawa: kepala bergoyang kecil serempak; kucing (bulu, mata hijau) berkedip; push-in 4,5% (f143-169) | Sejajar "behind them, he could hear the pirates laughing" (f102-170) |
| 2 / 184-211 | 6,13-7,03 | Koki masuk dari kanan (f187-192), kapten mencengkeram kerah (f198-210) | Gerak masuk 5 f ease-out; lengan kapten naik dalam 6-8 f; koki tetap tahan pose | "grabs" f180 (dissolve) -> tangan di kerah f198-204 = menyusul +18 f |
| 2 / 212-276 | 7,07-9,2 | Kapten bicara ("We're about to get boarded and you're making soup?"), koki datar, panci hijau di kanan | Koki hanya goyang tubuh +-1%; kapten kepala mengangguk ~2 siklus; f247-255 dan f271-276 pose tahan (karakter statis relatif kamera) | Bersamaan kata |
| 2 / 277-336 | 9,23-11,2 | Push-in x1,55 ke dua karakter, kapten mulut terbuka, koki masih datar | ease-in-out | Sejajar "He doesn't even look up" |
| 2 / 337-380 | 11,23-12,67 | Koki menunjuk ke awan (lengan naik 12 f, f340-352), kamera tilt-up + pull-out ke langit hitam | Lengan ke atas ease-out; tidak ada overshoot | "points at the black clouds" f342-354 = tepat |
| 3 / 390-492 | 13,0-16,4 | Kapten: netral -> alis naik, mulut "o" (f394-402) -> cemberut (f404-416) -> kaget mata lebar (f414-424) -> berteriak, mulut ternganga lebar (f424-490); koki: setengah mengantuk (f390-428), lalu topi koki miring ~25 deg dan mata tertutup 'menghela napas' (f430-490) | Ekspresi berganti tiap 6-12 f (pose-to-pose); mulut kapten berubah bentuk tiap 4-6 f; kepala kapten bergetar kecil saat berteriak | Mulut mulai buka f424 (kata "The captain" f424) = bersamaan; "yells" f438 |
| 4 / 499-561 | 16,6-18,7 | Koki menuang minyak hijau ke laut, memutar kepala, wajah datar | Panci miring bertahap; aliran terlihat f558 | "But" f556 dan kamera whip turun di "then a" f562 |
| 5 / 567-678 | 18,9-22,6 | Kait tambat melayang (f572-577), kamera terbang ke kapal 'GRAVY BOAT' (f577-603), turun ke dek, kait berdentang di pagar (f594-600, kilau bintang di ujung kait f583), kapten di roda kemudi, roda berputar (f645-678) | Kait melayang berayun; roda berputar searah | "grappling" f576-588; "clangs" f594 = tepat |
| 6 / 687-797 | 22,9-26,6 | Dua bajak laut tertawa memegang gelas (f690-711), gelas goyang; kamera menembus mereka; kapten bajak laut berbulu topi, meriam kuning di tangan; berbicara dengan kepala mengangguk, menyipit, lalu MENDEKAT ke kamera (f794-798) sambil mengedip | Tawa: badan membungkuk-menegak berulang (siklus ~8 f), mulut lebar; kapten: antisipasi mundur singkat (~2 f) lalu maju cepat ~5 f, kepala membesar ~2,5x | "Why waste a cannonball..." f726-790; maju ke kamera tepat di "free?" f792-798 |
| 8 / 817-892 | 27,2-29,7 | Kapal kecil naik-turun di ombak | Kapal naik-turun pelan; petir f866 (lum 0,27 -> 0,36) | "the mast" f862-872 |
| 9 / 899-920 | 29,97-30,7 | Kru mengikat tali ke roda dan tiang | gerak tangan kecil | "tying themselves" f900-912 |
| 10 / 928-975 | 30,9-32,5 | Koki di dek badai; bocah jas hujan kuning masuk dari kanan (f942-960); koki mengangkat panci (f962-978) | Gerak masuk linear 18 f; panci naik ease-out 12 f | "anything bolted down" f930-960; "he's still pouring" f966 |
| 10 / 976-1040 | 32,5-34,7 | Menuang sedikit-sedikit tiap sisi lambung; kamera roll +34 deg | Aliran kuning tipis, panci miring tiap ~25 f | "a little at a time. Always" f990-1040 |
| 10 / 1041-1098 | 34,7-36,6 | Kamera jatuh sepanjang lambung; jejak minyak (garis kuning di air); kapal oleng 8-10 deg | Kapal roll bergantian tiap ~30 f | "the side the wind is coming from" f1050-1095 |
| 11 / 1104-1168 | 36,8-39,0 | Bajak laut berbandana oranye berayun di tali ke kapal korban | Ayun pendulum satu busur ~1 dtk (f1138-1168), tali tegang | "the pirates swing into board" f1110-1140 |
| 12 / 1176-1280 | 39,2-42,7 | Kapal jauh, ombak raksasa naik (puncak ombak naik pelan) | Lampu cyan berkedip; 3 petir | "a wave big enough to swallow both ships rises out of the dark" f1176-1278 |
| 13 / 1289-1346 | 43,0-44,9 | Kamera mundur dari jendela, koki mengaduk panci | Sendok mengaduk melingkar; uap | "sailors really carried oil" |
| 13 / 1380-1410 | 46,0-47,0 | Koki mengangkat kaleng STORM OIL (merah, berlogo), menuang ke mangkuk | Kaleng muncul f1392-1398 | "storm" f1386-1398 = tepat |
| 13 / 1422-1458 | 47,4-48,6 | Koki meniup sup (embusan putih f1422-1436), riak di mangkuk | Embusan 2-3 puff tiap ~5 f; mangkuk bergetar | "blown" f1422 = tepat |
| 14 / 1501-1561 | 50,0-52,1 | Permukaan sup top-down, cincin riak 8-12 cincin, gelembung | Riak melebar bertahap; gelembung naik | "the oily spots stay perfectly smooth" |
| 15 / 1579-1677 | 52,6-55,9 | Kapal di lereng ombak, jejak oranye di belakang, buih memecah di kanan f1606-1620 | Buih naik 15 f; kapal diam relatif | "can't crash" f1620: gerak buih mendahului 14 f |
| 16 / 1740-1796 | 58,0-59,9 | Kapal naik di punggung ombak, kamera roll 17 deg, lalu 'diletakkan' | Kapal naik di punggung ombak (ease-in-out), lalu turun ringan | "lifts the ship... sets it down" f1758-1800 = tepat |
| 16 / 1808-1895 | 60,3-63,2 | Ombak melengkung 50 yard di belakang, garis-garis putih 2D mengalir, kapal bajak laut di kaki ombak | Garis ombak mengalir pelan | "and 50 yards behind it curls" f1812-1866 |
| 16 / 1896-1936 | 63,2-64,6 | Ledakan: puff putih f1896, kilatan f1900, bola api oranye f1904, asap naik cepat f1904-1912 lalu tahan, serpihan + perahu kertas jatuh f1914-1936 | FX 2D bergaris; mekar cepat 4 f lalu tahan; tanpa getar layar | "onto" f1902 = tepat; "pirates deck" f1912-1930 |

Ringkas: antisipasi ada pada gerak besar (panci, kapten mendekat, kait); overshoot hampir tidak ada (gerak berhenti di ease-out); squash/stretch tidak terlihat (kepala bulat kaku, hanya skala saat mendekat kamera); secondary motion: topi koki miring, bulu topi bajak laut, uap, tali; gerak massa/kerumunan: kru kecil tertawa serempak (f126-176) tanpa variasi besar. Siklus langkah: tidak ada adegan berjalan. Reaksi sekitar: percikan (f46-66), buih (f1606), uap, asap/ledakan, petir.

Hubungan aksi-narasi: gerak besar kamera dan perubahan adegan jatuh PERSIS di kata kunci (15 dari 15 transisi dalam +-6 f, 11 dalam +-3 f, median -1 f); aksi karakter yang mendahului narasi = aliran minyak (+15 f lebih awal) dan buih (14 f); yang menyusul = tangan kapten (+18 f). Karakter terus bergerak sepanjang kalimat (tidak ada momen beku); jeda diam hanya 9 frame (f1271-1279).

## D. CAHAYA & WARNA

Kolom: lum rata-rata; p5/p50/p95; % piksel > 0,8 (rata-rata / maks); % piksel > 0,5 (rata-rata / maks); rasio top-10%:bawah-50%; rasio sorot:latar (rata-rata komponen terang terhubung terhadap piksel di luar); luas sorot % layar; tengah:pojok (vinyet); rasio R/B di sorot dan di bayangan (hangat > 1 > dingin).
| shot | lum | p5/p50/p95 | >0,8 | >0,5 | top10:bot50 | sorot:latar | luas sorot | tengah:pojok | R/B sorot | R/B bayang |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.434 | 0.07/0.38/0.97 | 15.3% / 32.2% | 40% / 74% | 5.7 | 2.00 | 8.4% | 1.17 | 0.98 | 1.79 |
| 2 | 0.482 | 0.07/0.48/0.97 | 18.7% / 24.6% | 48% / 59% | 4.2 | 1.96 | 7.2% | 1.28 | 1.03 | 1.72 |
| 3 | 0.452 | 0.11/0.35/1.00 | 16.8% / 18.4% | 36% / 40% | 4.2 | 2.12 | 10.4% | 1.77 | 1.13 | 1.38 |
| 4 | 0.515 | 0.10/0.57/0.98 | 15.2% / 18.2% | 59% / 64% | 3.2 | 1.69 | 9.0% | 1.34 | 1.04 | 2.37 |
| 5 | 0.433 | 0.08/0.41/0.89 | 13.9% / 27.0% | 38% / 77% | 4.4 | 2.10 | 14.6% | 1.52 | 0.90 | 1.40 |
| 6 | 0.435 | 0.08/0.38/0.91 | 9.5% / 26.5% | 43% / 48% | 4.6 | 1.85 | 22.5% | 1.32 | 1.41 | 1.62 |
| 7 | 0.399 | 0.19/0.35/0.82 | 6.3% / 14.6% | 21% / 29% | 3.1 | 2.02 | 2.7% | 1.58 | 0.92 | 0.44 |
| 8 | 0.289 | 0.13/0.28/0.48 | 0.3% / 0.4% | 4% / 9% | 2.7 | 1.56 | 24.8% | 1.54 | 0.50 | 0.22 |
| 9 | 0.404 | 0.09/0.35/0.75 | 3.8% / 4.8% | 31% / 35% | 3.1 | 1.68 | 9.8% | 1.14 | 1.42 | 0.78 |
| 10 | 0.309 | 0.06/0.26/0.82 | 5.8% / 9.9% | 16% / 33% | 5.8 | 2.63 | 3.7% | 1.49 | 1.01 | 0.66 |
| 11 | 0.184 | 0.01/0.14/0.44 | 1.0% / 1.9% | 3% / 5% | 9.0 | 2.61 | 4.5% | 1.61 | 0.82 | 0.25 |
| 12 | 0.293 | 0.17/0.29/0.45 | 0.3% / 0.4% | 5% / 26% | 2.1 | 1.54 | 23.3% | 1.49 | 0.43 | 0.25 |
| 13 | 0.455 | 0.07/0.40/0.98 | 19.8% / 30.2% | 41% / 55% | 4.9 | 2.32 | 17.8% | 1.75 | 1.39 | 2.82 |
| 14 | 0.791 | 0.62/0.78/0.98 | 50.6% / 95.2% | 97% / 100% | 1.4 | 1.21 | 59.1% | 1.26 | 2.46 | 3.74 |
| 15 | 0.312 | 0.15/0.31/0.50 | 0.6% / 1.7% | 5% / 7% | 2.2 | 1.44 | 20.9% | 1.25 | 0.58 | 0.23 |
| 16 | 0.308 | 0.10/0.29/0.61 | 2.3% / 11.1% | 12% / 44% | 3.4 | 1.99 | 11.0% | 1.67 | 0.61 | 0.23 |

Ringkasan global (semua 1937 frame): lum rata-rata 0,400; frame < 0,25 = 5,5%; 0,25-0,5 = 74,0%; > 0,5 = 20,5%. Rata-rata p5/p50/p95 = 0,11 / 0,37 / 0,80. Piksel > 0,8: rata-rata 11,2%, maks 95,2% (f1530-1560, sup kuning memenuhi layar); > 0,5: rata-rata 30,6%, maks 99,6%. Rasio sorot:latar rata-rata 2,0:1 (45% frame >= 2:1; hanya 4,1% frame >= 3:1); top-10%:bawah-50% rata-rata 4,1:1. Piksel < 0,1 rata-rata 8,2% (shot 11: 40%). Luas sorot rata-rata 15% layar (median per shot 10,7%). Vinyet (tengah:pojok) 1,52.

Pembacaan per fase:
- Siang (shot 1-6, f0-797): lum 0,43-0,52, p95 0,89-1,0 (langit/awan putih sebagai "sorot" tersebar), sorot 7-23% layar, rasio 1,7-2,1:1. Matahari dari samping-belakang (perkiraan visual; bayangan keras bergaris diagonal di papan dek, mis. f618-640); warna: dek hangat (R/B 1,0-1,4 di sorot, 1,4-2,4 di bayangan = bayangan lebih hangat, oranye), laut/langit biru dingin; kontras hangat-dingin tinggi (kayu oranye vs laut cyan). Tidak ada kabut/volumetrik; langit atas gelap makin ke bawah di shot 5-7 (vinyet atas).
- Badai (shot 8, 11, 12, 15, 16): lum 0,18-0,31, p95 0,44-0,61 (belum ada sorot yang jelas), bayangan biru (R/B 0,22-0,25), sorot R/B 0,4-0,8; saturasi 0,74-0,83 (biru kobalt). Bayangan tidak ada (cahaya ambient). Vinyet tengah:pojok 1,5-1,7 (tepi atas lebih gelap).
- Sinar bulan/volumetrik hanya di shot 16 (f1806-1936): 3-4 berkas diagonal dari kiri-atas, lebar tiap berkas ~5-8% lebar layar, menembus ~50-70% tinggi layar, sudut ~30 deg dari vertikal, tembus-pandang (perkiraan visual); cahaya BELAKANG/rim: tepi atas ombak menyala cyan terang, lentera putih-kuning kecil (f1830-1936, titik ~2% lebar) di kapal bajak laut kedua dengan bloom ~5% lebar. Luas sorot 11%, rasio 2,0:1.
- Dapur (shot 13, f1289-1493): lum 0,455, p95 0,98, rasio 2,3:1, sorot 17,8% layar di kanan-atas (jendela putih + lentera + kayu), hangat (R/B bayang 2,8, oranye-jingga), jendela biru dingin sebagai aksen; cahaya lentera hangat dari atas-kanan (rim hangat pada topi koki), bayangan lunak.
- Sup top-down (shot 14): lum 0,79, > 0,8 = 51% (maks 95%), terang menyebar total, rasio 1,2:1: shot paling "menyebar".
- Petir: f866 (+0,09), f1181 (+0,11), f1219 (+0,08), f1259 (+0,06), f1287 (+0,11; jendela dapur): pola 2 frame terang - 1 frame turun (-0,06) - 2 frame terang - peluruh ~8 frame. Jarak 38, 40, 28 frame (f1181-1259-1287).
- Bloom/glow: lentera dan jendela (jari-jari ~6-8% lebar), jejak minyak kuning di air (shot 10 dan 15; garis lebar ~4% lebar yang menyala), ledakan (bola api ~35% lebar + glow 50%).

Perbandingan dengan ideal "satu sumber fokus dominan + sisa redup" (lum rata-rata 0,10-0,20, sorot 5-12% layar, rasio sorot:latar >= 6:1, >= 50% piksel < 0,1, p95 > 0,8, vinyet >= 2): video ini lum 0,40 (2-4x lebih terang), rasio 2,0:1 (3x lebih rendah), piksel < 0,1 hanya 8%, vinyet 1,5. Cahaya tidak fokus karena: (1) terang merata (74% frame pada 0,25-0,5), (2) langit/laut sebagai bidang terang luas, (3) tidak ada pusat sorot yang dikejar (sorot berpindah, area 3-25%), (4) warna jenuh tinggi memenuhi bayangan (p5 = 0,11, tidak ada hitam). Yang membuat bagian tertentu terasa fokus (shot 10, 11, 16): sorot kecil (3,7-4,5% layar) di subjek + sisanya turun ke lum 0,17-0,29 (rasio 2,6:1) + palet biru satu warna + berkas cahaya diagonal terarah.

## E. EFEK & GRAFIS

- Subtitle: 185 pergantian (2,87 /dtk), median 10 f (0,33 dtk) per teks, p10-p90 = 4-16 f; 1-3 kata sekaligus (median 2; lebar median 23% layar, maks 40%). Posisi: tengah horizontal, pusat y = 70,4% tinggi (y ~ 900 px dari 1280), tinggi teks ~3-4% layar (font setara ~48 px bold, tinggi kapital ~34 px), sans-serif geometris ExtraBold (mirip Montserrat/Poppins ExtraBold), huruf besar-kecil campur dengan tanda baca, putih + outline hitam ~4 px + bayangan ringan. Pergantian instan (hard swap) tanpa animasi masuk/keluar, tanpa warna/ukuran khusus untuk kata penting (tidak ada penekanan kata). Selalu ada (99,8% frame).
- Kartu judul: tidak ada. Teks dalam adegan: "GRAVY BOAT" (buritan f588), kaleng "STORM OIL" (f1395-1493).
- Partikel: percikan laut (f46-66), tetesan, hujan garis diagonal tipis di adegan malam (f810-1936), uap, buih, asap + bola api (2D bergaris, f1896-1936), perahu kertas kecil jatuh (f1914-1936).
- Retakan/flash: petir 5x; tidak ada flash putih transisi, tidak ada retakan.
- Getar layar: tidak ada.
- Color grading: saturasi tinggi (rata-rata 0,65); siang = cyan/oranye komplementer, malam = biru kobalt monokrom (R/B 0,22-0,6) dengan aksen cyan (lentera) dan oranye (jejak minyak); dapur = oranye hangat. Tidak ada grain.
- DOF/blur: tidak ada blur latar yang disengaja; ketajaman (varians Laplacian) 2000-3000 di adegan siang, 230-550 di laut jauh (kabut/jarak). Motion blur: tidak ada (varians Laplacian median 2137 saat kamera > 60 %/dtk vs 2586 saat diam), jejak 0 piksel; kecepatan ditunjukkan dengan perpindahan, bukan blur.
- Gaya garis: karakter 2D bergaris hitam tebal ditempel di render 3D cel; garis-garis putih 2D animasi di ombak.

## F. RESEP (aturan berangka)

1. Satu pengambilan kamera terbang boleh memuat 3-4 adegan: gerak turun (tilt-down 40-45% tinggi dalam ~1,6 dtk) mengikuti benda (aliran minyak), lanjut whip kiri 73% lebar dalam 24 f, lalu push-in 5-11x selama 55-60 f dengan bezier(0.5,0.6,0.4,1).
2. Transisi utama = dissolve 5-9 frame (median 7 f = 0,23 dtk), mulai tepat pada kata kunci: kata subtitle baru berganti di tengah dissolve (+-3 f).
3. Cocokkan bentuk/posisi di sisi pertemuan dissolve (bulat ke bulat: kepala koki -> mangkuk, jendela -> jendela); jangan dissolve dua komposisi yang titik beratnya berbeda.
4. Dissolve yang tersamar: lakukan di tengah whip/pull-out 100+ %/dtk agar sambungan tak terlihat (f562-566).
5. Foreground wipe: karakter latar depan membesar 25 -> 100% tinggi dalam 4 f dan keluar frame, adegan baru sudah ada di belakangnya (f708-717); atau kepala karakter memenuhi layar 1 frame lalu cut (f798).
6. Dialog/adegan tahan: push-in 1,05-1,55x selama 1,0-3,4 dtk, bezier(0.6,0,0.7,1); tidak pernah 100% diam (hanyut minimum 4 %/dtk), pose tahan karakter paling lama 1 dtk.
7. Kamera roll (Dutch) 8-17 deg dalam 1-2 dtk untuk ketegangan; ayun besar 26-34 deg dalam 44-54 f hanya sekali saat adegan menuang di dek badai.
8. Pull-out dramatis untuk mengungkap ancaman: x0,28 dalam 44 f dengan bezier(0.5,0.4,0.2,0.8) + tilt-up 27%; sinar bulan muncul bersamaan (f1806-1851).
9. Aksi karakter mendahului kata kunci 0-15 frame untuk benda (minyak, buih) tetapi bersamaan (+-3 f) untuk gestur (menunjuk, mengangkat kaleng, meniup, ledakan pada kata "onto").
10. Ekspresi: ganti pose tiap 6-12 frame (pose-to-pose), mulut karakter berbicara membuka-menutup tiap 4-6 frame; karakter narator tanpa lip-sync, wajah datar setengah-mengantuk dengan sesekali miring kepala 20-25 deg.
11. Subtitle: 2,9 ganti/dtk, 1-3 kata, putih ExtraBold + outline hitam 4 px, pusat y = 70,4% tinggi, tanpa animasi masuk.
12. Petir/kilat: lonjakan lum +0,06 s.d. +0,11 pola 2 on - 1 off - 2 on, peluruh 8 frame, ulang tiap 28-40 frame pada kata bermakna "besar/muncul".
13. Ledakan akhir: puff putih (1 frame) -> kilatan f+4 -> bola api f+8 -> asap naik pada f+8 s.d. f+16 lalu tahan ~20 f; tanpa getar layar; jatuh tepat pada kata "onto".
14. Untuk cahaya yang LEBIH fokus dari referensi ini (tujuan kita): turunkan lum rata-rata ke 0,10-0,20, batasi sorot ke 4-6% layar di subjek (seperti shot 10/11: rasio 2,6:1 -> target >= 6:1), pertahankan 1 warna dominan malam (biru R/B 0,25) + 1 aksen hangat, dan pakai berkas diagonal 25-30 deg dari kiri-atas seperti shot 16.
15. Ritme: dengan 16 shot/64 dtk (median 3,5 dtk) dan 15 transisi, jangan memendekkan shot menjelang klimaks; beri shot terakhir (ledakan/payoff) durasi terpanjang (8,3 dtk) dengan kamera mundur-naik 0,28x lalu tahan 2 dtk.
