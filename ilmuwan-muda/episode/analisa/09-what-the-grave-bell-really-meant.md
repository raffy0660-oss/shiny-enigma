# 09 - What the Grave Bell Really Meant

File: `What the Grave Bell Really Meant.mp4` - 720x1280, 30 fps, 1785 frame (59,50 dtk), h264 + aac. Seluruh 1785 frame dianalisis (histogram HSV 8x4x8, selisih piksel, LK optical-flow 300 titik + similarity RANSAC per pasangan frame pada 360x640, luminans/cahaya/spot per frame, deteksi pergantian subtitle per frame pada resolusi penuh), lalu setiap momen penting dilihat sebagai strip frame. Data mentah per frame ada di `09-what-the-grave-bell-really-meant.json`.

Catatan metode: kamera dunia 3D virtual (parallax, kedalaman), jadi "zoom/pan/roll" di bawah adalah estimasi similarity dari fitur gambar, cocok untuk meniru gerak layar, bukan parameter lensa. Konvensi: zoom >1 = push-in; pan-y positif = konten turun = kamera tilt-up; pan-x positif = konten ke kanan = kamera pan kiri; roll positif = konten berputar searah jarum jam. Gerakan rentan bias saat dissolve; frame dissolve ditandai `invalid_dissolve` dan dikeluarkan dari total.

Gaya umum: stik-figur bergaya Cyanide-and-Happiness (kepala bulat putih besar, badan garis) dirender di dunia 3D bertekstur, kamera selalu bergerak, warna jenuh (saturasi rata-rata 0,52). Tidak ada kartu judul/hook-teks; video langsung mulai dengan tokoh dan subtitle satu-dua-kata di bawah.

Transkrip narasi (kata@frame, +-2 f): They@0 buried@7 a man@19 alive@27 with@43 a bell@47 tied to@63 his@74 finger.@~80 You@91 see,@95 people@105 were so@115 scared@131 of waking@143 up in a@156 coffin@163 that@179 graves@184 came@198 with a@205 little@211 bell@217 on top,@226 tied by@242 string@256 to the bodies'@270 finger.@286 Except@300 when@314 his@320 bell@324 starts@332 ringing@342 at two@351 in@360 the morning.@~370 The guy@382 next@392 door@399 decides@407 it's@421 probably@426 the wind.@441 Then it@456 rings@472 faster,@480 and@499 now the@504 whole@516 street@526 is out@540 on@547 their porches@553 going.@569 You go@580 check.@594 No, you@607 go@628 check.@634 Somebody@648 drags@659 the doctor@672 out of bed@685 and he@702 goes,@710 Bodies@722 twitch.@736 He's@751 dead.@758 I signed@770 paper@781 myself,@791 but@807 his wife@815 isn't@830 on her@840 porch.@847 She's@864 sitting@871 in the dark@881 with a@896 shovel@902 by the door@915 because@934 she knows@942 that@960 ring.@966 Three@977 short,@987 one@998 long.@~1008 The@1020 exact@1025 signal@1040 they@1052 practiced.@~1062 Wait.@1073 Practiced?@1084 Well,@1106 he was@1123 never@1133 dead.@~1142 He owed money@1150 to@~1170 half the town,@1176 so@1196 he faked@1206 his@1220 death.@1224 And the@1234 second@1242 that@1254 bell@1260 rang,@1267 she was supposed@1278 to grab@1297 the@1309 shovel,@~1315 dig him@1324 up,@1337 and@1342 skip@1347 town@1357 with@1365 him@1370 instead.@1376 She@1395 just@1402 sits@1407 there@1415 all night@1422 listening@1440 to it@1451 ring@1459 fast@1466 then@1484 slow@1489 then@1505 once@1511 every@1520 few@1526 minutes@1532 until@1547 sunrise@1556 when it@1577 finally@1584 stops.@1599 You@1615 see,@1620 with@1630 him in@1637 the ground,@1644 every debt@1663 got@1684 buried right along with him. And the house was all hers.@1691-1784.

---
## A. SHOT & TRANSISI

### A1. Temuan inti
- Potongan keras (hard cut): 0. Flash putih: 0. Whip-pan murni: 0. Seluruh pergantian lokasi dikerjakan dengan 15 dissolve (7-13 f, median 12 f = 0,40 dtk; T6 dan T8 jelas memakai mask segitiga/diagonal, lainnya cross-dissolve biasa) + 1 cross-fade re-grade 6 f + 10 gerakan kamera "tanpa potongan" (zoom/tilt menembus ruang) yang memindahkan lokasi dalam 1 take.
- Dissolve mulai median 2 frame dari batas kata subtitle (10 dari 15 dalam +-3 f; terjauh -8 dan +9 f): potongan dikunci pada batas kata, bukan pada jeda napas.
- Subtitle tidak ikut bertransisi: kata tetap tampil utuh di atas kedua layer selama dissolve.
- Ritme: durasi shot editorial (antar dissolve) 3.33, 6.77, 3.2, 4.0, 1.6, 3.07, 1.83, 3.47, 1.8, 8.27, 2.87, 1.13, 5.0, 1.57, 1.1, 3.7, 6.8 dtk; median 3,20, rata-rata 3,50, min 1,10, maks 8,27, 0 % < 1 dtk. Per sepertiga video: 3,97 / 3,97 / 3,31 dtk per potong, jadi sedikit memendek; klimaks (37-41 dtk) = 3 transisi dalam 4,0 dtk (T10-T12; shot 2,9 dan 1,1 dtk), lalu 46-52 dtk 4 transisi dalam 6,4 dtk (T13-T16; shot 1,1-1,6 dtk di tengahnya) dan ditutup tahan 6,8 dtk tanpa transisi.
- Bila dihitung sub-shot (termasuk perpindahan lewat gerak kamera, tabel A3, n=25): median 1,77 dtk, rata-rata 2,38, min 0,63, maks 5,63, 8 % < 1 dtk.

