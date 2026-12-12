# 10 - Why Cashiers Keep Winning The Lottery

File: `Why Cashiers Keep Winning The Lottery.mp4` - 720x1280, 30 fps, 1732 frame (57,73 dtk), h264 + aac. Seluruh 1732 frame dianalisis (histogram HSV, selisih piksel, LK optical-flow + similarity RANSAC per pasangan frame pada 360x640, statistik luminans/sorot per frame, deteksi pergantian subtitle per frame pada resolusi penuh); semua momen penting dilihat sebagai strip frame dan contact sheet 0,5 dtk. Data per frame: `10-why-cashiers-keep-winning-the-lottery.json`.

Catatan metode: kamera adalah kamera 3D virtual (parallax nyata), jadi angka zoom/pan/roll = estimasi similarity dari fitur gambar. Konvensi: zoom >1 push-in; pan-y positif = konten turun = tilt-up; pan-x positif = konten ke kanan = pan kiri; roll positif = konten searah jarum jam. Frame transisi ditandai `invalid_dissolve` dan dikeluarkan dari total.

Gaya: stik-figur kartun (kepala bulat besar) di set 3D tipis, warna datar jenuh (saturasi 0,45), bidang terang (rata-rata luminans 0,515). Tidak ada kartu judul; langsung mulai di toko dengan subtitle satu-dua-kata di bawah.

Transkrip narasi (kata@frame, +-2 f): He@0 scanned@4 a@~9 customer's@14 lottery@31 ticket,@43 saw it@~53 had won@66 a million@75 dollars,@95 and@111 said,@116 Sorry,@127 man.@138 Not@148 a winner.@157 The guy@171 just@180 shrugs,@186 says@204 Story@219 of my@232 life@238 and@251 walks@256 out.@267 The@275 second@279 the door@293 closes,@302 the@318 cashier@322 is@336 elbow@342 deep@356 in the@364 trash@369 can,@379 fishing@390 the@400 ticket@~405 back@412 out and@421 tucking it@432 into@446 his wallet@452 like@468 it's@472 been@476 his all@482 along.@498 By@512 midnight,@517 he's@532 already@539 bought@550 a boat,@557 a@573 mansion,@577 and a@~590 whole@602 new set@612 of@624 friends,@~635 at@644 least@649 in his head.@657 So@673 the next morning,@686 he@709 drives@~715 2 hours@723 to the@744 lottery@750 office,@761 slides@775 the@789 ticket@~795 across the@~800 glass,@806 and@822 the lady@827 at the@837 counter@841 smiles@853 and says,@~860 Wow,@~890 congratulations.@~905 Just@939 wait@945 right@954 here.@957 So he@967 waits.@987 5@1001 minutes@1010 go by.@1019 Then@1036 ten@1044 until@1057 finally@1066 a door@1084 opens@1099 behind@1109 him.@1119 In@1124 walks@1132 the guy@1140 from the store.@1149 Except@1170 now@1180 wearing@1197 a suit@1204 with a@1217 badge@1224 belt,@1242 followed@1252 by two@1264 police@1278 officers.@1290 You@1308 see, in@1312 real@1326 life,@1334 lotteries@1345 noticed@1360 that@1371 store@1376 clerks@1386 were@1396 winning@1401 way@1409 more@1419 often@1426 than@1436 everyone@1440 else,@1449 which@1461 is@1468 statistically@1474 little@1498 suspicious.@1512 So@1533 they started@1548 printing@1562 tickets@1583 as bait@1593 and@1609 sending@1614 undercover@1625 agents@1642 into@1654 stores@1659 pretending@1674 to be@1692 regular@1699 customers.@1710.

---
## A. SHOT & TRANSISI

### A1. Temuan inti
- Potongan keras: 0. Flash putih murni: 0 (ada 1 bloom hangat 19 f). Whip-pan murni: 0 (ada 2 gerakan menukik/whip-dive 28-36 f). Semua pergantian dikerjakan dengan 13 transisi: 7 dissolve (9-13 f, median 12) + 2 iris lingkaran (6 f masuk, 11 f keluar) + 2 zoom-through ke dalam benda (9 f dan 6 f) + 1 bloom cahaya (19 f) + 1 foreground-wipe topi (23 f).
- Transisi mulai median 3 frame dari batas kata (9 dari 13 dalam +-3 f; rentang -4..+6): dikunci ke batas kata. Subtitle tidak terpengaruh dan tetap tampil di atas transisi.
- Mayoritas transisi memakai kecocokan bentuk/posisi: kepala-ke-kepala (T1, T9), kepala bulat = bulan (T5), kaca = kaca (T8), adegan jadi isi benda (T6 akuarium bola, T10 foto), topi menutup layar (T12). Inilah yang membuat transisinya "mulus" tanpa potongan keras.
- Ritme (shot editorial antar transisi, n=14): 6.03, 4.6, 1.8, 1.87, 2.8, 4.63, 1.6, 2.33, 6.93, 11.07, 7.67, 3.27, 1.23, 1.9 dtk; median 3,03, rata-rata 4,12, min 1,23, maks 11,07, 0 % < 1 dtk. Per sepertiga: 3,85 / 4,81 / 4,82 dtk per potong: TIDAK memendek menuju klimaks; justru ada tahan 10,8 dtk (ruang tunggu, lelucon waktu "5 menit... 10 menit") 6,9 dtk di loket dan 7,7 dtk di papan investigasi. Pemendekan hanya lokal: 1,6-2,3 dtk (21,7-25,7 dtk: akuarium bola, bloom, mobil) dan 1,2-1,9 dtk di akhir (agen undercover).
- Sub-shot (termasuk pergantian lewat gerak kamera, tabel A3, n=21): median 1,70 dtk, rata-rata 2,54, min 0,67, maks 10,77, 4,8 % < 1 dtk.

