# 11 - Why Drivers Started Filming The Road

Sumber: `Why Drivers Started Filming The Road.mp4` - 720x1280, 30 fps, 1867 frame, 62,23 dtk (H.264). Semua 1867 frame dianalisis (tanpa subsampling): histogram 8x8x8 + selisih piksel tiap pasangan frame, optical flow LK (300 titik, RANSAC similarity) di 180x320, statistik cahaya per frame, deteksi teks subtitle di resolusi penuh. Data mentah per frame: `11-why-drivers-started-filming-the-road.json`.

Catatan metode: luminans = 0,2126R+0,7152G+0,0722B pada nilai sRGB (tanpa linearisasi), skala 0-1. "Sorot" = piksel teratas (top 10% dan blob 85% puncak setelah blur sigma 4). Zoom dalam ln-skala (x = exp). Pan dalam % lebar layar (pan y juga dibagi lebar). Gerak kamera = fit similarity (zoom, pan, roll di sekitar pusat) pada fitur dominan; kamera ini 3D bebas (orbit/dolly) sehingga "roll" besar sebenarnya sering orbit + paralaks; kolom inlier/res90 menunjukkan seberapa andal. Ambang segmentasi: diam bila |zoom|<0,10 ln/dtk, pan<3% lebar/dtk, roll<3 deg/dtk.

## Ringkasan (8 temuan)
1. 20 shot, rata-rata 3.11 dtk, median 2.68 dtk, min 1.17, max 9.13; 0% shot < 1 dtk, 20% < 2 dtk. 19 transisi: 7 hard cut, 10 dissolve (5-13 f, median 9 f), 1 foreground wipe (wiper 5 f), 1 zoom-through kaca. Ritme TIDAK memendek menuju klimaks: paruh 1 = 2.95 dtk, paruh 2 = 3.28 dtk; klimaks (reveal dashcam) justru memakai shot diam 3,7-5,2 dtk.
2. Kamera: 37% frame diam, 32% pan, 14% roll/orbit, 8% tilt, 5% push-in, 4% pull-out. Kecepatan median pan 2,0 %lebar/dtk, p90 23, p99 65; zoom median 0,06 ln/dtk, p90 0,40, puncak 0,99.
3. Tidak ada camera shake: jitter frekuensi tinggi 0,045% lebar (RMS, frame diam). Benturan (f92-98, f921-925) divisualkan dengan serpihan + asap, bukan guncangan kamera.
4. Cahaya TIDAK fokus: lum rata-rata 0.40; frame < 0,25 hanya 7.4%, 0,25-0,5 = 70.5%, > 0,5 = 22.0%; rasio sorot:latar rata-rata 2.37:1 (blob puncak) / 2,6:1 (top-10%:sisa); tepi/tengah 0.74 (vinyet hampir tak ada). Rata-rata p5/p50/p95 = 0,10/0,37/0,81.
5. Satu-satunya adegan "terfokus" = malam: shot 14 (f1161-1309) lum 0,23, p50 0,19, > 0,5 hanya 10%, sorot:latar 3,5:1, tepi/tengah 0,55 (kerucut lampu di trotoar + lampu teras hangat vs bayangan biru). Shot 11 (f884-967) 3,0:1, lum 0,27.
6. Grading per lokasi: siang biru (sat 0,42-0,52), senja ungu (lum 0,33, sat 0,58), malam navy (lum 0,23-0,27, sat 0,57-0,62), hujan teal pucat (lum 0,27-0,32, sat 0,27-0,30). Setiap pindah lokasi = ganti palet + dissolve/hard cut.
7. Subtitle: 1-3 kata, 126 pergantian (2.02/dtk), median 12 f (0,40 dtk) per teks, rentang 3-54 f; tengah-bawah y=70,6% tinggi (903/1280), tinggi teks 60 px (4,7%); tanpa animasi masuk.
8. Aksi menyusul kata 0-15 f: "smashes" muncul f81, kontak mobil f92 (+11 f); "crash" f921, benturan f921-925 (+0-4 f). Hanya 14,9% frame benar-benar diam (selisih terkompensasi-kamera < 0,004); 5 dari 20 shot punya > 30% frame diam, semuanya shot dialog/reveal.

## A. Shot & transisi

### A1. Tabel transisi (semua 19)
| frame | detik | jenis | durasi | yang membuatnya mulus |
|--|--|--|--|--|
| 36-38 | 1,20-1,27 | zoom-through kaca + hard cut @37 | 3 f | Kamera menyelam menembus kaca depan; kaca biru memenuhi layar (lum 0,36 -> 0,43 -> 0,46) sehingga potongan tak terlihat; gerak masuk-ke-luar searah, mobil merah sama di shot berikut |
| 99 | 3,30 | hard cut / match-cut gerak | 1 f | Subjek sama (mobil merah + SUV), sumbu aksi sama; cut tepat 2 f setelah kontak (kata "right" f97); puing merah lanjut jatuh di shot baru |
| 142-148 | 4,73-4,93 | dissolve | 7 f | Kap SUV putih -> dashboard putih: massa putih bawah layar sama di kedua shot; tokoh kaget masih terbaca di bagian atas |
| 209 | 6,97 | hard cut | 1 f | Mobil merah tetap di tepi kanan, langit biru + highway sama, grading tak berubah (lum 0,46 -> 0,52); hanya jarak/skala berganti (POV jauh -> MS dekat) |
| 304-316 | 10,13-10,53 | dissolve (low-motion) | 13 f | Kamera diam; mobil merah di kanan-tengah di kedua shot sehingga massa merah tetap; langit biru berlanjut ke langit biru |
| 387 | 12,90 | hard cut | 1 f | Halaman sama (mobil merah di kanan), siang sama; berganti dari WS-rumput ke MS rumah; kata "doctor" mulai pas di cut |
| 479-484 | 15,97-16,13 | dissolve pucat | 6 f | Foreground-wipe benda: kepingan uang hijau memenuhi layar f457-480 (gt5 naik ke 0,70) menutup shot; keluar sebagai mobil merah besar |
| 556-561 | 18,53-18,70 | dissolve + ganti grading | 6 f | Mobil merah kiri-bawah menjadi mobil merah tengah; langit siang biru -> senja ungu (lum 0,49 -> 0,42) |
| 827-838 | 27,57-27,93 | dissolve | 12 f | Mobil merah diagonal -> tokoh kuning vertikal; ungu gelap -> biru pucat (lum 0,29 -> 0,47 selama dissolve) |
| 884 | 29,47 | hard cut | 1 f | Tumpukan uang di foreground kiri dua shot (hijau-putih); siang pucat -> malam (lum 0,46 -> 0,22) = lonjakan paling besar di video |
| 964-972 | 32,13-32,40 | dissolve (awan asap) | 9 f | Asap abu-abu bulat di tengah layar menutup shot, dissolve ke kantor |
| 1101 | 36,70 | hard cut | 1 f | Kata nyambung "year." -> "Yeah,"; tokoh pusat layar di kedua shot, lompatan skala sama |
| 1161 | 38,70 | hard cut | 1 f | Kolam -> halaman: kata "neck," -> "but"; tokoh kuning (kemeja kuning) tetap berada di kiri layar |
| 1308-1312 | 43,60-43,73 | foreground wipe (bilah wiper) | 5 f | Bilah wiper hitam menjadi tepi wipe: bergeser dari tengah ke kiri (f1307-1313), kanan bilah = shot hujan baru, kiri = halaman malam lama (dpix 0,08) |
| 1398-1405 | 46,60-46,83 | dissolve + push-through kaca | 8 f | Kamera menembus kaca jendela mobil, pantulan kaca menutup cut; sopir tenang -> POV di dalam mobil lain |
| 1497-1506 | 49,90-50,17 | dissolve + sapuan cahaya diagonal | 10 f | Kaca depan + sapuan cahaya diagonal f1500-1503 menutup cut |
| 1657 | 55,23 | hard cut | 1 f | Gerak kamera berhenti, wajah tokoh sama diperbesar (CU); langit biru-abu sama |
| 1687-1696 | 56,23-56,53 | dissolve (match wajah -> jalan) | 10 f | Wajah putih di tengah memudar menjadi kap dashcam putih; garis jalan menggantikan |
| 1802-1806 | 60,07-60,17 | dissolve + push-through kaca depan | 5 f | Mobil merah di ujung jalan -> interior; kamera menembus kaca; langit biru sama |