### A2. Tabel transisi (frame per frame)
| # | frame | dtk | jenis | panjang (f) | yang membuatnya mulus | kata di sekitar |
|--|--|--|--|--|--|--|
| T1 | 98-103 | 3.27-3.47 | cross-fade di tempat (re-grade) | 6 | rumput kuning-musim-gugur menjadi hijau; komposisi lonceng+tiang identik, hanya warna berubah | "see," -> "people" |
| T2 | 298-309 | 9.93-10.33 | dissolve | 12 | garis vertikal tali/tiang di x~0,5 sama di kedua shot; lonceng menggantikan peti; sambung warna oranye->biru malam | "Except" f300 (2 f setelah mulai) |
| T3 | 393-405 | 13.10-13.53 | dissolve | 13 | kedua shot gelap-biru (lum 0,30 vs 0,29): transisi tersembunyi di area gelap; kepala tokoh masuk di titik tengah | "next door" f399 |
| T4 | 514-525 | 17.13-17.53 | dissolve + zoom-through jendela | 12 | sebelum dissolve kamera zoom ke mata (126->166 %/dtk f440-513); kisi jendela loteng = kisi jendela jalan, tampak menembus kaca | "now the" f504 -> "whole" f516 |
| T5 | 562-573 | 18.73-19.13 | dissolve | 12 | lampu beranda hangat di ujung jalan = lampu beranda adegan berikut (warna oranye sama, tinggi horizon sama) | "porches" f553 -> "going." f569 |
| T6 | 654-665 | 21.80-22.20 | dissolve + mask segitiga/diagonal | 12 | sorot oranye lampu beranda berlanjut; bidang segitiga diagonal terlihat f657-659 | "Somebody" -> "drags" f659 |
| T7 | 709-719 | 23.63-24.00 | dissolve | 11 | jendela hangat kanan-atas = jendela hangat adegan baru; tokoh diseret tetap di kiri-bawah | "and he" f702 -> "goes," f710 |
| T8 | 813-824 | 27.10-27.50 | dissolve + mask segitiga/diagonal | 12 | lampu oranye kiri-bawah -> lampu oranye teras rumah; tanah salju biru sama | "but" f807 -> "his wife" f815 |
| T9 | 869-877 | 28.97-29.27 | dissolve di dalam zoom-through jendela | 9 | kamera sedang push-in x4,07 (f825-868) ke jendela gelap; dissolve terjadi saat jendela memenuhi layar | "She's" f864 -> "sitting" f871 |
| T10 | 1115-1126 | 37.17-37.57 | dissolve | 12 | lonceng dinding (atas-tengah, x~0,4) menjadi lonceng di tangan Holt (atas, x~0,7): benda sama, posisi serupa; push-in 105 %/dtk sebelumnya menutup | "Well," f1106 -> "he was" f1123 |
| T11 | 1203-1210 | 40.10-40.37 | foreground-wipe (benda gelap) + dissolve | 8 | sarung tangan/lengan hitam Holt menyapu dari kiri-bawah (bulatan hitam f1205-1212) menutup layar sambil sertifikat fade-in | "so" f1196 -> "he faked" f1206 |
| T12 | 1236-1243 | 41.20-41.47 | match-dissolve posisi kepala | 8 | kepala Holt di peti (tengah) -> kepala Holt di tanah (tengah): ukuran & posisi sama; tongkat permen masuk dari kanan-bawah | "And the" f1234 -> "second" f1242 |
| T13 | 1385-1396 | 46.17-46.57 | dissolve | 12 | batang sekop vertikal (x~0,55) -> sekop dekat pintu; jendela persegi biru muncul di posisi jendela rumah ungu (x~0,65,y~0,28) | "instead." f1376 -> "She" f1395 |
| T14 | 1434-1441 | 47.80-48.07 | match-dissolve skala (wide -> CU) | 8 | wajah wanita kecil di tengah-bawah menjadi wajah besar di posisi yang sama (kepala = titik tetap) | "all night" f1422 -> "listening" f1440 |
| T15 | 1467-1473 | 48.90-49.13 | match-dissolve skala (CU -> wide) | 7 | kebalikan di atas; kepala menyusut ke posisi yang sama | "fast" f1466 -> "then" f1484 |
| T16 | 1577-1585 | 52.57-52.87 | dissolve + ramp cahaya | 9 | ruangan sebelumnya sudah dinaikkan 0,24->0,57 (f1545-1590) ke oranye fajar; dissolve ke lonceng bercahaya matahari: kedua shot bernada oranye-pink | "when it" f1577 -> "finally" f1584 |

Gerakan kamera yang berfungsi sebagai transisi tanpa potongan:

| frame | dtk | gerakan kamera 'penghubung' (tanpa potongan) | angka |
|--|--|--|--|
| 8-36 | 0.27-1.23 | menyelam ke liang (dive) | x4,68, tilt-down 49 % lebar, roll +12,4 deg; kecepatan puncak 287 %/dtk f20; profil [89,123,189,253,177,166,146,123] %/dtk per 1/8 durasi |
| 60-97 | 2.00-3.27 | tilt-up mengikuti tali ke lonceng | pan-y +147 % lebar, x0,79; puncak -90 %/dtk f71; Holt di peti -> tiang lonceng sambung lewat tali merah-putih |
| 112-139 | 3.73-4.67 | pull-out + tilt-down ke penampang tanah | x0,34, pan-y -54 %, puncak -207 %/dtk f125 (profil [-76,-140,-187,-126,-146,-114,-76,-43]) |
| 243-282 | 8.10-9.43 | push-in ke wajah Holt di peti | x2,02, puncak 79 %/dtk f261, profil lonceng [19,41,66,75,77,67,50,25] |
| 825-868 | 27.50-28.97 | push-in ke jendela rumah | x4,07, pan-x +69 %; kecepatan naik monoton [79,82,78,82,102,121,122,111] -> ease-in sampai dissolve |
| 1080-1114 | 36.00-37.17 | push-in ke lonceng dinding | x2,27, puncak 131 %/dtk f1099, profil [16,43,87,121,126,100,58,25] (ease-in-out) |
| 1127-1142 | 37.57-38.10 | pull-out cepat setelah dissolve | x0,47 dalam 16 f, profil [-284,-239,-210,-164,-113,-72,-36,-17] = ease-out murni (kecepatan awal tertinggi) |
| 1152-1199 | 38.40-40.00 | terbang melewati jendela ke antrean warga | x2,65, roll -8,5 deg, puncak 220 %/dtk f1169 (kertas beterbangan) |
| 1244-1270 | 41.47-42.37 | pull-out/crane-up dari kepala di tanah | x0,32, pan-y +49 %, puncak -282 %/dtk f1251, profil [16,-206,-252,-223,-159,-102,-56,-23] = ease-out |
| 1591-1638 | 53.03-54.63 | pull-out dari lonceng mengungkap wanita | x0,24, pan-x -32 %, puncak -153 %/dtk f1616, profil [-26,-67,-114,-134,-148,-125,-77,-31] (ease-in-out) |

Tidak ada match-cut gerak lain; "arah gerak sama" dipakai lewat tilt-up ke tali (60-97) yang mengantar dari peti ke lonceng, dan push-in ke jendela (825-868) yang diselesaikan oleh dissolve.