### A2. Tabel transisi (per frame)
| # | frame | dtk | jenis | panjang (f) | yang membuatnya mulus | kata di sekitar |
|--|--|--|--|--|--|--|
| T1 | 177-185 | 5.90-6.20 | dissolve | 9 | wajah kasir (tengah, y~0,45) -> wajah pelanggan (tengah, y~0,40): posisi kepala dan jarak bidik sama; meja kasir tetap di bawah | "The guy" f171 -> "just" f180 |
| T2 | 315-323 | 10.50-10.80 | dissolve | 9 | pelanggan keluar pintu (tengah) -> tong sampah; cahaya jendela biru-oranye pindah ke dinding hijau; layar tak punya titik terang bersaing | "closes," f302 -> "the" f318 -> "cashier" f322 |
| T3 | 371-376 | 12.37-12.57 | iris-in (lingkaran) ke hitam | 6 | tong sampah tersaput lingkaran yang menyempit di wajah Kyle; luar lingkaran jatuh ke 0,05-0,12; sinar radial tipis dari tepi lingkaran | "trash" f369 -> "can," f379 |
| T4 | 424-434 | 14.13-14.50 | iris-out + dissolve | 11 | lingkaran melebar dari 22 % ke 78 % area dalam 8 f (f422-430) sambil cross-dissolve ke meja; wajah tetap di tengah, tiket tetap di kiri-bawah | "back" f412 -> "out and" f421 -> "tucking it" f432 |
| T5 | 508-519 | 16.93-17.33 | dissolve dengan kecocokan bentuk (wajah = bulan) | 12 | kepala bulat putih Kyle (r~0,33 lebar, tengah-atas) beralih jadi bulan purnama bulat pink di posisi yang sama; kedua bulatan terang di latar gelap | "along." f498 -> "By" f512 -> "midnight," f517 |
| T6 | 648-656 | 21.60-21.90 | zoom-through ke dalam objek (adegan menyusut jadi isi akuarium bola) | 9 | kapal & bulan dikecilkan dengan distorsi bentuk gelas (f650-654) hingga cocok di dalam akuarium bola di kamar; kamera pull-out 213 %/dtk berjalan bersamaan | "at" f644 -> "least," f649 -> "in his head." f657 |
| T7 | 691-709 | 23.03-23.67 | bloom/flash hangat (cahaya menyapu layar) | 19 | halo lampu kamar membesar jadi 40-80 % layar, lum 0,35 -> 0,60, lalu layar jingga memudar ke langit fajar; kamera push-in 133 %/dtk | "So" f673 -> "the next morning," f686 -> "he" f709 |
| T8 | 764-776 | 25.47-25.90 | dissolve (kaca ke kaca) | 13 | kaca depan mobil (kepala pengemudi tengah-atas) -> kaca loket (kepala petugas tengah-atas); bingkai kaca persegi di posisi sama | "lottery" f750 -> "office," f761 -> "slides" f775 |
| T9 | 973-984 | 32.43-32.83 | dissolve | 12 | kepala petugas (tengah, senyum gigi) -> kepala Kyle (tengah-kiri); warna teal -> kuning | "So he" f967 -> "waits." f987 |
| T10 | 1308-1313 | 43.60-43.80 | zoom-through ke dalam foto | 6 | ruang tunggu menyusut ke bingkai polaroid di papan foto (Kyle + 2 polisi tetap di dalam foto), bingkai putih memenuhi layar f1311-1316; "KYLE LAKE RD" muncul di bawah | "officers." f1290 -> "You" f1308 -> "see, in" f1312 |
| T11 | 1534-1546 | 51.13-51.57 | dissolve | 13 | kolom foto vertikal (x~0,3) -> rel tengah kotak pancing hijau (x~0,45): sumbu vertikal & kolom bentuk sama; tangan hitam kursor keluar | "suspicious." f1512 -> "So" f1533 -> "they started" f1548 |
| T12 | 1627-1649 | 54.23-55.00 | foreground-wipe (topi agen membesar menutup layar) | 23 | kamera push-in ke topi agen di kotak pancing; topi hijau memenuhi layar f1630 lalu kepala agen jadi latar pintu toko (topi sama, posisi tengah-bawah) | "undercover" f1625 -> "agents" f1642 |
| T13 | 1670-1680 | 55.67-56.03 | dissolve + foreground tokoh | 11 | agen berjalan ke pintu -> agen sudah di foreground kiri meja kasir toko; badan cokelat agen menutup sisi kiri | "stores" f1659 -> "pretending" f1674 |

Gerakan kamera yang berpindah komposisi tanpa potongan:

| frame | dtk | gerakan kamera tanpa potongan | angka |
|--|--|--|--|
| 33-60 | 1.10-2.03 | dive (whip-dive) dari wajah ke tiket di meja | x6,17, tilt-down 70 % lebar, roll +9 deg; puncak 472 %/dtk f44; profil [32,156,283,416,359,59,27,44] -> naik cepat 6 f, turun mendadak |
| 60-95 | 2.00-3.20 | pull-up balik ke wajah Kyle | x0,22, tilt-up 52 %, roll -9 deg; puncak -637 %/dtk f74; profil [44,21,-374,-400,-197,-58,-4,7] (hampir diam 8 f, lalu lonjakan) |
| 325-370 | 10.83-12.37 | dive ke dalam tong sampah | x1,62, tilt-down 37 %; profil [11,14,18,22,29,40,80,48] = ease-in ke iris |
| 478-498 | 15.93-16.63 | tilt-up dari dompet ke wajah | pan-y +87 % lebar, x0,85, puncak 201 %/dtk; profil zoom [-36,-78,-43,11,6,-28,-7,0] |
| 520-600 | 17.33-20.03 | push-in + roll ke kapal | x1,73, roll -11,9 deg, puncak 44 %/dtk f570, profil rata [17..30] |
| 657-672 | 21.90-22.43 | pull-out reveal kamar (ease-out) | x0,41 dalam 16 f; profil [-301,-246,-206,-181,-148,-116,-94,-45] = 1-(1-t)^3 |
| 710-734 | 23.67-24.50 | push-in ke mobil | x1,96, puncak 119 %/dtk f720; profil [104,105,115,106,86,60,40,21] = ease-out |
| 827-851 | 27.57-28.40 | push-in ke petugas loket | x1,86, puncak 146 %/dtk f840; profil [27,65,92,117,139,86,62,22] = ease-in-out |
| 985-1160 | 32.83-38.70 | orbit pelan (kamera memutar mengelilingi Kyle dari 3/4 ke frontal) | roll kumulatif -22 deg dalam 5,8 dtk, pan-x -7,6 -> +7,8 % lebar; kecepatan roll puncak -6,5 deg/dtk di f1085; profil bel mulus; tidak ada zoom (zoom<2 %/dtk) |
| 1314-1328 | 43.80-44.30 | pull-out dari foto polaroid | x0,77, puncak -353 %/dtk f1327 |
| 1342-1379 | 44.73-46.00 | pull-back sepanjang papan foto | x0,23, pan-x -62 %, puncak -250 %/dtk f1355; profil [-43,-148,-239,-209,-130,-75,-42,-20] = ease-in-out |
| 1417-1438 | 47.23-47.97 | punch push-in ke papan "everyone else" | x2,14 dalam 22 f, pan-y -53 %, puncak +253 %/dtk f1424; profil [34,121,220,197,108,55,29,14] (punch, puncak/rata 2,3) |
| 1457-1508 | 48.57-50.30 | tilt-up panjang ke kolom foto | pan-y +209 % lebar, x3,18, roll -7 deg, puncak 118 %/dtk f1495; profil [14,45,75,93,100,99,83,32] |
| 1589-1621 | 52.97-54.07 | push-in ease-out ke laci tiket | x1,41, puncak 202 %/dtk f1592 (t=0,09); profil [134,93,26,0,-3,-17,-12,0] = ease-out murni, berhenti 17 f |
| 1650-1659 | 55.00-55.33 | pull-out ease-out setelah wipe topi | x0,75 dalam 10 f, puncak -165 %/dtk f1650; profil [-157,-119,-90,-77,-57,-42,-27,-15] |