Pola: hard cut dipakai bila objek/warna/arah sama (match: mobil merah, langit biru) dan tepat sesudah puncak aksi; dissolve (5-13 f) dipakai bila lokasi/waktu/grading berganti; benda yang menutup layar (kaca, bilah wiper, uang, asap) dipakai sebagai penutup cut. Frame antara kandidat lain (f457-484, f511-546, f634-748) adalah gerak kamera/efek di dalam shot, bukan potongan.

### A2. Tabel shot
| no | frame | detik | dur (s) | skala | sudut | subjek / lokasi / peristiwa |
|--|--|--|--|--|--|--|
| 1 | 0-36 | 0.00-1.23 | 1.23 | CU-MS | eye, miring | Kokpit mobil merah dari samping: sopir stik kuning, senyum miring lalu seringai; kamera orbit turun, lalu menyelam ke kaca depan |
| 2 | 37-98 | 1.23-3.30 | 2.07 | WS | eye-low | Jalan raya siang, mobil merah menjauh, SUV putih menyusul dari belakang, tabrakan f92-98 |
| 3 | 99-144 | 3.30-4.83 | 1.53 | CU | low, 3/4 | Bumper merah penyok + kap SUV putih berasap, wajah sopir SUV kaget; kamera tilt naik x1,36 |
| 4 | 145-208 | 4.83-6.97 | 2.13 | POV-MS | high (dashboard) | Dashboard SUV putih; tokoh kuning kecil keluar dari mobil merah, pincang, pegang leher |
| 5 | 209-309 | 6.97-10.33 | 3.37 | MS | eye | Tokoh hijau menyalahkan, kuning terduduk pegang leher; kamera roll 31 deg lalu pan |
| 6 | 310-386 | 10.33-12.90 | 2.57 | MS | low (rumput) | Halaman: mobil merah, tokoh kuning, agen asuransi bawa koper + papan PAID; pull-out x0,64 |
| 7 | 387-481 | 12.90-16.07 | 3.17 | MS | low | Rumah: dokter, ranjang RS, tokoh kuning; f457-480 pusaran uang menutup layar |
| 8 | 482-558 | 16.07-18.63 | 2.57 | MS | low | Mobil merah (kuning di dalam) berputar; mobil teal menempel f535-555; orbit 86% lebar, roll 23 deg |
| 9 | 559-832 | 18.63-27.77 | 9.13 | WS-MS | low | Highway senja ungu, mobil merah lampu menyala, mobil-mobil lain (biru, putih, hijau, hitam) mengapit; orbit 3,8 dtk |
| 10 | 833-883 | 27.77-29.47 | 1.70 | MS | low | Tokoh kuning di depan garasi, melempar tangan, tumpukan uang meletus |
| 11 | 884-967 | 29.47-32.27 | 2.80 | WS | low | Malam: tumpukan uang, mobil hijau terjun, tabrak van putih f921-925, asap |
| 12 | 968-1100 | 32.27-36.70 | 4.43 | MS | eye | Kantor asuransi + skyline, agen bicara (lip-sync), angka papan 2 menjadi 0 (f~1063) |
| 13 | 1101-1160 | 36.70-38.70 | 2.00 | MS | eye | Kuning di kolam malam, bebek karet, garuk leher |
| 14 | 1161-1309 | 38.70-43.67 | 4.97 | MS | low | Halaman malam: kuning, polisi bertopi, tokoh hijau, mobil hijau berasap; kerucut lampu di trotoar |
| 15 | 1310-1401 | 43.67-46.73 | 3.07 | MS | high-eye | Station wagon tua di jalan hujan, pengemudi tenang minum kopi; kamera orbit + roll |
| 16 | 1402-1501 | 46.73-50.07 | 3.33 | POV-MS | eye | POV dari mobil belakang: lampu rem merah, kuning keluar dan pegang leher |
| 17 | 1502-1656 | 50.07-55.23 | 5.17 | MS | low (ke atap) | Interior mobil sopir tenang; kuning muncul di kaca depan, menunjuk kotak, merosot |
| 18 | 1657-1691 | 55.23-56.40 | 1.17 | CU | eye | Wajah kuning berkeringat tepat di depan dashcam |
| 19 | 1692-1803 | 56.40-60.13 | 3.73 | POV-WS | eye (dashcam) | Dashcam: jalan kosong, mobil merah muncul lalu mengerem, wiper 2x, UI REC/MPH |
| 20 | 1804-1866 | 60.13-62.23 | 2.10 | MS | eye | Interior mobil lewat kaca: sopir tenang menatap kamera, dashcam di kaca; push-in x1,26 |