### A3. Tabel semua shot (sub-shot; batas = dissolve atau perpindahan kamera)
| # | frame | dtk | durasi | skala | sudut | subjek | lokasi | apa yang terjadi |
|--|--|--|--|--|--|--|--|--|
| 1 | 0-27 | 0.00-0.93 | 0.93 | MS->CU | eye->high | Holt + tetangga di tepi liang | kuburan musim gugur | dua tokoh bersalaman; kamera menyelam ke liang |
| 2 | 28-63 | 0.93-2.13 | 1.20 | CU | top-down | Holt di peti | dalam liang | senyum lebar, kamera roll+push |
| 3 | 64-97 | 2.13-3.27 | 1.13 | CU->MS | top-down->low | tali merah-putih ke lonceng | dinding tanah->tiang lonceng | kamera naik mengikuti tali (tilt-up) |
| 4 | 98-134 | 3.27-4.50 | 1.23 | CU->MS | low | lonceng + tiang | permukaan kuburan | lonceng bergoyang; rumput kuning->hijau; kamera tarik-mundur turun ke penampang |
| 5 | 135-303 | 4.50-10.13 | 5.63 | WS->CU | eye (penampang samping) | peti terkubur + orang bertopi tidur di jendela | penampang tanah | diam 3 dtk lalu push-in ke wajah Holt |
| 6 | 304-399 | 10.13-13.33 | 3.20 | MS | low | lonceng bersalju malam | kuburan bersalju | lonceng berayun, salju jatuh |
| 7 | 400-519 | 13.33-17.33 | 4.00 | MS->ECU | eye | pria bertopi tidur di ranjang | loteng | duduk, mendengar, cemberut; push-in ke mata |
| 8 | 520-567 | 17.33-18.93 | 1.60 | WS | eye | jalan desa bersalju | jalan | jalan kosong; lampu beranda menyala |
| 9 | 568-659 | 18.93-22.00 | 3.07 | MS | eye | pasangan di beranda bersekop | beranda | saling suruh periksa; pria berkeringat |
| 10 | 660-714 | 22.00-23.83 | 1.83 | WS | eye->low | istri menyeret dokter | halaman bersalju malam | dokter diseret dari ranjang |
| 11 | 715-818 | 23.83-27.30 | 3.47 | MS | eye | dokter + 2 warga | depan rumah | mayat berkedut; dokter menyebut sudah tanda tangan sendiri |
| 12 | 819-872 | 27.30-29.10 | 1.80 | WS->MS | eye | rumah istri | beranda rumah | kamera push-in cepat ke jendela gelap |
| 13 | 873-1019 | 29.10-34.00 | 4.90 | MS->CU | eye | istri di kursi goyang | ruang tamu gelap | duduk diam, sekop dekat pintu; kamera maju lalu CU wajah |
| 14 | 1020-1120 | 34.00-37.37 | 3.37 | CU->MS | eye | lonceng kecil di dinding + kode titik | ruang tamu | kamera menggeser ke dinding lalu push-in ke lonceng |
| 15 | 1121-1156 | 37.37-38.57 | 1.20 | MS | eye | Holt di peti-meja | ruang Holt | menyeringai, memegang lonceng |
| 16 | 1157-1206 | 38.57-40.23 | 1.67 | MS->WS | eye | surat tagihan beterbangan, kerumunan antri | jendela->kebun | kertas melayang, kamera terbang melewati jendela ke antrean warga |
| 17 | 1207-1239 | 40.23-41.33 | 1.10 | CU | eye | Holt memegang sertifikat kematian | ruang Holt | mengangkat sertifikat, uang di tangan, mata tertutup puas |
| 18 | 1240-1258 | 41.33-41.97 | 0.63 | CU | high | kepala Holt di tanah | petak sayur | kepala menyembul dari tanah, tongkat permen merah-putih |
| 19 | 1259-1349 | 41.97-45.00 | 3.03 | MS | eye->low | istri bersekop + kepala Holt | petak sayur depan rumah ungu | istri menggali, melempar Holt |
| 20 | 1350-1390 | 45.00-46.37 | 1.37 | MS | eye | Holt + istri lalu sekop tertancap | jalan setapak | Holt bangkit, kabur; sekop tegak |
| 21 | 1391-1437 | 46.37-47.93 | 1.57 | WS->MS | eye | istri di kursi goyang | ruang tamu malam | duduk mendengarkan |
| 22 | 1438-1469 | 47.93-49.00 | 1.07 | CU | eye | wajah istri | ruang tamu | mendengar cepat lalu lambat, tanpa ekspresi |
| 23 | 1470-1581 | 49.00-52.73 | 3.73 | MS->WS | eye | istri di kursi goyang | ruang tamu fajar | kursi goyang; cahaya berubah malam->fajar |
| 24 | 1582-1634 | 52.73-54.50 | 1.77 | CU->MS | low->eye | lonceng lalu istri bersekop | kuburan fajar | lonceng berhenti; kamera mundur mengungkap istri |
| 25 | 1635-1784 | 54.50-59.50 | 5.00 | MS | eye->low | istri menimbun gundukan | kuburan fajar | menyekop salju/tanah, kertas utang terkubur |

---
## B. KAMERA