### A3. Tabel semua shot (sub-shot)
| # | frame | dtk | durasi | skala | sudut | subjek | lokasi | apa yang terjadi |
|--|--|--|--|--|--|--|--|--|
| 1 | 0-32 | 0.00-1.10 | 1.10 | MS | eye | kasir Kyle di balik meja | toko umpan-lotre | diam menatap, alis datar; push-in pelan |
| 2 | 33-70 | 1.10-2.37 | 1.27 | MS->ECU | eye->high | tiket Reel Big Cash | meja kasir | kamera menukik ke tiket (whip-dive), tiket tegak di tangan |
| 3 | 71-100 | 2.37-3.37 | 1.00 | ECU->MS | high->eye | wajah Kyle | meja kasir | kamera naik; mata membelalak, keringat, layar kasir 1,000,000 |
| 4 | 101-176 | 3.37-5.90 | 2.53 | MS | eye | Kyle bicara ke pelanggan | meja kasir | bilang tidak menang; bibir sinkron, bahu naik-turun |
| 5 | 186-314 | 6.20-10.50 | 4.30 | MS | eye (over-shoulder) | pelanggan bertopi pancing | meja kasir | angkat bahu, bicara, keluar pintu (kepala Kyle di latar depan) |
| 6 | 324-370 | 10.80-12.37 | 1.57 | MS->CU | high | Kyle terbalik dalam tong sampah | toko | tangan Kyle mengais; kertas terbang; kamera menukik |
| 7 | 371-423 | 12.37-14.13 | 1.77 | CU | eye | wajah Kyle + tiket di tangan | hitam, sorot lingkaran | senyum miring; tiket digenggam; iris melebar |
| 8 | 435-481 | 14.50-16.07 | 1.57 | MS | high | tangan memasukkan tiket ke dompet | meja kasir | tiket dimasukkan dompet, dompet disimpan; tilt-up ke wajah |
| 9 | 482-519 | 16.07-17.33 | 1.27 | MS | eye | Kyle tersenyum puas | toko | senyum mata tertutup; goyang kecil |
| 10 | 520-647 | 17.33-21.60 | 4.27 | WS->MS | eye (permukaan air) | kapal pesiar Finders Keepers, bulan, kastil | laut malam (fantasi) | kapal menjauh/mendekat, teman-teman di bak air panas, kembang api |
| 11 | 657-690 | 21.90-23.03 | 1.13 | MS | high (3/4) | Kyle di ranjang + akuarium bola berisi kapal | kamar tidur biru | berbaring, tersenyum; cahaya hangat membesar dari lampu |
| 12 | 710-763 | 23.67-25.47 | 1.80 | WS->MS | eye | mobil merah di jalan fajar | jalan tol langit senja | mobil mendekat, Kyle bersuka cita; kamera maju |
| 13 | 777-826 | 25.90-27.57 | 1.67 | MS | eye (over-shoulder) | petugas loket klaim hadiah | State Lottery Prize Claims | Kyle menyodorkan tiket lewat kaca; petugas memindai |
| 14 | 827-972 | 27.57-32.43 | 4.87 | MS->CU | eye | petugas berambut keriting | loket | tersenyum, mengangkat tiket, menekan tombol merah; kamera maju |
| 15 | 985-1307 | 32.83-43.60 | 10.77 | MS | eye | Kyle menunggu di kursi, polisi masuk | ruang tunggu Our Winners (kuning) | duduk, lalu mengangkat tangan girang; pintu terbuka: pegawai toko berjas + 2 polisi |
| 16 | 1314-1359 | 43.80-45.33 | 1.53 | CU | eye | foto polaroid Kyle di dinding | dinding papan foto | kamera menarik mundur sepanjang dinding foto; tangan memasang foto |
| 17 | 1360-1457 | 45.33-48.60 | 3.27 | CU | top-down/high | papan Clerks vs Everyone else | papan investigasi biru | tumpukan foto 'Clerks' jauh lebih tinggi dari 'Everyone else'; kamera maju pelan |
| 18 | 1458-1533 | 48.60-51.13 | 2.53 | CU | high | foto-foto pemenang | papan investigasi | kamera menyapu ke kolom foto; tangan menempel foto |
| 19 | 1547-1626 | 51.57-54.23 | 2.67 | MS->CU | top-down | kotak pancing hijau berisi tiket | meja kayu | laci terbuka memperlihatkan tiket umpan; kamera maju |
| 20 | 1650-1669 | 55.00-55.67 | 0.67 | MS | eye | agen undercover bertopi pancing + koper | depan toko BAIT-GAS | agen berjalan ke pintu |
| 21 | 1681-1731 | 56.03-57.73 | 1.70 | MS | eye (over-shoulder) | kasir menatap curiga | toko umpan | kasir menyipit; agen di latar depan; kamera miring perlahan |

---
## B. KAMERA