### A3. Statistik
- n = 20; median 2.68 dtk; rata-rata 3.11; min 1.17 (shot 18 CU dashcam); max 9.13 (shot 9, orbit senja); % shot < 1 dtk = 0; % < 2 dtk = 20.
- Durasi (dtk): 1.23, 2.07, 1.53, 2.13, 3.37, 2.57, 3.17, 2.57, 9.13, 1.70, 2.80, 4.43, 2.00, 4.97, 3.07, 3.33, 5.17, 1.17, 3.73, 2.10.
- Per sepertiga video: shot 1-8 (0-18,6 dtk) rata-rata 2,33 dtk; shot 9-15 (18,6-46,7 dtk) 4,01 dtk (ada shot 9,13 dtk); shot 16-20 (46,7-62,2 dtk) 3,10 dtk. Pembukaan paling cepat (1,2-2,1 dtk), akhir melambat; frekuensi transisi 0,31 /dtk.

## B. Kamera (per frame: lihat JSON `per_frame`: zoom_ln, pan_x_pctW, pan_y_pctW, roll_deg)

### B1. Segmen gerak (tabel; "diam" < 12 f tidak ditampilkan)
| shot | frame | dtk | gerak | dur (s) | zoom total | pan x/y (%lebar) | roll (deg) | puncak (zoom ln/s ; pan %/s ; roll deg/s) | easing (t_puncak, puncak/rata2) | parallax res90 / inlier |
|--|--|--|--|--|--|--|--|--|--|--|
| 1 | 0-36 | 0.00-1.23 | tilt | 1.23 | x1.13 | +2 / +16 | +6.1 | 0.60 ; 118 ; 21 | ease-in (menambah, berhenti mendadak) (1.0, 5.08) | 2.7 / 0.80 |
| 2 | 38-52 | 1.27-1.77 | pan | 0.50 | x1.18 | +19 / +8 | -0.7 | 1.57 ; 213 ; 14 | ease-out (puncak awal, melambat) (0.29, 1.79) | 34.9 / 0.34 (inlier rendah: angka kasar) |
| 2 | 53-88 | 1.77-2.97 | push-in | 1.20 | x1.23 | +2 / -0 | +1.0 | 0.24 ; 4 ; 2 | ease-in-out (0.51, 1.42) | 3.2 / 0.80 |
| 2 | 89-98 | 2.97-3.30 | pan | 0.33 | x1.00 | +1 / -0 | +0.7 | 0.03 ; 5 ; 3 | linear (0.44, 1.2) | 5.4 / 0.83 |
| 3 | 99-116 | 3.30-3.90 | diam | 0.60 | - | - | - | - | - | - |
| 3 | 117-135 | 3.90-4.53 | tilt | 0.63 | x1.36 | +3 / +19 | +0.2 | 0.99 ; 59 ; 2 | ease-in-out (0.56, 1.96) | 4.7 / 0.69 |
| 4 | 145-175 | 4.83-5.87 | tilt | 1.03 | x1.17 | -1 / +6 | -0.3 | 0.18 ; 8 ; 1 | linear (0.27, 1.17) | 0.4 / 0.99 |
| 4 | 176-184 | 5.87-6.17 | push-in | 0.30 | x1.05 | -0 / +1 | -0.2 | 0.18 ; 5 ; 1 | linear (0.0, 1.14) | 0.4 / 1.00 |
| 4 | 185-208 | 6.17-6.97 | diam | 0.80 | - | - | - | - | - | - |
| 5 | 219-257 | 7.30-8.60 | roll | 1.30 | x0.76 | +8 / +8 | +31.1 | 0.42 ; 18 ; 38 | ease-in (menambah, berhenti mendadak) (0.71, 1.58) | 2.3 / 0.70 |
| 5 | 258-270 | 8.60-9.03 | diam | 0.43 | - | - | - | - | - | - |
| 5 | 271-293 | 9.03-9.80 | pan | 0.77 | x1.09 | +13 / -9 | +4.8 | 0.20 ; 31 ; 10 | ease-in-out (0.59, 1.45) | 1.8 / 0.81 |
| 5 | 294-309 | 9.80-10.33 | diam | 0.53 | - | - | - | - | - | - |
| 6 | 310-334 | 10.33-11.17 | pan | 0.83 | x0.64 | -15 / +2 | +4.0 | 0.85 ; 29 ; 11 | linear (0.79, 1.25) | 2.2 / 0.75 |
| 6 | 335-357 | 11.17-11.93 | pull-out | 0.77 | x0.73 | -8 / +1 | +2.0 | 0.71 ; 21 ; 5 | ease-out (puncak awal, melambat) (0.0, 1.69) | 1.0 / 0.90 |
| 6 | 358-386 | 11.93-12.90 | diam | 0.97 | - | - | - | - | - | - |
| 7 | 387-408 | 12.90-13.63 | diam | 0.73 | - | - | - | - | - | - |
| 7 | 409-430 | 13.63-14.37 | roll | 0.73 | x1.30 | -13 / +0 | +16.1 | 0.68 ; 29 ; 35 | ease-in-out (0.48, 1.61) | 1.8 / 0.80 |
| 7 | 431-451 | 14.37-15.07 | diam | 0.70 | - | - | - | - | - | - |
| 7 | 452-470 | 15.07-15.70 | tilt | 0.63 | x1.10 | +5 / +24 | +0.2 | 0.26 ; 67 ; 4 | ease-in-out (0.5, 1.73) | 9.5 / 0.48 (inlier rendah: angka kasar) |
| 8 | 482-558 | 16.07-18.63 | pan | 2.57 | x0.27 | +86 / -17 | +22.9 | 1.12 ; 59 ; 18 | ease-in-out (0.58, 1.6) | 10.4 / 0.41 (inlier rendah: angka kasar) |
| 9 | 561-586 | 18.70-19.57 | diam | 0.87 | - | - | - | - | - | - |
| 9 | 587-602 | 19.57-20.10 | pan | 0.53 | x1.05 | +6 / +2 | -4.7 | 0.18 ; 18 ; 13 | ease-in-out (0.33, 1.45) | 4.1 / 0.64 |
| 9 | 603-624 | 20.10-20.83 | diam | 0.73 | - | - | - | - | - | - |
| 9 | 625-633 | 20.83-21.13 | pull-out | 0.30 | x0.93 | +1 / -0 | +0.6 | 0.33 ; 10 ; 5 | ease-in (menambah, berhenti mendadak) (1.0, 1.39) | 7.4 / 0.72 |
| 9 | 634-748 | 21.13-24.97 | pan | 3.83 | x0.31 | +145 / -43 | +20.4 | 0.65 ; 71 ; 16 | ease-in-out (0.42, 1.77) | 6.7 / 0.55 (inlier rendah: angka kasar) |
| 9 | 749-811 | 24.97-27.07 | roll | 2.10 | x0.96 | +20 / -6 | +29.8 | 0.14 ; 18 ; 19 | tak-teratur/campuran (0.16, 1.32) | 2.4 / 0.71 |
| 9 | 812-832 | 27.07-27.77 | pan | 0.70 | x0.90 | +13 / -5 | +2.1 | 0.32 ; 39 ; 13 | ease-in-out (0.55, 1.54) | 2.6 / 0.75 |
| 10 | 838-863 | 27.93-28.80 | pan | 0.87 | x0.92 | -3 / +0 | +0.9 | 0.17 ; 11 ; 9 | ease-out (puncak awal, melambat) (0.12, 1.51) | 7.8 / 0.50 (inlier rendah: angka kasar) |
| 10 | 864-874 | 28.80-29.17 | tilt | 0.37 | x0.98 | +0 / +1 | +0.7 | 0.05 ; 4 ; 2 | linear (0.4, 1.11) | 1.1 / 0.94 |
| 11 | 884-895 | 29.47-29.87 | diam | 0.40 | - | - | - | - | - | - |
| 11 | 896-947 | 29.87-31.60 | pan | 1.73 | x2.15 | -34 / -1 | +2.6 | 0.92 ; 49 ; 14 | ease-in-out (0.67, 2.42) | 1.6 / 0.88 |
| 11 | 948-967 | 31.60-32.27 | diam | 0.67 | - | - | - | - | - | - |
| 12 | 970-1020 | 32.33-34.03 | roll | 1.70 | x1.26 | -4 / -6 | +14.7 | 0.20 ; 8 ; 14 | ease-in-out (0.46, 1.46) | 2.7 / 0.76 |
| 12 | 1021-1100 | 34.03-36.70 | diam | 2.67 | - | - | - | - | - | - |
| 13 | 1103-1133 | 36.77-37.80 | pan | 1.03 | x1.13 | -7 / +2 | -3.5 | 0.16 ; 11 ; 6 | ease-in-out (0.53, 1.48) | 0.9 / 0.93 |
| 13 | 1134-1160 | 37.80-38.70 | diam | 0.90 | - | - | - | - | - | - |
| 14 | 1161-1176 | 38.70-39.23 | diam | 0.53 | - | - | - | - | - | - |
| 14 | 1177-1215 | 39.23-40.53 | pan | 1.30 | x0.46 | -40 / +3 | +7.1 | 0.77 ; 44 ; 8 | ease-in-out (0.42, 1.39) | 2.2 / 0.75 |
| 14 | 1216-1243 | 40.53-41.47 | pull-out | 0.93 | x0.78 | -6 / +3 | +2.0 | 0.43 ; 12 ; 4 | ease-out (puncak awal, melambat) (0.11, 1.61) | 2.6 / 0.83 |
| 14 | 1244-1265 | 41.47-42.20 | diam | 0.73 | - | - | - | - | - | - |
| 14 | 1266-1273 | 42.20-42.47 | pan | 0.27 | x1.05 | +1 / -1 | +0.1 | 0.21 ; 6 ; 0 | linear (0.86, 1.15) | 0.5 / 0.99 |
| 14 | 1274-1288 | 42.47-42.97 | push-in | 0.50 | x1.08 | +2 / -2 | +1.1 | 0.21 ; 6 ; 4 | tak-teratur/campuran (0.0, 1.37) | 1.1 / 0.95 |
| 14 | 1289-1309 | 42.97-43.67 | diam | 0.70 | - | - | - | - | - | - |
| 15 | 1310-1383 | 43.67-46.13 | roll | 2.47 | x0.79 | +35 / +6 | +55.3 | 0.42 ; 27 ; 33 | tak-teratur/campuran (0.58, 1.41) | 3.4 / 0.55 (inlier rendah: angka kasar) |
| 15 | 1384-1392 | 46.13-46.43 | pan | 0.30 | x1.00 | +12 / +2 | +3.2 | 0.14 ; 57 ; 25 | tak-teratur/campuran (0.38, 1.37) | 5.7 / 0.43 (inlier rendah: angka kasar) |
| 15 | 1393-1401 | 46.43-46.73 | roll | 0.30 | x1.02 | +1 / -0 | +2.3 | 0.16 ; 10 ; 16 | ease-out (puncak awal, melambat) (0.25, 1.53) | 3.2 / 0.53 (inlier rendah: angka kasar) |
| 16 | 1402-1412 | 46.73-47.10 | pan | 0.37 | x1.01 | +1 / -0 | +0.5 | 0.06 ; 3 ; 3 | linear (0.0, 1.1) | 1.2 / 0.93 |
| 16 | 1413-1420 | 47.10-47.37 | tilt | 0.27 | x1.03 | +1 / +1 | +0.5 | 0.14 ; 7 ; 2 | linear (0.57, 1.17) | 3.8 / 0.76 |
| 16 | 1421-1481 | 47.37-49.40 | pan | 2.03 | x1.28 | +47 / -1 | +4.6 | 0.24 ; 43 ; 4 | ease-in-out (0.55, 1.84) | 1.4 / 0.90 |
| 16 | 1482-1501 | 49.40-50.07 | diam | 0.67 | - | - | - | - | - | - |
| 17 | 1502-1576 | 50.07-52.57 | diam | 2.50 | - | - | - | - | - | - |
| 17 | 1577-1642 | 52.57-54.77 | pan | 2.20 | x1.25 | -32 / +13 | -1.1 | 0.22 ; 24 ; 4 | ease-in-out (0.52, 1.55) | 1.3 / 0.93 |
| 17 | 1643-1656 | 54.77-55.23 | diam | 0.47 | - | - | - | - | - | - |
| 18 | 1657-1691 | 55.23-56.40 | diam | 1.17 | - | - | - | - | - | - |
| 19 | 1692-1803 | 56.40-60.13 | diam | 3.73 | - | - | - | - | - | - |
| 20 | 1804-1832 | 60.13-61.10 | push-in | 0.97 | x1.26 | -1 / -2 | -0.0 | 0.33 ; 3 ; 1 | ease-in-out (0.5, 1.3) | 0.7 / 0.96 |
| 20 | 1833-1866 | 61.10-62.23 | diam | 1.13 | - | - | - | - | - | - |