### B1. Segmen gerak (otomatis dari kurva per frame, ambang |zoom|>10 %/dtk, |pan|>12 % lebar/dtk, |roll|>4 deg/dtk; gap <=5 f digabung; min 6 f)
| frame | dtk | gerakan | zoom total | pan x / y (% lebar) | roll (deg) | puncak zoom (%/dtk) | t-puncak (0-1) | puncak/rata | easing |
|--|--|--|--|--|--|--|--|--|--|
| 1-91 | 0.03-3.07 | tilt-up (konten turun) | x4.26 | -10 / +126 | +15.3 | +242 | 0.81 | 2.3 | ease-in (menambah cepat) |
| 112-139 | 3.73-4.67 | pull-out | x0.34 | -6 / -54 | +0.3 | -185 | 0.33 | 1.6 | ease-out (cepat lalu melambat) |
| 243-282 | 8.10-9.43 | push-in | x2.02 | +17 / -38 | +1.1 | +78 | 0.51 | 1.5 | ease-in-out |
| 310-331 | 10.33-11.07 | tilt-up (konten turun) | x0.85 | -8 / +65 | +2.0 | -82 | 0.43 | 1.5 | ease-in-out |
| 355-387 | 11.83-12.93 | pan kanan (konten ke kiri) | x0.73 | -31 / +8 | -13.7 | -42 | 0.53 | 1.4 | ease-in-out |
| 406-421 | 13.53-14.07 | push-in | x1.31 | +7 / +0 | -0.6 | +78 | 0.07 | 1.5 | ease-out (cepat lalu melambat) |
| 442-513 | 14.73-17.13 | push-in | x4.50 | -32 / +27 | +6.3 | +162 | 0.87 | 2.6 | ease-in (menambah cepat) |
| 526-561 | 17.53-18.73 | pull-out | x0.67 | +1 / -6 | -0.0 | -42 | 0.69 | 1.2 | linear |
| 574-589 | 19.13-19.67 | push-in | x1.17 | +1 / +1 | -0.4 | +42 | 0.07 | 1.4 | ease-out (cepat lalu melambat) |
| 601-619 | 20.03-20.67 | pan kanan (konten ke kiri) | x1.00 | -6 / +2 | +0.5 | +10 | 0.28 | 1.6 | ease-out (cepat lalu melambat) |
| 666-690 | 22.20-23.03 | push-in | x1.14 | +12 / +2 | -1.7 | +22 | 0.50 | 1.3 | linear |
| 753-766 | 25.10-25.57 | pan kanan (konten ke kiri) | x1.04 | -6 / -1 | -0.2 | +10 | 0.46 | 1.1 | linear |
| 825-868 | 27.50-28.97 | push-in | x4.07 | +69 / -8 | -2.5 | +124 | 0.79 | 1.3 | linear |
| 878-915 | 29.27-30.53 | push-in | x1.80 | -34 / +0 | +3.7 | +71 | 0.16 | 1.5 | ease-out (cepat lalu melambat) |
| 935-999 | 31.17-33.33 | pan kiri (konten ke kanan) | x1.91 | +72 / +6 | -1.5 | +55 | 0.31 | 2.8 | ease-out (cepat lalu melambat) |
| 1018-1074 | 33.93-35.83 | pan kanan (konten ke kiri) | x1.67 | -77 / +53 | +2.5 | +48 | 0.23 | 2.4 | ease-out (cepat lalu melambat) |
| 1080-1114 | 36.00-37.17 | push-in | x2.27 | +0 / +5 | +0.0 | +128 | 0.56 | 1.8 | ease-in-out |
| 1127-1142 | 37.57-38.10 | pull-out | x0.47 | +20 / -1 | +1.5 | -247 | 0.07 | 1.8 | ease-out (cepat lalu melambat) |
| 1152-1199 | 38.40-40.00 | push-in | x2.65 | -10 / +26 | -8.5 | +167 | 0.32 | 2.8 | ease-out (cepat lalu melambat) |
| 1211-1235 | 40.37-41.20 | pull-out | x0.49 | +1 / +68 | -0.2 | -115 | 0.21 | 1.3 | linear |
| 1244-1270 | 41.47-42.37 | pull-out | x0.32 | +17 / +49 | -0.3 | -261 | 0.31 | 2.0 | ease-out (cepat lalu melambat) |
| 1286-1318 | 42.87-43.97 | pull-out | x0.77 | +5 / -8 | -0.1 | -38 | 0.28 | 1.5 | ease-out (cepat lalu melambat) |
| 1349-1378 | 44.97-45.97 | push-in | x1.22 | +12 / +11 | -4.5 | +28 | 0.34 | 1.4 | ease-out (cepat lalu melambat) |
| 1397-1425 | 46.57-47.53 | pull-out | x0.57 | +36 / +8 | -6.1 | -80 | 0.25 | 1.4 | ease-out (cepat lalu melambat) |
| 1442-1464 | 48.07-48.83 | push-in | x1.10 | -1 / -0 | +0.3 | +15 | 0.50 | 1.1 | linear |
| 1474-1488 | 49.13-49.63 | roll | x0.99 | +4 / +0 | +4.0 | +21 | 0.79 | 2.8 | ease-in (menambah cepat) |
| 1499-1516 | 49.97-50.57 | roll | x1.03 | +1 / +1 | +1.4 | +10 | 0.88 | 2.6 | ease-in (menambah cepat) |
| 1591-1638 | 53.03-54.63 | pull-out | x0.24 | -32 / +2 | -0.1 | -152 | 0.53 | 1.7 | ease-in-out |
| 1644-1680 | 54.80-56.03 | push-in | x1.56 | -8 / -21 | -0.7 | +58 | 0.44 | 1.6 | ease-in-out |
| 1729-1770 | 57.63-59.03 | tilt-up (konten turun) | x0.89 | +11 / +42 | +4.8 | -14 | 0.46 | 1.6 | ease-in-out |

Kurva per frame: JSON `camera_curves` (zoom_pct_s, pan_x_pct_w_s, pan_y_pct_w_s, roll_deg_s; satuan per detik, 1 nilai per frame).

### B2. Gerakan kunci dan bentuk easing (untuk ditiru)
Fungsi tiru: ln(zoom(t)) = ln(Z) * e(t), t = 0..1 dalam durasi gerak. e(t) di bawah dipilih dari profil kecepatan 8 bin yang diukur.
- Push-in "pelan" ke tokoh (243-282, 40 f): Z=2,0; profil lonceng [19,41,66,75,77,67,50,25] %/dtk -> e(t)=smoothstep (3t^2-2t^3), puncak di t=0,5, puncak/rata 1,5.
- Push-in ease-in berakhir di dissolve (825-868, 44 f; 440-513, 74 f): Z=4,07 dan 4,5; kecepatan naik terus ([79..122] dan [16..152] %/dtk) -> e(t)=t^2 (ease-in), puncak 127 dan 166 %/dtk tepat saat dissolve menutup. Pola: kamera makin cepat menuju jendela/mata lalu dissolve menyembunyikan lompatan.
- Pull-out ease-out setelah transisi (1127-1142, 16 f; 1244-1270, 27 f): Z=0,47 dan 0,32; kecepatan awal tertinggi lalu mengecil ([-284..-17] %/dtk) -> e(t)=1-(1-t)^3. Pull-out ini selalu mulai tepat setelah dissolve (reveal).
- Dive masuk ruang (8-36, 29 f): Z=4,68 + tilt-down 49 % lebar + roll +12 deg; puncak 287 %/dtk di t~0,4 (cepat-masuk, ekor panjang) -> cubic-bezier(.3,0,.2,1)-like.
- Tilt/pan: tilt-up 147 % lebar dalam 38 f (60-97) bersama zoom-out x0,79; pan lambat 31-33 dtk (+71 % lebar, 65 f, puncak t=0,31, puncak/rata 2,8); whip-ish pan -77 % lebar dalam 57 f (1018-1074, puncak 134 %/dtk, t=0,23).
- Roll: hanya pada momen kejutan: +15 deg awal (dive), -13,7 deg dalam 0,9 dtk saat bel berayun di salju (11,8-12,9 dtk, f355-387), -8,5 deg saat terbang melewati jendela (38,4-40 dtk), +4-5 deg pada dua kali "reaksi" wanita (49,1 dan 57,6 dtk). Median |roll| 0,9 deg/dtk, persentil-95 10,6 deg/dtk.
- Shake: tidak ada. RMS jitter frekuensi tinggi 0,029 % lebar (0,2 px pada 720) pada 497 frame diam, frekuensi dominan 0,58 Hz (drift), amplitudo 0,07 px. Kamera mulus penuh, tidak ada handheld.
- Gerak latar vs karakter: shot diam (mis. 5,0-7,9 dtk) fitur latar tracking-inlier 99 % dan gerak residu 1,2-1,9 % piksel (hanya kedip/ekspresi/salju); parallax terlihat pada shot 1, 3, 4, 12 (rasio inlier 0,41-0,59 saat kamera 3D bergerak, objek dekat bergerak lebih cepat dari latar).