### B1. Segmen gerak (otomatis; ambang |zoom|>10 %/dtk, |pan|>12 % lebar/dtk, |roll|>4 deg/dtk; gap <=5 f digabung; min 6 f)
| frame | dtk | gerakan | zoom total | pan x / y (% lebar) | roll (deg) | puncak zoom (%/dtk) | t-puncak (0-1) | puncak/rata | easing |
|--|--|--|--|--|--|--|--|--|--|
| 4-88 | 0.13-2.97 | push-in | x1.50 | +20 / -20 | +0.3 | -478 | 0.83 | 3.8 | ease-in (menambah cepat) |
| 97-108 | 3.23-3.63 | push-in | x1.05 | -0 / +1 | -0.1 | +12 | 0.82 | 1.1 | linear |
| 117-131 | 3.90-4.40 | tilt-up (konten turun) | x1.20 | -8 / +21 | +3.2 | +51 | 0.43 | 1.4 | ease-in-out |
| 266-271 | 8.87-9.07 | roll | x0.96 | +4 / +4 | +4.1 | -36 | 0.40 | 1.0 | linear |
| 325-370 | 10.83-12.37 | push-in | x1.62 | +7 / -37 | +2.0 | +108 | 0.89 | 3.1 | ease-in (menambah cepat) |
| 383-423 | 12.77-14.13 | push-in | x1.09 | +2 / -3 | +6.1 | +163 | 0.97 | 6.7 | ease-in (menambah cepat) |
| 478-498 | 15.93-16.63 | tilt-up (konten turun) | x0.85 | +12 / +88 | -1.1 | -69 | 0.40 | 1.6 | ease-in-out |
| 520-600 | 17.33-20.03 | push-in | x1.74 | -11 / -20 | -11.9 | +42 | 0.60 | 1.9 | ease-in-out |
| 611-621 | 20.37-20.73 | push-in | x1.04 | -0 / +0 | -0.1 | +13 | 0.40 | 1.1 | linear |
| 628-647 | 20.93-21.60 | pull-out | x0.45 | -4 / +21 | +1.3 | -210 | 0.26 | 1.7 | ease-out (cepat lalu melambat) |
| 657-672 | 21.90-22.43 | pull-out | x0.41 | -31 / -14 | -1.2 | -303 | 0.07 | 1.7 | ease-out (cepat lalu melambat) |
| 710-734 | 23.67-24.50 | push-in | x1.96 | -6 / -40 | -4.9 | +116 | 0.38 | 1.4 | ease-in-out |
| 749-763 | 24.97-25.47 | push-in | x1.50 | -3 / +5 | +0.7 | +116 | 0.64 | 1.4 | ease-in-out |
| 827-851 | 27.57-28.40 | push-in | x1.86 | +6 / +4 | +0.8 | +136 | 0.58 | 1.8 | ease-in-out |
| 915-921 | 30.50-30.73 | push-in | x1.03 | -0 / +0 | -0.0 | +11 | 0.50 | 1.0 | linear |
| 1050-1121 | 35.00-37.40 | roll | x0.99 | +12 / +6 | -13.5 | -2 | 0.51 | 1.2 | linear |
| 1314-1328 | 43.80-44.30 | pull-out | x0.77 | -7 / -2 | -1.9 | -131 | 0.07 | 2.6 | ease-out (cepat lalu melambat) |
| 1342-1379 | 44.73-46.00 | pull-out | x0.23 | -62 / +27 | +2.2 | -244 | 0.35 | 2.1 | ease-in-out |
| 1417-1438 | 47.23-47.97 | push-in | x2.14 | -30 / -53 | +2.7 | +236 | 0.38 | 2.3 | ease-in-out |
| 1457-1508 | 48.57-50.30 | tilt-up (konten turun) | x3.18 | +68 / +209 | -7.2 | +112 | 0.49 | 1.4 | ease-in-out |
| 1570-1581 | 52.33-52.73 | tilt-down (konten naik) | x0.89 | +1 / -21 | +0.1 | -51 | 0.36 | 1.7 | ease-in-out |
| 1589-1621 | 52.97-54.07 | push-in | x1.41 | +11 / -32 | -0.1 | +144 | 0.09 | 4.0 | ease-out (cepat lalu melambat) |
| 1650-1659 | 55.00-55.33 | pull-out | x0.75 | -5 / -2 | -0.8 | -164 | 0.11 | 1.7 | ease-out (cepat lalu melambat) |
| 1696-1721 | 56.53-57.40 | roll | x0.89 | -4 / +9 | -6.5 | -26 | 0.84 | 1.3 | linear |

Kurva per frame ada di JSON (`camera_curves`: zoom_pct_s, pan_x_pct_w_s, pan_y_pct_w_s, roll_deg_s, 1 nilai/frame).

### B2. Gerakan kunci dan easing (fungsi tiru: ln zoom(t) = ln(Z) * e(t), t=0..1)
- Whip-dive ke properti (f33-60, 28 f): Z=6,2, tilt-down 70 % lebar, roll +9 deg; profil [32,156,283,416,359,59,27,44] %/dtk = naik cepat dan jatuh mendadak (puncak 472 %/dtk di f44 = t 0,4); e(t) ~ smoothstep terpotong: pakai ease-in cubic sampai t=0,5 lalu ease-out cubic (durasi 28 f). Langsung diikuti pull-up balik (f60-95): Z=0,22, puncak -637 %/dtk f74, 8 f diam lalu lonjakan 12 f. Total gerak "tiket -> wajah terkejut" = 2,1 dtk (f33-95).
- Push-in tipikal (8 segmen >=10 f): median x1,68 dalam 0,97 dtk, puncak median 126 %/dtk, ease-in-out (profil puncak di tengah), contoh f827-851 Z=1,86 [27,65,92,117,139,86,62,22].
- Punch-in: f1417-1438, Z=2,14 dalam 22 f, puncak 253 %/dtk di t=0,38, puncak/rata 2,3 (profil [34,121,220,197,108,55,29,14]) = ease-out cepat dengan ekor.
- Pull-out (5 segmen): median x0,45 dalam 0,53 dtk, puncak median 210 %/dtk, ease-out 1-(1-t)^3, selalu langsung setelah transisi (f657-672 setelah zoom-through; f1650-1659 setelah wipe topi; f1314-1328 setelah zoom-ke-foto).
- Ease-out push ke properti: f1589-1621, Z=1,41, puncak 202 %/dtk di t=0,09, lalu berhenti (profil [134,93,26,0,...]); laci tiket "berhenti kencang".
- Orbit/roll pelan: f985-1160, roll kumulatif -22 deg + pan-x -7,6 -> +7,8 % lebar selama 5,8 dtk (puncak -6,5 deg/dtk di f1085) mengubah sudut ruang tunggu dari 3/4 ke frontal tanpa zoom; roll -11,9 deg pada kapal (f520-600), -7,2 deg pada tilt papan (f1457-1508), -6,5 deg pada kasir menyipit (f1696-1721).
- Shake: tidak ada; RMS jitter 0,033 % lebar (x) dan 0,059 % (y) = 0,23 dan 0,42 px pada 720; 784 frame diam; frekuensi dominan 0,32 Hz (drift), amplitudo 0,27 px.
- Latar vs karakter: pada shot kamera diam (S5, S13) inlier latar 97-99 % dan gerak residu kecil (S13: 88 % frame diam penuh, kamera 0 % aktif); pada kamera bergerak parallax tampak jelas di S2/S3 (tiket dan badan Kyle membesar jauh lebih cepat daripada latar), S10 dan S15.