### B2. Statistik
- Jumlah segmen gerak non-diam (>= 6 f): 36 dalam 62,2 dtk = 0,58/dtk (gerak baru tiap 1,7 dtk); per shot 0-5.
- Waktu per gerak (di luar frame transisi): diam 37.2%, pan 32.1%, roll/orbit 14.2%, tilt 7.6%, push-in 4.9%, pull-out 3.9%.
- Push-in andal (inlier >= 0,6): n=4, median durasi 0,73 dtk, zoom total median x1,15 (p90 x1,25), puncak 0,23-0,33 ln/dtk. Pull-out: n=3, durasi 0,77 dtk, zoom x0,78 (= pull x1,28), puncak 0,43-0,71 ln/dtk. Pan: n=12, median 0,8 dtk, pan 13% lebar, puncak median 27 %/dtk (maks 49). Roll/orbit: n=4, median 1,5 dtk, 23 deg, puncak 27 deg/dtk.
- Kecepatan puncak ekstrem (swoop): f38-52 pan 213 %/dtk + zoom 1,57 ln/dtk (kamera meluncur dari kaca ke tracking belakang); tilt f117-135 zoom x1,36 dengan pan-y 19%; orbit f634-748 (3,8 dtk) pan 145% lebar, roll 20 deg, zoom x0,31.
- Easing (fit pada 49 segmen andal dan monoton, kedua video digabung; 25 dari video ini): linear 21, smoothstep (3t^2-2t^3) 12, easeOutQuad 8, easeInQuad 4, smootherstep 2, cubic 2. Gerak "drift" lambat (< 0,25 ln/dtk) = linear; gerak besar (zoom x1,2 atau pan > 10%) = smoothstep (puncak di t=0,45-0,6) atau easeOutQuad (kamera meluncur lalu melambat; t_puncak 0,0-0,3, puncak/rata-rata 1,6-1,8). Contoh: pull-out f335-357 easeOutQuad x0,73; pan f1577-1642 smoothstep, 32% lebar dalam 2,2 dtk; push-in f53-88 smoothstep x1,23 dalam 1,2 dtk; push-in f1804-1832 linear x1,26 dalam 0,97 dtk.
- Shake: RMS frekuensi tinggi 0,045% lebar (frame diam) = nol. Tidak ada getar impuls pada benturan. Tilt/roll tipikal: roll orbit 15-31 deg dalam 0,7-1,7 dtk; tilt naik 19% tinggi dalam 0,6 dtk.
- Kamera vs subjek: paralaks (res90 > 5 px) tinggi pada orbit/swoop (f38-52: 34,9; f452-481: 9,5; f482-558: 10,4; f634-748: 6,7), artinya latar berpindah berbeda dari karakter = kamera 3D, bukan zoom digital. Pada shot dialog (shot 12, 17-20) res90 < 0,7 dan inlier >= 0,95 = kamera rigid diam, hanya tokoh bergerak.