### B3. Angka ringkas
- Kamera diam (di luar segmen, frame valid): 36,0 % waktu; ada gerakan: 64,0 %. Namun "diam" masih memiliki drift push-in median +2,4 %/dtk (mean 2,0; 65 % frame diam bernilai >1 %/dtk) = x1,07 per 3 dtk, hampir tak terlihat tapi menghidupkan gambar.
- Push-in: 12 segmen, 424 f = 23,8 % waktu; pull-out: 8 segmen, 242 f = 13,6 %; dominan pan-x 10,5 %, pan-y (tilt) 8,7 %, roll 1,8 % (jumlah frame segmen >=10 f).
- Zoom total tipikal per gerakan (segmen >=10 f): push-in median x1,68 dalam 1,20 dtk, puncak median 74 %/dtk; pull-out median x0,48 dalam 0,95 dtk, puncak median 134 %/dtk.
- Kecepatan puncak mutlak: 287 %/dtk (dive f20), -207 %/dtk, -282 %/dtk, 220 %/dtk; pan puncak 134 % lebar/dtk.
- Median durasi gerakan 1,05 dtk (30 segmen), jeda median antar gerakan 0,63 dtk. Hampir tidak ada shot yang kameranya mati lebih dari 3 dtk: yang terlama adalah 5,0-8,0 dtk (cross-section, 3 dtk) dan 24-27 dtk (3 dtk, drift 3-9 %/dtk).
- Motion blur: tidak terlihat (kekuatan tepi tetap tajam di puncak 287 %/dtk, render cel dengan shutter ~0); jejak 0 px. Kekaburan hanya dari dissolve.

---
## C. AKSI / ANIMASI KARAKTER

Bahasa gerak: tokoh stik-figur dengan wajah dua-tiga pose (mata: bulat/setengah tutup/menyipit/lingkaran lebar; mulut: garis/senyum/oval/gigi), tubuh hampir kaku; hidup datang dari kamera, ekspresi berganti, dan properti. Tidak ada siklus jalan yang terbaca (tokoh bergeser/diseret, bukan berjalan). Tidak ada lip-sync fonem: mulut hanya berganti bentuk 2-3 pose; narator tidak menjadi mulut tokoh. Squash/stretch: tidak ada; overshoot: hanya pada lonceng/tali (ayun kecil); anticipation: hampir nol (aksi langsung).

### C1. Aksi per shot (waktu +-3 f)
- S1 (0,00-0,93): Holt berdiri di liang membeku dengan seringai lebar; tetangga bertopi menepuk bahunya (f0-8). Holt turun ke peti (kepala turun ~13 % tinggi layar, f10-24) sambil kamera menyelam. Aksi bersamaan dengan "They buried" (f0/7).
- S2 (0,93-2,10): Holt terlentang, senyum lebar tidak berubah selama 36 f (pose tahan 1,2 dtk); tali merah-putih mengikat jari muncul f47-63 pas "a bell tied to".
- S3 (2,13-3,23): tali jadi garis penuntun; lonceng baru terlihat f78 (kata "finger." f~80): aksi benda menyusul kata 0-2 f.
- S4 (3,27-4,47): lonceng bergoyang pelan; rumput kuning->hijau f98-103; pull-out menyingkap penampang (f112-139): orang bertopi tidur menengok di jendela muncul f135, 4 f setelah "scared" (f131).
- S5 (4,50-10,10): 3,0 dtk nyaris diam (f150-240, gerak residu 1,2-1,9 %). Mata Holt membulat pada f205 ("with a"), melotot f217 ("bell"), senyum f270; kepala orang di jendela mengangguk f135-210; tali tegang vertikal. Push-in 8,1-9,4 dtk ke wajah Holt.
- S6 (10,13-13,30): lonceng berayun di salju, salju turun terus, kamera tilt-up lalu pan kiri + roll -13,7 deg (f355-387) saat "ringing at two in the morning".
- S7 (13,33-17,30): pria bertopi tidur duduk di ranjang: netral f405 -> cemberut f420 ("decides") -> menyeringai miring f435 ("probably") -> mata tertutup puas f450 ("the wind.") -> merosot ke bawah selimut f465 -> mata satu terbuka cemas f480-495 ("faster, and") -> wajah memenuhi layar f495-513 (ECU topi). Perubahan ekspresi tiap ~15 f, lag 0-6 f setelah kata.
- S8 (17,33-18,90): jalan kosong; lampu beranda menyala; tak ada tokoh.
- S9 (18,93-22,00): suami (kumis, keringat) dan istri saling menyuruh "check"; mulut istri membuka saat "No, you" (f607); sekop jatuh/miring f628-653; anak kecil di belakang diam.
- S10 (22,00-23,83): istri menyeret dokter di salju (tubuh horizontal, diseret ke kiri); kamera pan kiri +-14 %/dtk.
- S11 (23,83-27,30): dokter berdiri: tatapan menyipit f736-765 ("twitch... dead."), lengan terangkat memegang kertas f780-810 ("I signed paper myself"); dua warga di latar melongok. 47 % frame diam penuh (movfrac<3 %).
- S12 (27,30-29,07): push-in ke jendela gelap (tak ada aksi tokoh).
- S13 (29,10-34,00): wanita di kursi goyang: ayunan kursi pelan, mata setengah tutup, alis datar. Cangkir di tangan; mulut membuka pada "one" (f998) lalu menutup f1020. Kamera yang bergerak, bukan tokoh.
- S14 (34,00-37,33): kamera menyapu ke dinding: lonceng kecil + kode titik-garis (3 pendek 1 panjang) terbaca saat "Three short, one long" (f977-1008); push-in ke lonceng f1080-1114.
- S15 (37,37-38,53): Holt di meja-peti menyeringai, memegang lonceng, "he was never dead" (f1123-1142).
- S16 (38,57-40,13): kertas tagihan beterbangan dari peti (f1157-1180, ~20 lembar, aksi sinkron "He owed money to half the town"), kamera terbang ke jendela dan menyingkap antrean warga berbaris di kebun.
- S17 (40,23-41,30): Holt mengangkat sertifikat (f1212), mata tertutup puas, uang di tangan (f1224-1235); lengan hitam menyapu layar f1205-1212 (foreground-wipe).
- S18 (41,33-41,93): kepala Holt menyembul dari tanah; tongkat permen berputar masuk dari kanan-bawah f1241-1251; daun kubis terpental f1254-1275.
- S19 (41,97-44,97): istri (ungu) menggali dengan sekop (f1290-1337) -> melempar Holt (f1332-1340); Holt bangkit f1339 dan lari (f1345-1357); lag gerak terhadap kata "dig him up" ~10 f (aksi menyusul kata).
- S20 (45,00-46,50): Holt dan istri sejajar, Holt melambai (f1351-1363), keluar frame; sekop tegak tertinggal (f1369-1390).
- S21 (46,53-47,90): wanita duduk di kursi goyang gelap, mendengar; kamera pull-out+pan kanan (f1397-1425).
- S22 (47,93-49,03): wajah wanita besar; garis cahaya melintang; mata setengah tutup; tidak ada gerak wajah selain mulut (f1440-1466).
- S23 (49,03-52,70): kursi bergoyang pelan (ayun ~ +-4 deg), rotasi kamera kecil; cahaya ramp ke fajar f1545-1590; cangkir di meja.
- S24 (52,73-54,50): lonceng berhenti: ayunan mati cepat; kamera pull-out mengungkap wanita bersekop.
- S25 (54,53-59,50): wanita menyekop gundukan; kertas utang jatuh f1680-1700; mengangkat sekop (f1700-1745) lalu menatap penonton dengan senyum tipis (f1760-1784); burung kecil di langit f1635.