### B3. Angka ringkas
- Kamera diam (luar segmen, frame valid): 55,3 %; bergerak 44,7 %. Drift push-in pada bagian diam: median +1,2 %/dtk (mean 1,95; 53 % frame >1 %/dtk) -> x1,04 per 3 dtk.
- Push-in 12 segmen/403 f = 23,3 % waktu; pull-out 5 segmen/99 f = 5,7 %; dominan zoom 29,0 %, tilt 5,8 %, roll 6,0 %, pan-x 0 %.
- Zoom total tipikal per gerakan: push-in x1,68 / 0,97 dtk; pull-out x0,45 / 0,53 dtk. Durasi gerakan median 0,72 dtk (24 segmen); jeda median antar gerakan 0,97 dtk.
- Kecepatan puncak: 472 %/dtk (dive), -637 %/dtk (pull-up), -353 %/dtk (foto), 253 %/dtk (punch). Roll median |0,84| deg/dtk, persentil-95 8,9 deg/dtk, maks 59,8 deg/dtk (hanya di frame transisi).
- Motion blur: tidak ada; frame 38-47 saat kamera mencapai 470 %/dtk masih tajam penuh (sudah dicek visual). Jejak = 0 px.

---
## C. AKSI / ANIMASI KARAKTER

Bahasa gerak: tokoh stik-figur dengan wajah 3-4 pose besar (alis datar, mata bulat/lingkaran lebar, mulut oval/gigi); ekspresi besar dan cepat (mata dari setengah tutup ke lingkaran penuh dalam 8 f). Tidak ada siklus jalan terbaca (pelanggan dan agen meluncur/bergeser dengan bobbing minimal; pelanggan memutar badan 8 f lalu menjauh 1,2 dtk). Lip-sync: mulut membuka-menutup kasar saat tokoh bicara ("Story of my life", "Sorry, man") tanpa mengikuti fonem. Squash/stretch: tidak ada; anticipation: pendek (alis turun 4-6 f sebelum ekspresi); overshoot: ada pada tangan terangkat Kyle (f1043-1050).

### C1. Aksi per shot (+-3 f)
- S1 (0,00-1,10): Kyle diam, alis datar, tangan di scanner; seluruh gerak hanya push-in 13 %/dtk; hold 33 f.
- S2 (1,10-2,33): kamera menukik (f33-60); scanner turun dan menembakkan kerucut merah ke tiket (f40-55, laser translusen); tiket terlihat penuh layar f60-70. "lottery" f31 -> dive mulai f33 (aksi 2 f setelah kata).
- S3 (2,37-3,33): kamera naik; layar kasir menyala "$1,000,000" f78-86; keringat muncul f80; mata dari titik ke lingkaran lebar f78-86 (8 f) dan tetap sampai f100. "a million" f75, "dollars," f95: reaksi mendahului "dollars" 9 f.
- S4 (3,37-5,87): Kyle bicara; mulut membuka-menutup; mata kembali datar f120 ("said,"); kepala miring dan mengangguk pada "Sorry, man." (f127-138) dan "Not a winner." (f148-157); kamera tilt 117-131. Reaksi mengikuti kata dengan lag 0-4 f.
- S5 (6,20-10,50): pelanggan: mengangkat bahu f195 (kata "shrugs," f186, lag 9 f), mulut terbuka lebar f225-240 ("Story of my life"), memutar badan f255-263, berjalan keluar f263-300 membawa tas hijau; pintu tertutup f~300 ("closes," f302). Kepala besar Kyle di latar depan diam (foreground tetap).
- S6 (10,80-12,33): Kyle terbalik dalam tong sampah, kaki mengayun, tangan mengais; kertas dan remah beterbangan f356-370 sinkron "in the trash".
- S7 (12,37-14,10): iris; senyum miring muncul 12 f setelah iris (f380-390), alis satu naik f395, tiket naik dari bawah ke dada f376-420 (tangan menggenggam, lalu menunjuk f405-419). "fishing" f390, "back" f412: aksi tiket tepat pada kata.
- S8 (14,50-16,03): dompet terbuka f435; tiket masuk f450-465 ("his wallet" f452); dompet ditutup f470-480.
- S9 (16,07-17,30): senyum mata tertutup (f485-519), badan bergoyang kecil; kamera tilt-up (f478-498).
- S10 (17,33-21,60): kapal bergerak mendekat kamera (x1,73), lampu kapal menyala; tiga teman muncul di bak air panas f600-640 (sinkron "friends," ~f635); kembang api f640-650 (partikel); rotasi kamera -11,9 deg.
- S11 (21,90-23,00): Kyle berbaring tersenyum lebar, akuarium bola berisi kapal; halo lampu membesar f680-705 (bloom).
- S12 (23,67-25,40): mobil melaju mendekat (skala x2 dalam 25 f), Kyle tersenyum lebar, mulut terbuka lebar f735-765.
- S13 (25,90-27,53): 88 % frame diam penuh; kepala Kyle (foreground) diam; petugas menatap tiket di balik kaca, hanya gerak kecil (kedip/kepala).
- S14 (27,57-32,40): kamera push-in 1,86x (f827-851); petugas tersenyum lebar memamerkan gigi (f900-960), mengangkat tiket (f900-915), menekan tombol merah (f955-960, "here." f957); mulut berubah 3 pose.
- S15 (32,83-43,57): Kyle duduk; tahan diam 1 dtk (f985-1001); "5 minutes go by": menghela napas, bahu turun (f1001-1036); "ten" f1044: kedua tangan terangkat ke atas dalam 5 f (f1043-1048, overshoot kecil) dan menyeringai; pintu terbuka f1094-1100, siluet tokoh f1100-1146, pegawai berjas masuk f1149, melepas topi/koper f1197-1215, dua polisi muncul f1240-1260; Kyle senyum -> panik f1290-1307 (mulut dari gigi ke garis bergelombang, 12-17 f setelah "police officers" f1278-1290).
- S16 (43,80-45,30): kamera menarik mundur sepanjang papan foto; tangan hitam (kursor) menempelkan foto polaroid f1498-1530.
- S17 (45,33-48,57): papan "CLERKS" vs "EVERYONE ELSE": tumpukan foto kolom CLERKS jauh lebih tinggi; kamera pull-back lalu punch-in ke label EVERYONE ELSE pada kata "more often than everyone else" (f1417-1449).
- S18 (48,60-51,10): tilt-up ke kolom foto; "statistically" f1474; tangan hitam menempel satu foto baru f1498-1530 ("little suspicious.").
- S19 (51,57-54,20): laci kotak pancing terbuka f1590-1615 mengungkap tiket Reel Big Cash (kata "tickets as bait" f1583-1593); tutup berayun f1611-1617.
- S20 (55,00-55,63): agen bertopi pancing membawa koper berjalan ke pintu toko (f1650-1668); berhenti di pintu.
- S21 (56,03-57,70): kasir menyipit (alis turun) f1695-1720; kamera miring -6,5 deg pelan; kepala agen di foreground diam.