## C. Aksi / animasi karakter

Gaya: tokoh stik 2D (kepala bulat putih, badan kuning/hijau/merah) di dunia 3D realistis, tanpa tekstur: kepala + mulut diganti-ganti per kata (lip-sync kasar: 3 pose mulut, oval / garis / gigi, ganti tiap 3-6 f), mata setengah terpejam (deadpan), kepala bob miring. Mobil = animasi fisika (crumple, serpihan, asap).

Daftar peristiwa (frame / detik):
- **S1 f0-36 (0-1,2 dtk)**: sopir kuning tersenyum miring (f0-5) -> seringai lebar "troll" (f25-35); kepala bob kiri-kanan ~3 deg; tak ada gerak rem terlihat. Kata "He slammed brakes on the" muncul f0, 4, 18, 36: kata mendahului/bersamaan tanpa visual rem.
- **S2 f37-98 (1,2-3,3)**: mobil merah melaju menjauh f41-60; SUV putih mendekat f60-90 dengan asap ban (f60-75); kontak f92, serpihan merah f93-98. Kata "smashes" f81 -> kontak f92 = visual menyusul kata +11 f (0,37 dtk). Kamera push-in x1,23 f53-88 mengantisipasi benturan.
- **S3 f99-144 (3,3-4,8)**: setelah kontak, bumper merah penyok, SUV merayap naik; asap kap f110-140; wajah sopir SUV mata bulat (shock) f100-140; serpihan merah jatuh f115-130; ada anticipation pada tilt kamera naik (f117-135). Kata "into his bumper." f108-133 (aksi mendahului kata sekitar 15 f).
- **S4 f145-208 (4,8-6,9)**: POV dashboard; tokoh kuning kecil keluar mobil merah dan pincang (pose ganti tiap 5-6 f), tangan ke leher; frame diam 27% (jeda f185-208). Kata "limping" tepat selama gerak (sinkron).
- **S5 f209-309 (7,0-10,3)**: hijau (mulut terbuka, tangan di pinggang -> menunjuk) menyalahkan; kuning terduduk, meringis, mulut membuka lebar f209-245; pose tubuh berganti tiap ~4 f (f209-245: lengan berayun, kepala menggeleng). Kata "because he figures whoever hits you from behind always gets the blame" mengalir 0,4-0,5 dtk per teks; aksi bersamaan.
- **S6 f310-386 (10,3-12,9)**: kuning berdiri; agen asuransi masuk dari kanan membawa koper (f330-345); papan PAID diangkat f345-380; kuning tersenyum.
- **S7 f387-481 (12,9-16,0)**: dokter + kuning di ranjang; kuning di ranjang mengangkat tangan (f390-400), perawat memegang clipboard coklat (f410-455); f457-480 pusaran uang (partikel ~ ribuan kepingan) memenuhi layar dengan arus spiral dari ranjang ke atas; kuning bersorak (tangan naik f467-480). Efek partikel mulai 8 f setelah kata "pain" (f450).
- **S8 f482-558 (16,1-18,6)**: kuning di mobil merah (wajah santai), mobil teal menempel f535-555; kamera orbit mengikuti mobil.
- **S9 f559-832 (18,6-27,7)**: senja; mobil merah berhenti dengan lampu depan menyala; mobil-mobil lain bergerak masuk dari kiri f565-620 (biru), 640-700 (putih), 735-760 (hitam), hijau di kanan f685-830; kata "swerve." f815-830. Gerak massa: 4-6 mobil berurutan (kerumunan kendaraan), headlight bloom.
- **S10 f833-883 (27,8-29,5)**: kuning berdiri di atas tumpukan uang, lempar tangan ke atas f850-880 (tangan naik 3 pose); uang meletus partikel.
- **S11 f884-967 (29,5-32,3)**: malam; mobil hijau (pita merah) turun dari atas layar f885-895, kuning masuk dan pintu terbuka f905-910, melaju f911-921, menabrak van putih f921-925 (kata "crash" f921 = sinkron 0-4 f), serpihan hitam melayang f925-965, asap gumpal f935-965.
- **S12 f968-1100 (32,3-36,7)**: agen asuransi bicara (lip-sync), kepala miring; papan angka berubah 2 -> 0 pada f~1063 (kata "fifth neck"); ekspresi: datar -> bibir terangkat (f1010-1020) -> terbuka lebar (f1060-1080); frame diam 32%.
- **S13 f1101-1160 (36,7-38,7)**: kuning di kolam menggaruk leher, mata tertutup "aduh" (f1135-1155), bebek karet bergoyang (secondary).
- **S14 f1161-1309 (38,7-43,6)**: kuning + polisi ranger bertopi + hijau; hijau muncul besar di foreground f1210-1215 lalu mundur ke tengah f1220 (perubahan skala cepat); asap mobil hijau membubung; frame diam 22%.
- **S15 f1310-1401 (43,7-46,7)**: wiper lewat; pengemudi diam minum kopi f1350-1390 (tangan ke mulut), kepala mengangguk; kamera orbit.
- **S16 f1402-1501 (46,7-50,0)**: lampu rem merah menyala terus (f1405-1500); tokoh kuning keluar dari mobil depan f1443-1450 (pop-out), memegang leher f1455-1500.
- **S17 f1502-1656 (50,1-55,2)**: sopir tenang hold 47% frame; sopir menunjuk ke kotak (f1585-1600); kuning kecil muncul di kaca f1598-1615 lalu melompat dan terseret naik ke kaca f1615-1656; kata "He just points at a little box taped to his windshield." -> aksi sinkron.
- **S18 f1657-1691 (55,2-56,4)**: kuning wajah CU, mata membulat f1657, alis menekuk f1658-1675, setetes keringat meluncur; 54% frame diam (reaksi tahan).
- **S19 f1692-1803 (56,4-60,1)**: dashcam: jalan kosong; mobil merah muncul dari kanan f1722-1735, berhenti mendadak (lampu rem) f1740-1790; wiper menyapu f1708-1716 dan f1762-1768 (sekitar 8 f per sapuan).
- **S20 f1804-1866 (60,1-62,2)**: sopir menatap kamera dengan mata setengah, senyum tipis; push-in x1,26; hold 48%.
- Hubungan narasi: aksi bersamaan/menyusul kata 0-15 f; tidak pernah mendahului lebih dari ~5 f kecuali efek VFX (uang). Karakter hampir selalu bergerak (selisih terkompensasi-kamera median 0,019 = 1,9% intensitas rata-rata/frame, p10 0,003, p90 0,043); jeda diam terutama di shot 4, 5, 12, 14, 17, 18, 19, 20 (22-54% frame diam). Frame diam total = 14,9%.
- Siklus langkah: tidak ada siklus jalan/lari yang jelas; gerak berjalan (kuning pincang S4, hijau masuk S14) berupa slide + ayun kaki ~5-6 f/pose.