### C2. Hubungan aksi dengan narasi
- Gerak kamera dan transisi mulai median 2,5 frame dari batas kata (selisih -6..+8 f); aksi tokoh biasanya menyusul kata 0-6 f (ekspresi) hingga ~10 f (aksi fisik: menggali), tidak pernah mendahului lebih dari ~4 f. Benda penjelas (lonceng, sertifikat, kode di dinding) muncul tepat pada kata atau +-3 f.
- Satu kata subtitle rata-rata 0,38 dtk (mediannya 0,37; p10 0,20; p90 0,60; maks 0,87), kecepatan 2,64 pergantian/dtk; satu keyframe ekspresi baru biasanya tiap 2-3 kata.
- Kontinuitas gerak: tokoh benar-benar diam (gerak residu <3 % piksel dan kamera tak aktif) = 19,4 % durasi (bobot per shot); dengan ambang 1,5 % = 13,5 % frame. Momen diam terpanjang: S5 (3,0 dtk), S11 (47 % dari 3,5 dtk). Ada hampir tak ada kalimat tanpa gerak: jika tokoh diam, kamera atau cahaya yang bergerak.
- Gerak massa: kerumunan belasan warga berbaris diam pada S16 (hanya terbawa kamera); salju dan kertas sebagai partikel.

---
## D. CAHAYA & WARNA

### D1. Tabel per shot
| # | dtk | lum rata | p5 / p50 / p95 | >0,8 % (rata/maks) | >0,5 % (rata/maks) | sorot % layar | lum sorot / luar | rasio | titik sorot (x,y) | vinyet (tepi/tengah) | R-B terang / gelap |
|--|--|--|--|--|--|--|--|--|--|--|--|
| 1 | 0.0-0.9 | 0.42 | 0.18 / 0.41 / 0.72 | 3.9 / 7.6 | 25.7 / 40.6 | 21 | 0.66 / 0.37 | 1.80 | (0.53, 0.27) | 0.99 | +0.27 / +0.29 |
| 2 | 0.9-2.1 | 0.42 | 0.12 / 0.37 / 0.78 | 4.1 / 5.1 | 29.5 / 35.1 | 13 | 0.74 / 0.37 | 2.00 | (0.29, 0.59) | 0.77 | +0.15 / +0.26 |
| 3 | 2.1-3.3 | 0.39 | 0.15 / 0.39 / 0.62 | 1.1 / 3.2 | 15.8 / 17.7 | 34 | 0.55 / 0.33 | 1.68 | (0.49, 0.64) | 0.93 | +0.41 / +0.23 |
| 4 | 3.3-4.5 | 0.40 | 0.13 / 0.42 / 0.63 | 1.2 / 4.4 | 29.8 / 40.6 | 33 | 0.54 / 0.33 | 1.65 | (0.59, 0.48) | 0.71 | +0.27 / +0.02 |
| 5 | 4.5-10.1 | 0.41 | 0.11 / 0.39 / 0.79 | 4.8 / 8.4 | 32.8 / 35.0 | 19 | 0.66 / 0.35 | 1.92 | (0.54, 0.57) | 0.56 | +0.20 / -0.08 |
| 6 | 10.1-13.3 | 0.38 | 0.11 / 0.38 / 0.77 | 4.1 / 8.1 | 27.2 / 36.5 | 15 | 0.69 / 0.33 | 2.11 | (0.58, 0.59) | 0.56 | -0.24 / -0.37 |
| 7 | 13.3-17.3 | 0.36 | 0.10 / 0.31 / 0.78 | 4.1 / 6.2 | 27.8 / 62.1 | 17 | 0.70 / 0.30 | 2.34 | (0.51, 0.56) | 0.45 | +0.19 / -0.04 |
| 8 | 17.3-18.9 | 0.47 | 0.18 / 0.50 / 0.72 | 1.6 / 2.8 | 49.2 / 58.1 | 40 | 0.61 / 0.36 | 1.69 | (0.48, 0.54) | 0.64 | -0.21 / -0.48 |
| 9 | 18.9-22.0 | 0.46 | 0.18 / 0.43 / 0.81 | 6.3 / 8.1 | 36.4 / 39.1 | 23 | 0.68 / 0.39 | 1.73 | (0.55, 0.40) | 0.85 | +0.29 / +0.06 |
| 10 | 22.0-23.8 | 0.37 | 0.16 / 0.33 / 0.69 | 1.2 / 1.6 | 25.5 / 36.2 | 21 | 0.60 / 0.31 | 1.97 | (0.43, 0.56) | 0.62 | -0.07 / -0.40 |
| 11 | 23.8-27.3 | 0.55 | 0.18 / 0.60 / 0.79 | 4.1 / 5.9 | 63.1 / 69.0 | 47 | 0.70 / 0.42 | 1.66 | (0.61, 0.53) | 0.94 | +0.29 / -0.15 |
| 12 | 27.3-29.1 | 0.26 | 0.07 / 0.25 / 0.52 | 0.5 / 1.0 | 5.8 / 28.8 | 18 | 0.47 / 0.22 | 2.10 | (0.55, 0.48) | 1.44 | -0.38 / -0.27 |
| 13 | 29.1-34.0 | 0.26 | 0.08 / 0.20 / 0.65 | 2.9 / 6.1 | 13.7 / 28.2 | 8 | 0.71 / 0.22 | 3.34 | (0.37, 0.39) | 0.72 | -0.19 / -0.08 |
| 14 | 34.0-37.4 | 0.32 | 0.09 / 0.27 / 0.74 | 3.9 / 7.0 | 20.5 / 28.2 | 17 | 0.72 / 0.26 | 2.79 | (0.24, 0.52) | 0.63 | -0.21 / -0.06 |
| 15 | 37.4-38.6 | 0.40 | 0.13 / 0.36 / 0.80 | 5.0 / 8.4 | 25.0 / 28.2 | 11 | 0.75 / 0.35 | 2.12 | (0.39, 0.30) | 0.84 | -0.06 / +0.07 |
| 16 | 38.6-40.2 | 0.54 | 0.18 / 0.52 / 0.92 | 14.1 / 21.9 | 54.4 / 70.1 | 18 | 0.80 / 0.48 | 1.69 | (0.51, 0.33) | 0.92 | +0.01 / +0.04 |
| 17 | 40.2-41.3 | 0.59 | 0.11 / 0.66 / 0.91 | 33.4 / 48.5 | 68.5 / 75.4 | 38 | 0.83 / 0.43 | 1.96 | (0.43, 0.48) | 0.66 | +0.17 / +0.12 |
| 18 | 41.3-42.0 | 0.42 | 0.17 / 0.35 / 0.92 | 8.0 / 9.0 | 22.7 / 36.2 | 8 | 0.87 / 0.38 | 2.29 | (0.53, 0.48) | 0.73 | +0.06 / +0.28 |
| 19 | 42.0-45.0 | 0.45 | 0.16 / 0.37 / 0.89 | 9.2 / 10.7 | 33.9 / 35.8 | 17 | 0.73 / 0.39 | 1.88 | (0.47, 0.25) | 1.03 | +0.03 / +0.17 |
| 20 | 45.0-46.4 | 0.46 | 0.17 / 0.41 / 0.88 | 9.2 / 11.1 | 36.3 / 43.0 | 20 | 0.70 / 0.40 | 1.75 | (0.43, 0.28) | 1.00 | +0.03 / +0.17 |
| 21 | 46.4-47.9 | 0.22 | 0.09 / 0.17 / 0.61 | 1.5 / 1.8 | 7.4 / 9.1 | 6 | 0.70 / 0.20 | 3.67 | (0.26, 0.35) | 0.80 | -0.23 / -0.09 |
| 22 | 47.9-49.0 | 0.31 | 0.09 / 0.23 / 0.77 | 3.8 / 5.2 | 19.5 / 20.6 | 13 | 0.71 / 0.25 | 2.81 | (0.50, 0.48) | 0.38 | -0.16 / -0.08 |
| 23 | 49.0-52.7 | 0.28 | 0.11 / 0.23 / 0.66 | 1.3 / 2.3 | 12.5 / 75.2 | 8 | 0.69 / 0.25 | 2.89 | (0.59, 0.33) | 0.69 | -0.21 / -0.06 |
| 24 | 52.7-54.5 | 0.66 | 0.16 / 0.73 / 0.88 | 23.8 / 26.5 | 81.1 / 86.5 | 55 | 0.78 / 0.51 | 1.53 | (0.56, 0.57) | 1.02 | +0.12 / +0.04 |
| 25 | 54.5-59.5 | 0.69 | 0.19 / 0.76 / 0.89 | 31.3 / 37.8 | 83.2 / 89.2 | 71 | 0.78 / 0.47 | 1.64 | (0.53, 0.54) | 1.14 | +0.21 / +0.03 |