### C2. Hubungan aksi dengan narasi
- Kamera/transisi: median 2,5 frame dari batas kata (selisih -4..+11 f). Aksi tokoh menyusul kata 0-9 f (bahu, ekspresi) hingga 12-17 f (ekspresi besar setelah kata penting: panik setelah "police officers"); reaksi mata/ekspresi kadang mendahului kata kunci 9 f ("dollars"). Properti (tiket, dompet, laci, foto) selalu bersamaan (+-3 f) dengan kata yang menyebutnya.
- Satu pergantian subtitle rata-rata 0,39 dtk (median 0,37; p10 0,17; p90 0,60; maks 1,70 dtk = "waits." saat jeda komedi), 2,56 pergantian/dtk.
- Karakter benar-benar diam (gerak residu <3 % piksel dan kamera tidak aktif): 33,5 % durasi (bobot per shot); 35,6 % frame punya gerak residu <3 %, 19,7 % <1,5 %. Diam terpanjang: S13 (1,7 dtk, 88 %), S5 (4,3 dtk, 54 %), S14, S15 (45 %) - jeda sengaja untuk komedi (menunggu).
- Gerak massa: tidak ada kerumunan; hanya 1-3 tokoh per layar.

---
## D. CAHAYA & WARNA

### D1. Tabel per shot
| # | dtk | lum rata | p5 / p50 / p95 | >0,8 % (rata/maks) | >0,5 % (rata/maks) | sorot % layar | lum sorot / luar | rasio | titik sorot (x,y) | vinyet (tepi/tengah) | R-B terang / gelap |
|--|--|--|--|--|--|--|--|--|--|--|--|
| 1 | 0.0-1.1 | 0.48 | 0.13 / 0.50 / 0.78 | 4.4 / 4.9 | 49.6 / 50.4 | 22 | 0.70 / 0.42 | 1.68 | (0.52, 0.31) | 0.76 | +0.23 / +0.20 |
| 2 | 1.1-2.4 | 0.57 | 0.20 / 0.58 / 0.94 | 15.5 / 22.4 | 59.8 / 71.7 | 28 | 0.82 / 0.49 | 1.68 | (0.47, 0.46) | 0.86 | +0.07 / +0.18 |
| 3 | 2.4-3.4 | 0.53 | 0.13 / 0.53 / 0.96 | 10.3 / 19.4 | 55.6 / 64.9 | 14 | 0.88 / 0.48 | 1.84 | (0.56, 0.41) | 0.88 | +0.04 / +0.13 |
| 4 | 3.4-5.9 | 0.55 | 0.13 / 0.56 / 0.98 | 11.2 / 13.3 | 63.3 / 68.4 | 9 | 0.93 / 0.51 | 1.82 | (0.55, 0.45) | 0.81 | +0.03 / +0.19 |
| 5 | 6.2-10.5 | 0.52 | 0.12 / 0.57 / 0.86 | 14.4 / 17.5 | 58.3 / 70.9 | 34 | 0.78 / 0.39 | 2.01 | (0.50, 0.26) | 0.82 | +0.11 / +0.15 |
| 6 | 10.8-12.4 | 0.41 | 0.09 / 0.42 / 0.75 | 2.8 / 3.5 | 32.8 / 35.4 | 18 | 0.68 / 0.35 | 1.95 | (0.66, 0.28) | 0.78 | +0.28 / +0.00 |
| 7 | 12.4-14.1 | 0.26 | 0.05 / 0.12 / 0.96 | 11.9 / 15.7 | 17.0 / 24.2 | 10 | 0.92 / 0.19 | 4.95 | (0.48, 0.43) | 0.16 | +0.04 / -0.04 |
| 8 | 14.5-16.1 | 0.48 | 0.10 / 0.49 / 0.79 | 3.6 / 4.7 | 48.0 / 54.3 | 32 | 0.70 / 0.38 | 1.84 | (0.44, 0.62) | 0.78 | +0.04 / +0.21 |
| 9 | 16.1-17.3 | 0.48 | 0.12 / 0.48 / 0.95 | 11.8 / 16.9 | 46.9 / 60.1 | 13 | 0.90 / 0.42 | 2.16 | (0.49, 0.40) | 0.70 | +0.05 / +0.09 |
| 10 | 17.3-21.6 | 0.44 | 0.17 / 0.38 / 0.94 | 13.4 / 16.8 | 30.4 / 43.0 | 12 | 0.89 / 0.38 | 2.43 | (0.46, 0.37) | 0.50 | +0.06 / -0.38 |
| 11 | 21.9-23.0 | 0.35 | 0.21 / 0.32 / 0.63 | 1.3 / 4.0 | 11.7 / 32.1 | 8 | 0.67 / 0.33 | 2.06 | (0.32, 0.39) | 0.67 | -0.07 / -0.46 |
| 12 | 23.7-25.5 | 0.51 | 0.12 / 0.47 / 0.92 | 21.4 / 26.1 | 46.9 / 71.8 | 28 | 0.85 / 0.38 | 2.23 | (0.51, 0.27) | 0.92 | +0.08 / +0.05 |
| 13 | 25.9-27.6 | 0.45 | 0.12 / 0.40 / 0.84 | 7.7 / 8.3 | 43.0 / 43.9 | 26 | 0.70 / 0.36 | 1.94 | (0.41, 0.46) | 0.71 | -0.10 / -0.14 |
| 14 | 27.6-32.4 | 0.60 | 0.14 / 0.60 / 0.88 | 24.7 / 27.3 | 76.1 / 81.2 | 31 | 0.79 / 0.52 | 1.52 | (0.50, 0.71) | 1.21 | +0.01 / -0.21 |
| 15 | 32.8-43.6 | 0.68 | 0.16 / 0.76 / 0.95 | 35.9 / 39.5 | 78.0 / 81.8 | 57 | 0.81 / 0.51 | 1.59 | (0.49, 0.48) | 1.15 | +0.04 / -0.00 |
| 16 | 43.8-45.3 | 0.51 | 0.19 / 0.50 / 0.82 | 6.4 / 19.0 | 49.3 / 61.6 | 38 | 0.64 / 0.43 | 1.47 | (0.51, 0.48) | 0.85 | -0.06 / -0.05 |
| 17 | 45.3-48.6 | 0.48 | 0.16 / 0.50 / 0.71 | 2.2 / 3.8 | 48.8 / 52.8 | 55 | 0.56 / 0.39 | 1.47 | (0.45, 0.53) | 0.82 | -0.19 / -0.22 |
| 18 | 48.6-51.1 | 0.47 | 0.20 / 0.47 / 0.72 | 1.3 / 3.3 | 43.2 / 52.6 | 39 | 0.61 / 0.39 | 1.55 | (0.45, 0.35) | 0.95 | -0.26 / -0.42 |
| 19 | 51.6-54.2 | 0.32 | 0.10 / 0.32 / 0.62 | 1.4 / 3.0 | 10.3 / 18.6 | 12 | 0.53 / 0.29 | 1.80 | (0.52, 0.44) | 0.85 | +0.23 / -0.04 |
| 20 | 55.0-55.7 | 0.38 | 0.11 / 0.32 / 0.92 | 11.8 / 14.3 | 23.7 / 27.8 | 9 | 0.90 / 0.33 | 2.76 | (0.77, 0.53) | 0.50 | +0.12 / -0.37 |
| 21 | 56.0-57.7 | 0.47 | 0.12 / 0.49 / 0.81 | 5.7 / 7.6 | 47.6 / 52.7 | 25 | 0.73 / 0.39 | 1.89 | (0.54, 0.20) | 0.89 | +0.28 / +0.18 |