## D. Cahaya & warna

### D1. Tabel per shot (frame kecuali transisi)
| shot | lum rata2 | p5 / p50 / p95 | %>0.8 | %>0.5 | sorot:latar (puncak-blur) | top10%:sisa | area sorot (%) & pusat (x,y) | top10% energi | tepi/tengah | hangat sorot / bayangan | sat | diam (%frame) |
|--|--|--|--|--|--|--|--|--|--|--|--|--|
| 1 | 0.33 | 0.05 / 0.28 / 0.79 | 4.9 | 19.8 | 2.61:1 | 2.94:1 | 2.1 (0.29,0.31) | 0.24 | 0.83 | +0.10 / -0.07 | 0.45 | 0 |
| 2 | 0.54 | 0.33 / 0.53 / 0.86 | 8.7 | 58.6 | 1.65:1 | 1.73:1 | 5.1 (0.34,0.46) | 0.16 | 0.79 | -0.05 / -0.30 | 0.43 | 2 |
| 3 | 0.48 | 0.10 / 0.48 / 0.94 | 13.0 | 49.3 | 2.00:1 | 2.18:1 | 4.8 (0.60,0.25) | 0.19 | 1.30 | -0.01 / -0.02 | 0.38 | 0 |
| 4 | 0.46 | 0.05 / 0.51 / 0.95 | 13.2 | 50.8 | 2.07:1 | 2.29:1 | 5.1 (0.26,0.41) | 0.20 | 1.17 | +0.00 / -0.15 | 0.30 | 27 |
| 5 | 0.52 | 0.12 / 0.53 / 0.87 | 10.0 | 57.1 | 1.61:1 | 1.83:1 | 8.8 (0.36,0.35) | 0.17 | 0.83 | -0.04 / -0.26 | 0.42 | 24 |
| 6 | 0.47 | 0.19 / 0.43 / 0.89 | 10.4 | 30.6 | 1.93:1 | 2.14:1 | 3.3 (0.59,0.58) | 0.19 | 0.83 | -0.00 / -0.28 | 0.69 | 6 |
| 7 | 0.57 | 0.18 / 0.52 / 0.99 | 26.1 | 50.3 | 1.74:1 | 1.89:1 | 10.6 (0.60,0.47) | 0.17 | 0.76 | +0.00 / -0.08 | 0.43 | 0 |
| 8 | 0.48 | 0.21 / 0.49 / 0.74 | 2.7 | 45.7 | 1.57:1 | 1.73:1 | 6.0 (0.72,0.30) | 0.16 | 1.03 | -0.15 / -0.10 | 0.42 | 0 |
| 9 | 0.33 | 0.06 / 0.30 / 0.73 | 2.8 | 22.6 | 2.47:1 | 2.69:1 | 4.1 (0.56,0.36) | 0.23 | 0.75 | +0.01 / -0.04 | 0.58 | 0 |
| 10 | 0.47 | 0.16 / 0.47 / 0.75 | 2.9 | 42.7 | 1.51:1 | 1.78:1 | 7.6 (0.54,0.42) | 0.16 | 0.77 | +0.02 / -0.06 | 0.32 | 0 |
| 11 | 0.27 | 0.04 / 0.19 / 0.72 | 2.9 | 20.7 | 3.00:1 | 3.41:1 | 2.6 (0.42,0.57) | 0.27 | 0.56 | +0.08 / -0.41 | 0.62 | 0 |
| 12 | 0.51 | 0.11 / 0.52 / 0.94 | 13.1 | 53.6 | 1.67:1 | 2.00:1 | 9.9 (0.62,0.43) | 0.18 | 0.83 | +0.06 / +0.06 | 0.41 | 32 |
| 13 | 0.37 | 0.02 / 0.28 / 0.98 | 14.4 | 29.7 | 2.84:1 | 3.22:1 | 5.9 (0.87,0.54) | 0.26 | 0.60 | +0.04 / -0.31 | 0.57 | 2 |
| 14 | 0.23 | 0.03 / 0.19 / 0.70 | 3.7 | 10.4 | 3.53:1 | 3.93:1 | 2.0 (0.36,0.51) | 0.30 | 0.55 | +0.08 / -0.40 | 0.57 | 22 |
| 15 | 0.27 | 0.03 / 0.24 / 0.63 | 2.5 | 11.9 | 3.10:1 | 3.04:1 | 1.5 (0.40,0.49) | 0.25 | 0.56 | -0.10 / -0.23 | 0.50 | 0 |
| 16 | 0.32 | 0.05 / 0.22 / 0.81 | 5.9 | 24.9 | 2.90:1 | 3.13:1 | 10.0 (0.32,0.48) | 0.26 | 0.45 | -0.06 / -0.13 | 0.27 | 11 |
| 17 | 0.30 | 0.04 / 0.29 / 0.67 | 3.2 | 17.5 | 2.82:1 | 2.75:1 | 1.3 (0.36,0.54) | 0.23 | 0.71 | -0.11 / -0.15 | 0.30 | 47 |
| 18 | 0.41 | 0.04 / 0.37 / 0.97 | 8.8 | 40.5 | 2.41:1 | 2.69:1 | 4.3 (0.48,0.56) | 0.23 | 0.46 | +0.04 / -0.26 | 0.46 | 54 |
| 19 | 0.45 | 0.09 / 0.42 / 0.93 | 12.6 | 40.7 | 2.23:1 | 2.37:1 | 5.9 (0.50,0.64) | 0.21 | 0.53 | -0.04 / -0.27 | 0.38 | 34 |
| 20 | 0.51 | 0.21 / 0.49 / 0.85 | 11.3 | 47.6 | 1.77:1 | 1.86:1 | 10.3 (0.59,0.38) | 0.17 | 0.86 | -0.08 / -0.16 | 0.29 | 48 |