Definisi: sorot = area dengan luminans buram (sigma 10 px) >= 0,75 x persentil-99; lum sorot/luar = rata-rata luminans di dalam/di luar area itu; rasio = sorot:luar; vinyet = rata-rata cincin tepi (r>0,85) / pusat (r<0,45), 1,0 = tanpa vinyet; R-B terang/gelap = rata-rata (R-B) pada 10 % piksel paling terang / 30 % paling gelap (positif hangat, negatif dingin). Luminans 0..1 dari BT.601 gray.

### D2. Ringkasan seluruh video (1785 frame)
- Luminans rata-rata per frame: < 0,25 pada 10.9 % frame; 0,25-0,50 pada 67.0 %; > 0,50 pada 22.1 %. Rata-rata 0.419; min frame 0,180, maks 0,725.
- Piksel lebih terang dari 0,8: rata-rata 7.7 % layar (maks 48,5 % pada kartu sertifikat); lebih terang dari 0,5: rata-rata 35.3 % (maks 89,2 %).
- Rasio sorot:latar rata-rata 2.17:1 (median 1.91); frame dengan rasio >=3: 13,2 %; >=2: 43,2 %; <1,6: 11,7 %. Luminans luar sorot rata-rata 0.34 vs dalam 0.70; luar sorot < 0,2 hanya 6,3 % frame. Area sorot rata-rata 24.8 % layar, <20 % layar pada 57,6 % frame. Persentil 5/95 rata-rata 0,13 / 0,77 (rasio 5,8:1). Vinyet rata-rata 0.79; vinyet kuat (<0,6) pada 29,9 % frame.
- Warna: saturasi HSV rata-rata 0,52. Pembeda adegan lewat palet: sore oranye (0-4 dtk: lum 0,39-0,43), malam biru kobalt+kuning lampu (10-36 dtk: lum 0,26-0,55, R-B terang -0,19..+0,29 / gelap -0,48..-0,05), siang hijau cerah (37-46 dtk, lum 0,40-0,59), fajar merah muda (52-59 dtk, lum 0,66-0,69, sorot 55-71 % layar, vinyet 1,0-1,14: paling terang dan paling "menyebar" - klimaks emosi dibuat cerah, bukan gelap). Kontras warna hangat/dingin terbesar: S11 doktor (R-B terang +0,29, gelap -0,15), S10 -> bayangan biru -0,40.
- Grain: noise frekuensi tinggi ~1,1/255 (median), tidak ada grain film yang sengaja.

### D3. Apa yang terasa fokus, apa yang menyebar
Dibandingkan ideal "satu sumber dominan + sisa redup" (target: sorot 8-20 % layar, rasio >=4:1, luminans luar <=0,15, vinyet <=0,6), video ini TIDAK berprinsip satu-sorot. Ia kartun high-key yang diwarnai oleh waktu: 67 % frame berluminans 0,25-0,5 dan tepi sering sama terang dengan pusat (vinyet rata-rata 0,79).
Shot yang paling dekat dengan "fokus":
- S13 (29,1-34,0 dtk, ruang tamu malam): sorot 8,2 % layar, rasio 3,34:1, luminans luar 0,22, lum sorot 0,71, vinyet 0,72; dua sumber: jendela biru-putih dingin + lampu/lantai oranye hangat di kiri, pita putih diagonal (berkas jendela) melintang wajah wanita pada f945-1060 dan f1436-1470 (pita ~7 % tinggi layar, sudut ~-12 deg, opak 70-90 %).
- S21 (46,5-47,9 dtk): sorot 5,5 %, rasio 3,67:1, luar sorot 0,195, lum rata 0,22; S23 rasio 2,89; S22 2,81 (vinyet 0,38 - tepi gelap); S14 2,79; S7 2,34.
- Arah cahaya: samping/belakang dari jendela (backlit, rim-lit pada kontur kepala), kontak bayangan keras berbatas hitam kartun (outline) bukan penumbra lembut. Dalam adegan luar malam sumber: lampu beranda oranye kecil (halo 6-10 % lebar, lum 0,6-0,8) di atas ambient biru-gelap (lum 0,2-0,3).
Apa yang membuat itu terasa fokus (kuantitatif): (1) satu warna hangat kecil (5-12 % layar) di dalam ambient dingin; (2) lum luar sorot ~0,2 sementara sorot ~0,7; (3) tepi lebih gelap 28-62 % dari pusat; (4) kamera mengarahkan titik terang ke sepertiga atas/tengah; (5) tidak ada sumber cahaya kedua yang menyaingi.
Yang membuat sisa adegan menyebar: rasio hanya 1,5-2,0:1 pada 11,7-43 % frame, sorot 20-71 % layar (S11, S24, S25 lebih dari 47 %), luar sorot 0,36-0,51, persentil-5 hanya 0,12-0,19 (tak ada hitam pekat; lum frame minimum 0,18).
- Bayangan jatuh: nyaris tidak ada bayangan lempar karakter; salju dan lantai diberi pantulan oranye lembut (S9-S11); bloom/glow = lingkaran lembut di sekitar lampu (diameter 6-10 % lebar) dan gradasi langit.
- Berkas volumetrik/kabut: tidak ada kabut; berkas jendela sebagai pita putih 2D; salju partikel (S6).