Definisi sama seperti 09: sorot = area dengan luminans buram >= 0,75 x persentil-99; rasio = sorot:luar; vinyet = cincin tepi / pusat; R-B = hangat(+)/dingin(-) di 10 % piksel terang / 30 % gelap.

### D2. Ringkasan seluruh video (1732 frame)
- Luminans rata-rata per frame: < 0,25 pada 0.3 % frame; 0,25-0,50 pada 48.9 %; > 0,50 pada 50.8 %. Rata-rata 0.515; min 0,249 maks 0,709: video ini jauh lebih terang daripada 09 (0,419).
- Piksel lebih terang dari 0,8: rata-rata 15.1 % (maks 39,5 %); lebih terang dari 0,5: rata-rata 51.9 % (maks 95,7 %).
- Rasio sorot:latar rata-rata 1.90:1 (median 1.76); frame dengan rasio >=3: 5,0 %; >=2: 24,1 %; <1,6: 35,3 %. Luminans dalam/luar sorot rata-rata 0.76 / 0.42; luar sorot <0,2 hanya 2,8 % frame. Area sorot rata-rata 31.3 % layar (<20 % layar pada 32 % frame). Persentil 5/95 rata-rata 0,15 / 0,86. Vinyet rata-rata 0.87; vinyet kuat (<0,6) hanya 13,3 % frame.
- Palet per adegan: toko hijau-krem hangat siang (0-11 dtk; lum 0,41-0,57), hitam dengan lingkaran sorot (12,4-14,1 dtk), toko lagi, fantasi malam magenta-biru dengan bulan pink (17,3-21,6 dtk; lum 0,44; bayangan R-B -0,38), kamar biru-ungu + bloom jingga (22-23,6 dtk), fajar persik (23,7-25,4), loket teal (25,9-32,4; lum 0,45-0,60), ruang tunggu kuning-cyan (32,8-43,6 dtk; lum 0,68, bagian paling terang: 36 % piksel >0,8, sorot 57 % layar), papan investigasi biru dengan pita matahari jingga (43,8-51,1; lum 0,47-0,51), kotak pancing kayu cokelat-hijau (51,6-54,2; lum 0,32), malam biru BAIT-GAS lalu toko hangat (55-57,7).
- Grain: ~1,3/255 (median) = tidak ada grain sengaja.

### D3. Apa yang terasa fokus
Hampir seluruh video menyebar (flat, high-key). Satu-satunya shot dengan satu sumber dominan sungguhan adalah S7 (f371-423, 1,77 dtk = 3,1 % durasi):
- Sorot = lingkaran putih bertepi lembut: jari-jari 0,35 lebar (63 px pada 180 px), diameter 70 % lebar, area 22 % layar, pusat (0,47, 0,47) = tepat di wajah; luminans dalam 0,74, luar 0,115 -> rasio 6,4:1 (rata-rata shot 4,95 karena frame iris); 11,9 % piksel >0,8 (hanya di wajah putih); persentil-50 frame 0,12; vinyet tepi/tengah 0,16 (tepi hampir hitam); latar luar = biru-hitam dengan sinar radial tipis; kontras warna: wajah putih+baju merah hangat vs ambient biru-hitam.
- Iris masuk 6 f (f371-376: area 29 % -> 22,5 %), tahan 47 f, iris keluar 8 f (f422-430: 29 % -> 78 % -> penuh) sambil dissolve ke adegan terang.
- Arah cahaya: frontal, seperti lampu kerja ke wajah; tanpa rim; tanpa bayangan lempar. Bloom: halo putih tipis (1-2 % lebar) di tepi lingkaran.
Shot kedua yang agak fokus: S10 kapal (rasio 2,43, vinyet 0,50, sorot 11,7 %: bulan + lampu kapal hangat di atas laut gelap R-B -0,38), S20 agen malam (rasio 2,76, vinyet 0,50), S11 kamar (lampu + bloom, rasio 2,06, lum 0,35).
Penyebab "fokus" secara kuantitatif: area sorot 22 % + rasio >=6:1 + luar <=0,12 + vinyet <=0,2 + titik sorot di pusat wajah + latar tidak punya sumber lain. Di luar S7, rasio hanya 1,5-2,3:1, tepi 0,8-1,2 kali pusat (S14/S15 vinyet 1,15-1,21: tepi lebih terang), sorot 30-57 % layar: cahaya menyebar.
- Bayangan jatuh: keras dan bergaris: pita jingga diagonal (bayangan kerai jendela) di papan gabus S17-S18 (~8 pita melintang lebar, sudut ~40 deg), kotak-kotak matahari di lantai ruang tunggu f1090-1260, tiket dan figur tanpa bayangan lempar di meja.
- Bloom/volumetrik: kerucut laser merah scanner (S2, f40-55, translusen), bloom lampu kamar (S11, 40-80 % layar lalu menjadi transisi), cahaya kembang api; tidak ada kabut.