(Sorot:latar puncak-blur = rata-rata lum blob 85% puncak dibagi lum sisa; top10%:sisa = rata-rata 10% piksel tertinggi dibagi 90% lain; hangat = (R-B)/(R+B), nilai positif = hangat.)

### D2. Ringkasan
- Persentase frame: lum rata-rata < 0,25 = 7.4%; 0,25-0,5 = 70.5%; > 0,5 = 22.0%. Rentang lum rata-rata frame 0,19-0,66; tak pernah > 0,7.
- Rata-rata piksel > 0,8 = 7.7% (maks 37% di f477, pusaran uang); > 0,5 = 33.2% (maks 70% di f481).
- Rata-rata sorot:latar = 2.37:1 (blob) dan 2,58:1 (top-10% : sisa); area blob sorot 5.5% layar (5,5% tipikal; shot 7, 12, 16, 20 sampai 10%); energi top-10% = 21.5% dari total cahaya (merata ~10%, pekat > 35%).
- Vinyet: tepi/tengah = 0.74 (siang 0,75-1,3 = tak ada vinyet; malam/hujan/dashcam 0,45-0,71). Saturasi rata-rata 0.45.
- Arah/sifat cahaya: siang matahari tinggi dari samping-belakang, bayangan keras pendek di bawah mobil, langit gradien biru-putih; senja = backlight/rim ungu-oranye + lampu depan mobil (bloom estimasi visual +-8-12% lebar layar); malam = kerucut lampu mobil + lampu teras hangat (warm +0,08) vs bayangan biru dingin (-0,40): kontras warna sorot-bayangan 0,48 (shot 14), 0,49 (shot 11), 0,35 (shot 13); hujan = overcast difus, desaturasi (sat 0,27), kaca memantul. Volumetrik/kabut: ringan hanya di hujan (f1310-1500) dan asap (f935-965); berkas cahaya diagonal tipis di dissolve f1500-1503.
- Bayangan jatuh: keras, pendek, siang; panjang ke kiri-depan di malam (trotoar f1200-1300).
- Mengapa terasa tidak fokus: sorot:latar hanya 2:1 rata-rata, 90% frame lum 0,25-0,7 sehingga latar sama terangnya dengan subjek; vinyet nol di siang hari; saturasi tinggi merata; langit/jalan mengisi lebih 40% layar dengan lum 0,5-0,9.
- Pembanding ideal "satu sumber fokus dominan + sisa redup": lum rata-rata <= 0,20; p5 <= 0,03; p50 <= 0,15; piksel > 0,5 <= 8%; > 0,8 <= 3%; sorot:latar >= 6:1 (top-10%:sisa >= 8:1); area sorot 8-15%; energi top-10% >= 35%; tepi/tengah <= 0,45. Shot 14 (terbaik di video ini) hanya memenuhi p5 (0,03); mendekati pada lum 0,23, > 0,5 = 10%, > 0,8 = 3,7%, tepi/tengah 0,55; sorot:latar hanya 3,5:1 (ideal >= 6:1) dan energi top-10% 30%; hanya 7,4% frame video berada di lum < 0,25.