---
## E. EFEK & GRAFIS
- Subtitle: Satu sampai tiga kata sekaligus (median lebar 188 px; 90 % <= 385 px dari 720); kecepatan 2,64 pergantian/dtk; durasi kata median 0,37 dtk (p10 0,20; p90 0,60; maks 0,87). Posisi: pusat x=360 (tengah), tinggi kotak teks median 44 px (p10 35 px; satu baris), pusat y~900 px dari 1280 (70,3 %), garis atas y~882, bawah y~926. Font sans tebal geometris (kelas Montserrat Black/Poppins ExtraBold), putih dengan stroke hitam tebal ~4 px + bayangan jatuh lembut ke bawah. Kapitalisasi kalimat biasa (awal kalimat besar, sisanya kecil, tanda baca ikut tampil). Animasi muncul: tidak ada (pop/scale 1,0 pada frame pertama; ukuran area teks c+0 = c+6); pergantian keras 1 frame, tanpa fade. Penekanan kata: tidak ada perubahan warna/ukuran; tekanan hanya lewat gerak kamera/ekspresi.
- Subtitle selalu tampil: 99,94 % frame punya teks.
- Teks/kartu judul: tidak ada. Teks dunia: papan nama "S. HOLT 1849-1894", sertifikat kematian (f1207-1239, huruf serif), kartu tagihan beterbangan.
- Partikel: salju (S6, S10-S14), serpihan tanah di liang, ~20 lembar kertas (f1157-1180), daun kubis dan bongkah tanah (f1254-1340), kertas utang (f1680-1700); burung kecil di fajar.
- Retak: tidak ada; Flash: tidak ada; Getar: tidak ada. Bloom matahari/lampu ada (lihat D3).
- Color grading: per adegan, bukan satu LUT; transisi palet lewat dissolve atau ramp 25 f (lum 0,24 -> 0,57 pada f1545-1590).
- DOF: tidak ada blur latar terukur; semuanya tajam (render cel). Motion blur: tidak ada.

---
## F. RESEP (angka siap pakai)
1. Tanpa hard cut: pindah lokasi dengan dissolve 12 f (rentang 7-13 f), kadang bermask segitiga/diagonal; mulai dissolve 2 f setelah kata berganti (+-3 f), subtitle tidak dihapus.
2. Sebelum dissolve, kamera mempercepat (ease-in) ke objek/jendela/mata selama 40-70 f hingga x4 (puncak 125-165 %/dtk); setelah dissolve mulai pull-out ease-out 16-27 f dengan Z=0,32-0,47 (kecepatan awal 280 %/dtk).
3. Sambungkan dua adegan dengan poros yang sama: garis vertikal (tiang/tali/sekop) atau kepala di titik tengah yang sama (match skala, 8 f), atau benda yang sama di posisi sama (lonceng dinding -> lonceng tangan).
4. Satu adegan 1,1-8,3 dtk, median 3,2 dtk; rata-rata 3,5 dtk; jangan lebih pendek dari 1,1 dtk; klimaks (3 potong dalam 4 dtk, shot 1,1-2,9 dtk) lalu satu tahan penutup 6,8 dtk.
5. Kamera selalu hidup: diam hanya 36 %; sisa waktu diam tetap drift push-in +2,4 %/dtk (x1,07 per 3 dtk). Gerakan zoom tipikal x1,7 dalam 1,2 dtk, puncak 75 %/dtk, smoothstep.
6. Pindah ruang dengan kamera menembus: dive x4,7 dalam 29 f (puncak 287 %/dtk) + tilt-down 49 % + roll 12 deg; tilt-up mengikuti garis (tali) 147 % lebar dalam 38 f.
7. Roll hanya untuk kejutan: -14 deg/0,9 dtk (bel berbunyi), -8,5 deg saat terbang menembus jendela, +4 deg reaksi; selain itu 0. Shake 0 (RMS 0,2 px).
8. Subtitle: 1-3 kata, 2,6 pergantian/dtk, putih tebal stroke hitam, pusat y=900 px (70 %), tinggi 44 px, ganti keras 1 f tanpa animasi; selalu ada (99,9 % frame).
9. Palet per adegan: sore oranye 0-4 dtk, malam biru kobalt 10-36 dtk, siang hijau 37-46 dtk, fajar merah muda 52-59 dtk; ganti palet lewat dissolve atau ramp 25 f (lum 0,24 -> 0,57).
10. Cahaya fokus untuk ruangan malam: sumber hangat 5-12 % layar (lum 0,7) di ambient dingin (lum 0,2) = rasio 3,3-3,7:1, tepi 0,4-0,7 dari pusat; tambah satu pita putih diagonal 7 % tinggi melintang wajah. Video ini hanya melakukannya di 13 % frame; kita bisa menaikkannya jadi mayoritas.
11. Tokoh: 2-3 pose wajah, ganti tiap 15 f, lag 0-6 f setelah kata kunci; pose senyum tahan 36 f (1,2 dtk); tahan diam penuh <= 3 dtk bila kamera memainkan push-in.
12. Benda cerita (lonceng, sertifikat, kode, kertas) tampil tepat pada kata atau +-3 f, ukuran penuh layar saat kata penting (sertifikat memenuhi 70 % layar 1,1 dtk).
13. Partikel sebagai "hidup" sekunder: salju terus-menerus; ledakan satu kali ~20 kertas selama 24 f saat ide "utang" disebut.
14. Hindari motion blur dan DOF: render tajam, gerak dibuat oleh easing, bukan blur.
15. Struktur narasi-visual: kalimat dengan teka-teki (tiga pendek satu panjang) ditampilkan sebagai objek (kode titik-garis di dinding) saat dikatakan; tahan 3,4 dtk (shot 14) dengan push-in 2,27x untuk menekankan.