---
## E. EFEK & GRAFIS
- Subtitle: 148 pergantian, median 1-2 kata (lebar median 269 px; p10 116, p90 548 dari 720); posisi sama dengan 09: pusat x=360, pusat y~900 px (70,3 %), tinggi kotak teks median 46 px; font sans tebal geometris putih + stroke hitam ~4 px + bayangan jatuh; huruf besar kalimat normal, angka ditulis "5" dan "2 hours". Animasi muncul: tidak ada (area teks c+0 = c+6; ganti keras 1 frame); penekanan: tidak ada. 99,9 % frame berteks subtitle.
- Teks/kartu: tidak ada judul; teks-di-dalam-dunia: tiket "REEL BIG CASH WIN UP TO $1,000,000" (penuh layar f60-70, ~65 % lebar), layar kasir "$1,000,000" (f78-95), papan "OUR WINNERS", polaroid "KYLE - LAKE RD", papan CLERKS vs EVERYONE ELSE.
- Partikel: kertas/remah (f356-370), kembang api (f640-650), laser scanner (f40-55); retakan: tidak ada; getar: tidak ada; flash putih: tidak ada (bloom jingga 19 f).
- Grading: per-adegan (palet di D2), saturasi rata-rata 0,45; tidak ada grain; tidak ada LUT satu warna.
- DOF/blur: tidak ada blur latar terukur; semuanya tajam. Motion blur: tidak ada (0 px).
- Overlay bentuk: iris lingkaran (S7), distorsi 'masuk ke benda' (akuarium bola, foto).

---
## F. RESEP (angka siap pakai)
1. Tidak ada hard cut: 13 transisi dalam 57,7 dtk (1 per 4,4 dtk): dissolve 12 f (9-13), iris 6/11 f, zoom-ke-benda 9/6 f, bloom 19 f, wipe topi 23 f; mulai 3 f dari batas kata.
2. Setiap transisi mencocokkan bentuk atau posisi: kepala di titik tengah yang sama (y 0,40-0,45), bulatan = bulan, kaca = kaca, adegan menyusut menjadi isi benda dalam 6-9 f.
3. Hook 0-1,1 dtk: tokoh diam datar (hold 33 f) + push-in 13 %/dtk, lalu whip-dive x6,2 ke properti kunci (f33-60, puncak 472 %/dtk), tahan ~8 f, pull-up balik x0,22 (puncak -637 %/dtk) ke wajah terkejut; total 2,1 dtk (f33-95). Reaksi wajah: mata titik -> lingkaran lebar dalam 8 f.
4. Shot: median 3,0 dtk; boleh ada satu tahan panjang 10-11 dtk untuk lelucon waktu bila kamera mengorbit -22 deg (5,8 dtk, puncak -6,5 deg/dtk) agar tidak statis. Hindari memendek tiap kali: ritme 3,9 -> 4,8 -> 4,8 dtk per potong.
5. Kamera diam 55 % + drift +1,2 %/dtk; sisa 45 % gerak: push-in x1,7 dalam 1,0 dtk (puncak 126 %/dtk, ease-in-out), pull-out x0,45 dalam 0,5 dtk (ease-out, puncak 210 %/dtk) tepat setelah transisi, punch x2,1 dalam 22 f (puncak 253 %/dtk) untuk penekanan data.
6. Roll hanya pada gerakan khusus: -12 deg kapal (2,7 dtk), -7 deg tilt papan, orbit -22 deg; tidak ada shake (RMS 0,3 px), tidak ada motion blur.
7. Cahaya fokus (copy S7): lingkaran putih diameter 70 % lebar (r 0,35 W), area 22 %, pusat (0,47, 0,47) di wajah; luminans dalam 0,74, luar 0,115 (6,4:1); vinyet tepi/pusat 0,16; masuk lewat iris 6 f, tahan 47 f (1,6 dtk), keluar iris 8 f (area 22 -> 78 %). Pakai untuk momen niat tersembunyi (menyelundupkan tiket).
8. Di luar iris: pertahankan terang tinggi sebagai kontras (rata-rata lum 0,52; 51 % frame >0,5) sehingga sorot gelap-ke-terang terasa mencolok; rasio kebanyakan 1,5-2,3:1.
9. Subtitle: 1-3 kata, 2,6 pergantian/dtk, putih tebal stroke hitam, pusat y=900 px (70 %), tinggi 46 px; ganti keras 1 f tanpa animasi; jeda komedi bisa 1,7 dtk pada satu kata ("waits.").
10. Properti raksasa untuk informasi: tiket memenuhi 65 % lebar selama 10 f, layar kasir menyala 8 f sebelum kata "dollars"; benda hadir +-3 f dari kata.
11. Ekspresi: 3-4 pose besar; berubah tiap 0,3-0,5 dtk; reaksi panik 12-17 f setelah kata kunci; tangan menang naik dalam 5 f (overshoot kecil).
12. Palet per lokasi dan perubahan antar lokasi lewat transisi (hijau-krem toko, magenta-biru fantasi, teal loket, kuning ruang tunggu, biru papan); satu lokasi paling terang (ruang tunggu lum 0,68) untuk anti-klimaks sebelum kejutan.
13. Bayangan keras bergaris: pita 8 diagonal 40 deg (bayangan kerai) di dinding papan investigasi, jingga di atas biru; tambahkan sebagai tekstur cahaya murah.
14. Infografik dibuat dari objek 3D (papan gabus + foto polaroid; tinggi tumpukan CLERKS vs EVERYONE ELSE) dengan kamera tilt-up 209 % lebar x3,2 (f1457-1508), bukan grafik 2D.
15. Penutup: kasir menyipit + agen di foreground (over-shoulder), kamera roll pelan -6,5 deg dalam 0,9 dtk; tahan 1,7 dtk tanpa transisi.