## E. Efek & grafis
- **Subtitle**: font sans tebal (kelas Montserrat ExtraBold / Arial Black), putih, outline hitam tebal +-5-6 px + shadow tipis; tengah horizontal (x tengah median 360 px = 50,0%), y tengah 903 px (70,6% tinggi); tinggi kotak teks median 60 px (4,7% tinggi), lebar 120-680 px (median 360). 1-3 kata sekaligus (kebanyakan 1-2; frase sampai 3-4 kata seperti "into his bumper."). Pergantian 126 kali (2.02/dtk), median 12 f (0,40 dtk), p10 4 f, p90 29 f. Animasi masuk: tidak ada (rasio lebar f0-f3 = 0,99-0,97 = tanpa scale-pop). Penekanan: tidak ada warna/ukuran khusus; semua putih. Teks hadir hampir terus-menerus (tak ada jeda panjang).
- **Judul/kartu**: tidak ada. **UI dashcam** (f1660-1800): teks REC merah, tanggal-waktu, MPH di pojok atas (kecil, 8-10 px), bar status bawah.
- **Partikel**: serpihan merah/abu pada benturan f93-130, pusaran uang f457-481 (gt5 0,50 -> 0,70), uang meletus f850-880, puing hitam f925-965, asap f935-965 + f1200-1300, kepingan hijau jatuh f1161-1200, hujan + wiper f1310-1800.
- **Retak/flash/getar**: tidak ada retak; flash putih tidak ada (dissolve pucat f479-484); getar kamera nol.
- **Color grading**: siang biru-cyan saturasi tinggi, senja ungu-pink, malam navy dengan lampu hangat, hujan teal-abu. Tidak ada grain terlihat; tidak ada bloom global (hanya bloom lampu).
- **DOF/blur latar**: ringan; latar jauh tetap tajam di siang, bokeh lembut di lampu malam (f1161-1300); tokoh 2D selalu tajam.
- **Motion blur**: hampir tidak ada; hanya sedikit streak di f37-44 (swoop, +-3-5% lebar layar) dan wiper.

## F. Resep (10-15 aturan berangka)
1. Panjang shot: median 2,7 dtk (rentang 1,2-5,2; satu shot orbit 9 dtk); transisi tiap 3,1 dtk; shot pembuka 1,2-2,1 dtk; reveal terakhir 3,7-5,2 dtk dengan kamera diam.
2. Komposisi transisi: 37% hard cut (dipakai hanya bila objek/warna/arah sama atau sesudah puncak aksi; potong 2-3 f setelah benturan), 53% dissolve 5-13 f (median 9 f = 0,3 dtk) untuk pergantian lokasi/waktu, 5% foreground wipe 5 f, 5% zoom-through kaca 3 f.
3. Penutup cut dengan benda: bilah wiper hitam sebagai tepi wipe 5-7 f bergeser tengah->kiri (f1307-1313), kaca depan + sapuan cahaya diagonal 4 f (f1500-1503), pusaran uang 24 f (f457-481) diikuti dissolve 6 f, asap bulat 9 f.
4. Kamera swoop: lompat tilt/pan 120-210 %lebar/dtk dengan ease-out selama 0,3-0,5 dtk (f38-52) lalu tahan 0,3-1,0 dtk; zoom total x1,2.
5. Push-in biasa: x1,15-1,26 selama 0,75-1,2 dtk, smoothstep 3t^2-2t^3 atau linear (puncak 0,23-0,33 ln/dtk); pull-out x1,28-1,5 selama 0,8 dtk, easeOutQuad (puncak awal 0,45-0,7 ln/dtk).
6. Pan karakter: 13% lebar dalam 0,8 dtk (puncak 27 %/dtk, ease smoothstep); pan panjang 30-47% lebar dalam 2,0-2,2 dtk (puncak 24-43 %/dtk).
7. Orbit/roll: 15-31 deg selama 0,7-1,7 dtk (puncak 27-38 deg/dtk) sambil parallax latar; orbit panjang 3,8 dtk (pan 145% lebar, roll 20 deg) untuk adegan massa mobil.
8. Kamera diam (37% waktu) dipakai untuk shot dialog + reveal; res90 < 0,7 px dan 0 shake; karakter tetap bergerak (selisih 1,9%/frame).
9. Dampak/benturan: debris + asap, tanpa shake; potong ke CU sudut baru 2 f sesudah kontak; kata kunci tampil 11 f SEBELUM kontak ("smashes" f81, kontak f92), kata pasca-benturan ("into his bumper.") tampil 8-15 f setelah kontak.
10. Subtitle: 1-3 kata, ganti tiap 12 f (0,4 dtk), tinggi 60 px/1280 (4,7%), tengah x, y=70,6% (903 px), putih + outline hitam 5-6 px, tanpa animasi, tanpa warna penekanan.
11. Lip-sync: ganti bentuk mulut tiap 3-6 f (3 pose), mata setengah terpejam, kepala bob 2-3 deg; hold diam 27-54% frame pada shot reaksi/reveal (CU wajah 1,2 dtk, 54% diam).
12. Grading per lokasi: siang biru (lum 0,45-0,57), senja ungu (0,33), malam navy (0,23-0,27), hujan teal (0,27-0,32); lonjakan lum antar shot sampai 0,24 (f884) dan 0,20 (f1101) = pergantian emosi.
13. Untuk cahaya FOKUS (mengacu shot malam terbaik, lalu dipertajam): lum rata-rata 0,20; p5 <= 0,03; sorot (kerucut lampu 10-15% area) 0,7-0,9; latar <= 0,12; sorot:latar >= 6:1 (referensi hanya 3,5:1); tepi/tengah <= 0,45; hangat sorot +0,08 vs bayangan biru -0,4.
14. Partikel massal (uang/serpihan): mulai 8 f setelah kata pemicu, durasi 24 f, memenuhi 70% layar (gt5 0,5 -> 0,7), ditutup dissolve pucat 6 f.
15. Rhythm: jangan percepat menjelang klimaks; sebaliknya akhiri dengan 2 shot diam (CU 1,2 dtk, dashcam 3,7 dtk, interior 2,1 dtk) = jeda/komedi reveal.
