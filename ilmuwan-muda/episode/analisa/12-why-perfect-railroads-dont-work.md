# 12 - Why Perfect Railroads Don't Work

Sumber: `Why Perfect Railroads Don't Work.mp4` - 720x1280, 30 fps, 1955 frame, 65,17 dtk (H.264). Semua 1955 frame dianalisis (tanpa subsampling): histogram 8x8x8 + selisih piksel, optical flow LK (300 titik, RANSAC similarity) di 180x320, statistik cahaya per frame, subtitle di resolusi penuh. Data per frame: `12-why-perfect-railroads-dont-work.json`.

Catatan metode: sama dengan analisis 11. Luminans Rec.709 pada sRGB (tanpa linearisasi); zoom dalam ln-skala; pan dalam % lebar layar; segmentasi gerak ambang zoom 0,10 ln/dtk, pan 3 %/dtk, roll 3 deg/dtk. Gerakan kamera di video ini sangat cepat dan 3D (terbang melalui ngarai), sehingga di segmen berinlier < 0,6 (ditandai) angka zoom/pan hanya perkiraan kasar; zoom "x>20" = artefak fit saat benda memenuhi layar, bukan zoom nyata.

## Ringkasan (8 temuan)
1. 13 shot (12 transisi), rata-rata 5.01 dtk, median 4.57 dtk, min 1.90, max 11.83; 0% < 1 dtk, 8% < 2 dtk. Tidak ada hard cut murni: 10 dissolve (9-11 f, median 11 f = 0,37 dtk), 2 foreground wipe (lokomotif 6 f, tiang lampu 4 f), ditambah 2 efek dalam-shot (radial blur rush 7 f f296-302, ledakan putih f1927-1933). Ritme tidak memendek: paruh 1 = 4.76, paruh 2 = 5.23 dtk; shot terpanjang 11,83 dtk ada di tengah (f1084-1438).
2. Kamera nyaris tak pernah diam: diam hanya 12% frame; pan 41%, push-in 22%, tilt 17%, roll 5%, pull-out 4%. Kecepatan median: pan 5,0 %lebar/dtk, zoom 0,16 ln/dtk, roll 3,3 deg/dtk; p90: pan 60 %/dtk, zoom 1,06 ln/dtk, roll 18 deg/dtk; puncak pan 330-411 %/dtk (f1093-1105), zoom 3,3 ln/dtk (f711-723).
3. Tidak ada shake: jitter frekuensi tinggi 0.11% lebar di frame diam; ledakan f1927 tanpa getar (pan < 0,4%/frame).
4. Cahaya tidak fokus: lum rata-rata 0.45; frame < 0,25 = 6.7%, 0,25-0,5 = 60.9%, > 0,5 = 32.4%; sorot:latar 2.01:1 (blob) / 2,03:1 (top-10%:sisa); tepi/tengah 0.91 (tanpa vinyet); piksel > 0,5 rata-rata 41%, > 0,8 = 6.8% (maks 82% di f1930, ledakan).
5. Bagian paling terfokus: interior gerbong (shot 6-7, f790-937): lum 0,23-0,26, > 0,5 = 6,7-8,6%, sorot:latar 3,4-3,8:1, top-10% energi 26%, kontras warna hangat/dingin 0,29 vs 0,15 (shot 6). Tetap < ideal 6:1.
6. "Sorot" di video ini bukan kerucut cahaya melainkan benda berpendar: rel memanas ungu -> pink -> kuning -> putih (f1150-1300, f1500-1540, f1690-1740) dengan bloom lembut; spot area rata-rata 10% layar, naik 27% di shot 13.
7. Subtitle: 117 pergantian (1.80/dtk), median 15 f (0,50 dtk) per teks, 1-3 kata, y tengah 903 px (70,5% tinggi), tinggi kotak 45 px (3,5%) = lebih kecil dari video 11.
8. Hampir tak pernah ada jeda aksi: hanya 2,0% frame benar-benar diam; 0 dari 13 shot punya > 30% frame diam; selisih terkompensasi-kamera median 0,028 (video 11: 0,019).

## A. Shot & transisi

### A1. Tabel transisi (semua 14 peristiwa)
| frame | detik | jenis | durasi | yang membuatnya mulus |
|--|--|--|--|--|
| 107-112 | 3,57-3,73 | foreground wipe lokomotif + asap, hard cut @112 | 6 f | Lokomotif hitam + kolom asap hitam melintas dekat kamera dari kiri (menutup 40-60% layar, dpix 0,10-0,18); setelah f112 kamera sudah naik menyorot tebing; arah gerak ke atas sama |
| 296-302 | 9,87-10,07 | radial motion-blur / frame-echo rush (tanpa cut) | 7 f | Kamera terus melaju ke depan (zoom sekitar 3 ln/dtk), frame ganda f297 + streak radial sepanjang ~15-25% tinggi layar (estimasi visual) menutup perpindahan gurun -> stasiun |
| 347-355 | 11,57-11,83 | dissolve | 9 f | Taipan kuning-merah di tengah -> lima insinyur; palet panas kuning/merah -> merah/oranye sama; garis kecepatan muncul di dissolve |
| 403-412 | 13,43-13,70 | dissolve | 10 f | Insinyur di balok -> bos di rel; dinding kanyon merah kanan tetap; kamera dalam gerak lanjut |
| 648-658 | 21,60-21,90 | dissolve; kamera jatuh ke tanah | 11 f | Kerikil oranye mengisi layar (f640-648) lalu dissolve ke geladak kayu oranye; match warna oranye |
| 788-791 | 26,27-26,37 | foreground wipe tiang lampu | 4 f | Tiang lampu biru-hitam melintas menutup 10-15% layar, gerbong kereta muncul di belakang tiang; kamera sedang bergerak cepat (pan -202% lebar dalam f724-768) |
| 851-861 | 28,37-28,67 | dissolve | 11 f | Jendela merah gerbong -> eksterior gerbong coklat/langit biru; kamera sama tetap dalam gerak |
| 933-943 | 31,10-31,43 | dissolve | 11 f | Jendela kayu + pria bowler -> aula stasiun: tokoh bowler di tengah layar di kedua shot (match tokoh/posisi) |
| 1080-1088 | 36,00-36,27 | dissolve | 9 f | Stasiun -> gerbong hijau kalender MAY (warna ke jingga-hijau); kamera mendekat ke gerbong |
| 1434-1444 | 47,80-48,13 | dissolve | 11 f | Bos + insinyur (tengah) -> rel sempurna (diagonal); palet oranye -> senja merah muda-biru |
| 1628-1638 | 54,27-54,60 | dissolve | 11 f | Pria payung (tengah) -> insinyur senyum (tengah); kepala bulat putih mengisi pusat di kedua shot |
| 1778-1788 | 59,27-59,60 | dissolve | 11 f | Insinyur di rel -> jembatan udara; langit biru -> senja pink |
| 1886-1894 | 62,87-63,13 | dissolve | 9 f | Kereta ular -> jembatan putih; kontras tinggi, lum naik 0,49 -> 0,70 |
| 1927-1933 | 64,23-64,43 | flash putih / ledakan (tanpa cut) | 7 f | Bola api putih dari bawah (gt8 0,35 -> 0,82, lum 0,70 -> 0,89 puncak f1930) menutup layar, lalu menjadi gumpalan jingga |

Pola: perubahan lokasi selalu lewat dissolve 9-11 f (bukan hard cut); transisi ke kamera-terbang (sub-shot panjang) memakai benda foreground yang melintas (lokomotif, tiang) atau gerak kamera sangat cepat (jatuh ke tanah, zoom blur) yang menyamarkan sambungan. Kandidat lain di data (f53-83, f246-270, f419-431, f496-516, f688-700, f1001-1018, f1103-1114, f1485-1499, f1526-1549, f1734-1742) adalah gerak kamera cepat/orbit dalam satu shot, bukan potongan.

### A2. Tabel shot
| no | frame | detik | dur (s) | skala | sudut | subjek / lokasi / peristiwa |
|--|--|--|--|--|--|--|
| 1 | 0-109 | 0.00-3.67 | 3.67 | MS-CU | low | Rel di ngarai merah: insinyur muda (topi biru, rompi teal) berjongkok menggergaji rel, lokomotif berlampu di kejauhan; push-in x2,5, orbit ke tebing, lokomotif lewat f100-111 |
| 2 | 110-350 | 3.67-11.70 | 8.03 | WS (aerial/tilt) | top-down ke low | Satu penerbangan kamera 8 dtk: tebing merah vertikal (f113-190, "two companies racing") -> menyelam ke dasar ngarai, tiang trestle dengan tokoh kecil (f190-250, "so deep") -> cakrawala gurun (f252-295) -> radial-blur rush ke aula stasiun (f296-320) -> spanduk "FIRST LINE IN GETS IT ALL!" + taipan topi silinder di karpet merah (f320-350) |
| 3 | 351-407 | 11.70-13.60 | 1.90 | MS | low | Lima insinyur duduk di balok melintang di atas ngarai, latar garis-garis kecepatan oranye-merah-biru; si termuda di kanan |
| 4 | 408-652 | 13.60-21.77 | 8.17 | MS-CU | low (parallax) | Bos (jas kuning, topi bowler) di rel melihat celah selebar jari, mukanya ungu + uap f517-560; kamera orbit/swoop; adegan debat dengan insinyur muda |
| 5 | 653-789 | 21.77-26.33 | 4.57 | MS | low-eye | Geladak kayu perusahaan saingan: petugas topi navy menyambung rel; kamera berputar cepat f724-768, percikan las f770-775 |
| 6 | 790-855 | 26.33-28.53 | 2.20 | MS | eye | Interior gerbong mewah "VANDERGOLD": kamera dolly ke jendela x4,2 -> penumpang topi silinder di kursi merah |
| 7 | 856-937 | 28.53-31.27 | 2.73 | MS-CU | eye | Gerbong luar "RED CANYON SHORT LINE" -> jendela, pria bowler berkacamata (clickety-clack) |
| 8 | 938-1083 | 31.27-36.13 | 4.87 | MS | eye->high | Aula stasiun: pria bowler membawa koran "THE CLICKETY CLACK LINE!", koran jatuh, orang berpindah (f940-1083), petugas kuning papan "ALL ABOARD!" |
| 9 | 1084-1438 | 36.13-47.97 | 11.83 | CU-MS | low (tanah) | Musim panas: kamera jatuh ke tanah, gerbong hijau + kalender MAY, rel kuning-ungu memanas dan celah menyempit (f1150-1320), bos kuning + insinyur senang (f1330-1430); 6 beat kamera |
| 10 | 1439-1632 | 47.97-54.43 | 6.47 | WS-ECU | low rel | Rel sempurna dari ketinggian rendah: rel mengerang, glow ungu->kuning (f1500-1540), pria payung terkejut (f1600-1630) |
| 11 | 1633-1782 | 54.43-59.43 | 5.00 | CU-MS | low | Insinyur tersenyum mengingat, rel menyala ungu-kuning, celah menutup, "Rail touching rail" |
| 12 | 1783-1889 | 59.43-63.00 | 3.57 | WS (aerial) | high-aerial | Kereta di jembatan ngarai: rel melengkung seperti ular (f1850-1885) -> kamera tilt ke jembatan lengkung putih (f1890+) |
| 13 | 1890-1954 | 63.00-65.17 | 2.17 | WS->CU | high-aerial->top-down | Kereta jatuh, ledakan/mushroom cloud f1927-1954, dua tokoh menonton dari platform (kaca mata melayang) |

### A3. Statistik
- n = 13; median 4.57 dtk; rata-rata 5.01; min 1.90 (shot 3); max 11.83 (shot 9); % < 1 dtk = 0; % < 2 dtk = 8.
- Durasi (dtk): 3.67, 8.03, 1.90, 8.17, 4.57, 2.20, 2.73, 4.87, 11.83, 6.47, 5.00, 3.57, 2.17.
- Shot panjang berisi banyak gerak kamera berbeda: shot 2 (8,03 dtk) = 9 gerak; shot 4 (8,17 dtk) = 8 gerak; shot 9 (11,83 dtk) = 17 gerak. Total 73 segmen gerak non-diam (>= 6 f) dalam 65,2 dtk = 1,12 gerak/dtk, yaitu gerak baru tiap 0,89 dtk (video 11: 36 gerak, 0,58/dtk, tiap 1,7 dtk).
- Ritme: shot 1-5 (0-26,3 dtk) rata-rata 5,27 dtk; shot 6-8 (26,3-36,1 dtk) 3,27 dtk (percepatan di bagian kereta/stasiun); shot 9-13 (36,1-65,2 dtk) 5,81 dtk. Klimaks (ledakan) tidak diperpendek: shot 12-13 = 3,57 + 2,17 dtk, tetapi gerak kamera jadi lebih ekstrem (tilt -111%/-307 %/dtk).

## B. Kamera (per frame: JSON `per_frame`)

### B1. Segmen gerak (diam < 12 f tidak ditampilkan; segmen < 6 f dihilangkan)
| shot | frame | dtk | gerak | dur (s) | zoom total | pan x/y (%lebar) | roll (deg) | puncak (zoom ln/s ; pan %/s ; roll deg/s) | easing (t_puncak, puncak/rata2) | parallax res90 / inlier |
|--|--|--|--|--|--|--|--|--|--|--|
| 1 | 0-49 | 0.00-1.67 | push-in | 1.67 | x2.54 | +8 / -1 | -8.0 | 1.86 ; 37 ; 28 | ease-out (puncak awal, melambat) (0.2, 3.07) | 1.1 / 0.90 |
| 1 | 50-86 | 1.67-2.90 | pan | 1.23 | x1.09 | +20 / +5 | +12.7 | 0.40 ; 121 ; 78 | ease-in (menambah, berhenti mendadak) (0.86, 2.48) | 17.8 / 0.23 (inlier rendah: angka kasar) |
| 1 | 87-109 | 2.90-3.67 | tilt | 0.77 | x1.11 | -2 / +6 | +1.9 | 0.52 ; 33 ; 17 | tak-teratur/campuran (0.0, 2.3) | 12.9 / 0.76 |
| 2 | 110-119 | 3.67-4.00 | roll | 0.33 | x1.13 | +5 / +4 | +7.4 | 0.65 ; 29 ; 33 | linear (0.67, 1.16) | 13.8 / 0.32 (inlier rendah: angka kasar) |
| 2 | 120-129 | 4.00-4.33 | pan | 0.33 | x1.34 | +12 / +8 | +4.0 | 1.14 ; 57 ; 23 | linear (0.56, 1.21) | 9.9 / 0.30 (inlier rendah: angka kasar) |
| 2 | 130-140 | 4.33-4.70 | tilt | 0.37 | x1.59 | +9 / +12 | -2.6 | 1.38 ; 47 ; 11 | linear (0.0, 1.14) | 6.2 / 0.61 |
| 2 | 141-147 | 4.70-4.93 | pan | 0.23 | x1.30 | +6 / +6 | +1.1 | 1.18 ; 36 ; 5 | pendek (None, None) | 3.5 / 0.62 |
| 2 | 148-187 | 4.93-6.27 | push-in | 1.33 | x2.88 | +6 / +22 | -10.3 | 1.16 ; 33 ; 16 | ease-out (puncak awal, melambat) (0.0, 1.46) | 3.4 / 0.62 |
| 2 | 188-233 | 6.27-7.80 | pan | 1.53 | x2.42 | +50 / -20 | +13.7 | 1.41 ; 88 ; 81 | ease-in (menambah, berhenti mendadak) (0.78, 2.17) | 5.9 / 0.56 (inlier rendah: angka kasar) |
| 2 | 234-251 | 7.80-8.40 | tilt | 0.60 | x0.93 | -8 / +9 | +1.9 | 2.08 ; 122 ; 27 | ease-in (menambah, berhenti mendadak) (0.71, 2.09) | 8.7 / 0.50 (inlier rendah: angka kasar) |
| 2 | 252-272 | 8.40-9.10 | pan | 0.70 | x0.96 | +4 / +1 | +0.6 | 1.79 ; 144 ; 18 | ease-out (puncak awal, melambat) (0.15, 3.17) | 5.8 / 0.79 |
| 2 | 273-341 | 9.10-11.40 | push-in | 2.30 | x>20 (tak andal) | -19 / -26 | +2.3 | 5.13 ; 52 ; 15 | ease-in-out (0.54, 2.33) | 5.7 / 0.51 (inlier rendah: angka kasar) |
| 3 | 360-407 | 12.00-13.60 | pan | 1.60 | x1.02 | +5 / +3 | +2.0 | 0.07 ; 16 ; 10 | ease-in (menambah, berhenti mendadak) (1.0, 3.05) | 0.7 / 0.99 |
| 4 | 408-416 | 13.60-13.90 | pan | 0.30 | x1.00 | +4 / -3 | +3.9 | 0.13 ; 42 ; 33 | ease-in (menambah, berhenti mendadak) (1.0, 1.39) | 2.5 / 0.68 |
| 4 | 417-457 | 13.90-15.27 | tilt | 1.37 | x2.17 | +44 / -65 | +51.7 | 1.62 ; 213 ; 118 | ease-out (puncak awal, melambat) (0.23, 2.38) | 2.7 / 0.63 |
| 4 | 458-477 | 15.27-15.93 | pan | 0.67 | x1.01 | -54 / +38 | -16.6 | 0.14 ; 136 ; 42 | tak-teratur/campuran (0.42, 1.36) | 6.5 / 0.47 (inlier rendah: angka kasar) |
| 4 | 478-485 | 15.93-16.20 | tilt | 0.27 | x1.02 | -2 / +4 | -1.1 | 0.18 ; 29 ; 7 | ease-out (puncak awal, melambat) (0.0, 1.71) | 2.8 / 0.67 |
| 4 | 486-494 | 16.20-16.50 | push-in | 0.30 | x1.09 | +0 / +1 | -0.3 | 0.39 ; 8 ; 7 | ease-in (menambah, berhenti mendadak) (1.0, 1.32) | 3.5 / 0.49 (inlier rendah: angka kasar) |
| 4 | 495-603 | 16.50-20.13 | pan | 3.63 | x0.91 | +52 / -13 | +8.0 | 0.68 ; 100 ; 43 | tak-teratur/campuran (0.63, 1.66) | 4.1 / 0.60 (inlier rendah: angka kasar) |
| 4 | 604-618 | 20.13-20.63 | push-in | 0.50 | x1.09 | -1 / -1 | -0.5 | 0.21 ; 4 ; 1 | linear (0.21, 1.18) | 0.3 / 0.98 |
| 4 | 628-652 | 20.93-21.77 | pan | 0.83 | x1.45 | +91 / -32 | +12.8 | 1.05 ; 263 ; 41 | ease-in-out (0.42, 1.92) | 3.8 / 0.58 (inlier rendah: angka kasar) |
| 5 | 653-691 | 21.77-23.07 | pan | 1.30 | x1.47 | +49 / +4 | +5.6 | 1.26 ; 122 ; 42 | ease-in (menambah, berhenti mendadak) (0.87, 2.34) | 2.1 / 0.78 |
| 5 | 692-703 | 23.07-23.47 | tilt | 0.40 | x1.05 | -10 / -16 | -7.1 | 1.04 ; 155 ; 85 | ease-in-out (0.36, 1.63) | 17.3 / 0.30 (inlier rendah: angka kasar) |
| 5 | 704-710 | 23.47-23.70 | pull-out | 0.23 | x0.94 | -0 / +2 | -0.1 | 0.31 ; 8 ; 10 | pendek (None, None) | 2.0 / 0.81 |
| 5 | 711-723 | 23.70-24.13 | push-in | 0.43 | x1.93 | -1 / -6 | -0.1 | 3.27 ; 65 ; 20 | tak-teratur/campuran (0.67, 1.66) | 5.3 / 0.62 |
| 5 | 724-768 | 24.13-25.63 | pan | 1.50 | x0.44 | -202 / +15 | +0.4 | 2.26 ; 324 ; 22 | ease-in-out (0.41, 2.12) | 8.0 / 0.52 (inlier rendah: angka kasar) |
| 5 | 769-775 | 25.63-25.87 | pull-out | 0.23 | x0.95 | -0 / -1 | +0.7 | 0.22 ; 4 ; 4 | pendek (None, None) | 1.9 / 0.87 |
| 5 | 776-789 | 25.87-26.33 | pan | 0.47 | x0.98 | +2 / -1 | +1.3 | 0.89 ; 6 ; 4 | linear (0.69, 1.2) | 0.8 / 0.93 |
| 6 | 790-830 | 26.33-27.70 | push-in | 1.37 | x4.22 | -1 / +2 | -0.4 | 2.37 ; 12 ; 4 | ease-out (puncak awal, melambat) (0.2, 2.07) | 2.5 / 0.80 |
| 6 | 831-849 | 27.70-28.33 | diam | 0.63 | - | - | - | - | - | - |
| 6 | 850-855 | 28.33-28.53 | pan | 0.20 | x1.00 | +0 / +0 | -0.0 | 0.57 ; 31 ; 2 | pendek (None, None) | 0.2 / 1.00 |
| 7 | 856-861 | 28.53-28.73 | pan | 0.20 | x1.00 | +0 / +0 | +0.0 | 1.44 ; 56 ; 4 | pendek (None, None) | 0.0 / 0.00 (inlier rendah: angka kasar) |
| 7 | 862-883 | 28.73-29.47 | push-in | 0.73 | x6.27 | +18 / +5 | +0.9 | 3.51 ; 149 ; 11 | tak-teratur/campuran (0.52, 1.38) | 9.8 / 0.44 (inlier rendah: angka kasar) |
| 7 | 884-894 | 29.47-29.83 | pan | 0.37 | x1.13 | +0 / +2 | +1.0 | 0.50 ; 51 ; 8 | ease-out (puncak awal, melambat) (0.2, 1.41) | 4.0 / 0.62 |
| 7 | 895-900 | 29.83-30.03 | tilt | 0.20 | x1.02 | -1 / +1 | -0.0 | 0.24 ; 14 ; 3 | pendek (None, None) | 1.4 / 0.88 |
| 7 | 910-928 | 30.33-30.97 | pan | 0.63 | x0.99 | +0 / +0 | +0.3 | 0.09 ; 65 ; 11 | ease-in-out (0.56, 2.24) | 3.2 / 0.69 |
| 7 | 929-937 | 30.97-31.27 | tilt | 0.30 | x1.01 | +0 / +0 | +0.6 | 0.09 ; 14 ; 9 | linear (0.62, 1.19) | 1.3 / 0.89 |
| 8 | 938-946 | 31.27-31.57 | tilt | 0.30 | x1.00 | +0 / +0 | +0.1 | 0.03 ; 7 ; 1 | ease-out (puncak awal, melambat) (0.0, 1.74) | 0.3 / 1.00 |
| 8 | 947-983 | 31.57-32.80 | pan | 1.23 | x1.03 | +16 / -0 | +4.8 | 0.11 ; 28 ; 7 | ease-in-out (0.61, 2.15) | 0.9 / 0.97 |
| 8 | 984-993 | 32.80-33.13 | push-in | 0.33 | x1.05 | +0 / +1 | +0.0 | 0.14 ; 5 ; 2 | linear (0.67, 1.04) | 0.5 / 0.99 |
| 8 | 994-1083 | 33.13-36.13 | pan | 3.00 | x0.71 | +256 / -4 | -16.2 | 0.37 ; 330 ; 23 | ease-out (puncak awal, melambat) (0.21, 3.56) | 4.7 / 0.64 |
| 9 | 1084-1092 | 36.13-36.43 | pull-out | 0.30 | x0.88 | -3 / -0 | +0.2 | 1.32 ; 21 ; 2 | ease-in (menambah, berhenti mendadak) (1.0, 1.49) | 5.1 / 0.79 |
| 9 | 1093-1105 | 36.43-36.87 | pan | 0.43 | x0.42 | +100 / +23 | +3.3 | 2.83 ; 411 ; 22 | ease-in-out (0.5, 1.64) | 11.2 / 0.55 (inlier rendah: angka kasar) |
| 9 | 1106-1120 | 36.87-37.37 | pull-out | 0.50 | x0.62 | +1 / +1 | -2.4 | 3.19 ; 41 ; 14 | ease-in-out (0.43, 1.63) | 15.9 / 0.30 (inlier rendah: angka kasar) |
| 9 | 1121-1135 | 37.37-37.87 | push-in | 0.50 | x1.12 | -0 / +0 | -0.1 | 0.26 ; 4 ; 1 | linear (0.64, 1.21) | 0.6 / 0.97 |
| 9 | 1136-1145 | 37.87-38.20 | tilt | 0.33 | x1.56 | -14 / -25 | -0.2 | 2.87 ; 131 ; 2 | ease-in (menambah, berhenti mendadak) (0.78, 1.51) | 3.1 / 0.64 |
| 9 | 1146-1158 | 38.20-38.63 | push-in | 0.43 | x1.56 | -1 / -0 | -0.1 | 2.86 ; 77 ; 3 | ease-out (puncak awal, melambat) (0.0, 1.47) | 17.1 / 0.25 (inlier rendah: angka kasar) |
| 9 | 1159-1178 | 38.63-39.30 | diam | 0.67 | - | - | - | - | - | - |
| 9 | 1179-1194 | 39.30-39.83 | push-in | 0.53 | x1.13 | -3 / +2 | -3.3 | 0.27 ; 8 ; 7 | linear (0.93, 1.14) | 0.7 / 0.99 |
| 9 | 1195-1228 | 39.83-40.97 | pan | 1.13 | x1.25 | -7 / +3 | -6.2 | 0.27 ; 9 ; 7 | ease-out (puncak awal, melambat) (0.15, 1.35) | 0.7 / 0.99 |
| 9 | 1229-1253 | 40.97-41.80 | diam | 0.83 | - | - | - | - | - | - |
| 9 | 1254-1263 | 41.80-42.13 | tilt | 0.33 | x0.96 | -1 / -4 | -1.6 | 0.30 ; 16 ; 9 | ease-in (menambah, berhenti mendadak) (0.78, 1.34) | 4.0 / 0.67 |
| 9 | 1264-1275 | 42.13-42.53 | pull-out | 0.40 | x0.76 | -0 / -2 | -1.3 | 0.85 ; 9 ; 8 | tak-teratur/campuran (0.55, 1.26) | 3.5 / 0.58 (inlier rendah: angka kasar) |
| 9 | 1276-1319 | 42.53-44.00 | diam | 1.47 | - | - | - | - | - | - |
| 9 | 1320-1338 | 44.00-44.63 | tilt | 0.63 | x0.46 | +20 / +44 | +7.7 | 2.50 ; 106 ; 20 | tak-teratur/campuran (0.56, 1.34) | 4.1 / 0.49 (inlier rendah: angka kasar) |
| 9 | 1339-1349 | 44.63-45.00 | pull-out | 0.37 | x0.74 | +1 / +7 | +3.3 | 1.89 ; 55 ; 12 | ease-out (puncak awal, melambat) (0.0, 2.19) | 1.9 / 0.86 |
| 9 | 1358-1366 | 45.27-45.57 | push-in | 0.30 | x1.08 | -0 / -1 | +0.6 | 0.56 ; 16 ; 3 | ease-in (menambah, berhenti mendadak) (1.0, 2.0) | 2.6 / 0.87 |
| 9 | 1367-1382 | 45.57-46.10 | tilt | 0.53 | x1.36 | -2 / -11 | +2.4 | 0.74 ; 29 ; 5 | tak-teratur/campuran (0.4, 1.32) | 1.3 / 0.90 |
| 9 | 1383-1389 | 46.10-46.33 | roll | 0.23 | x1.02 | -0 / -0 | +0.9 | 0.13 ; 3 ; 4 | pendek (None, None) | 0.4 / 1.00 |
| 9 | 1390-1415 | 46.33-47.20 | diam | 0.87 | - | - | - | - | - | - |
| 9 | 1416-1428 | 47.20-47.63 | roll | 0.43 | x0.99 | +0 / -1 | +1.5 | 0.06 ; 3 ; 4 | linear (0.5, 1.1) | 0.4 / 1.00 |
| 9 | 1429-1438 | 47.63-47.97 | pan | 0.33 | x0.99 | +1 / -0 | +0.6 | 0.06 ; 4 ; 4 | linear (0.33, 1.2) | 0.4 / 0.99 |
| 10 | 1439-1451 | 47.97-48.40 | diam | 0.43 | - | - | - | - | - | - |
| 10 | 1452-1480 | 48.40-49.37 | roll | 0.97 | x1.22 | -0 / -4 | +12.6 | 0.36 ; 15 ; 24 | ease-in (menambah, berhenti mendadak) (1.0, 1.81) | 3.0 / 0.73 |
| 10 | 1481-1592 | 49.37-53.10 | pan | 3.73 | x2.72 | -40 / +43 | +14.7 | 0.96 ; 114 ; 54 | ease-out (puncak awal, melambat) (0.15, 1.57) | 7.7 / 0.53 (inlier rendah: angka kasar) |
| 10 | 1593-1623 | 53.10-54.13 | push-in | 1.03 | x2.16 | -10 / +8 | -2.0 | 1.08 ; 28 ; 3 | ease-out (puncak awal, melambat) (0.23, 1.45) | 3.0 / 0.80 |
| 11 | 1639-1655 | 54.63-55.20 | tilt | 0.57 | x1.03 | +2 / -6 | +4.3 | 0.09 ; 22 ; 21 | ease-in (menambah, berhenti mendadak) (1.0, 1.97) | 2.6 / 0.73 |
| 11 | 1656-1661 | 55.20-55.40 | pan | 0.20 | x0.97 | +2 / -1 | +2.3 | 0.12 ; 20 ; 20 | pendek (None, None) | 2.3 / 0.78 |
| 11 | 1662-1669 | 55.40-55.67 | tilt | 0.27 | x0.98 | -0 / +1 | -0.0 | 0.12 ; 5 ; 3 | linear (0.43, 1.19) | 0.4 / 0.99 |
| 11 | 1678-1683 | 55.93-56.13 | push-in | 0.20 | x1.09 | +2 / -1 | +2.3 | 0.65 ; 20 ; 20 | pendek (None, None) | 1.0 / 0.94 |
| 11 | 1684-1716 | 56.13-57.23 | pan | 1.10 | x1.71 | +61 / -24 | +22.3 | 1.13 ; 105 ; 34 | ease-in-out (0.59, 1.69) | 5.9 / 0.49 (inlier rendah: angka kasar) |
| 11 | 1717-1733 | 57.23-57.80 | diam | 0.57 | - | - | - | - | - | - |
| 11 | 1734-1746 | 57.80-58.23 | tilt | 0.43 | x0.52 | -4 / +31 | +6.5 | 3.51 ; 217 ; 34 | ease-in-out (0.58, 1.56) | 19.8 / 0.28 (inlier rendah: angka kasar) |
| 11 | 1747-1752 | 58.23-58.43 | pull-out | 0.20 | x0.85 | -3 / +3 | +1.7 | 1.85 ; 52 ; 17 | pendek (None, None) | 2.2 / 0.72 |
| 11 | 1761-1782 | 58.70-59.43 | push-in | 0.73 | x1.11 | -1 / +1 | -0.3 | 0.40 ; 7 ; 3 | ease-in (menambah, berhenti mendadak) (1.0, 1.78) | 0.4 / 1.00 |
| 12 | 1783-1822 | 59.43-60.77 | push-in | 1.33 | x2.22 | -10 / +14 | -12.7 | 0.90 ; 22 ; 19 | tak-teratur/campuran (0.79, 1.27) | 2.8 / 0.58 (inlier rendah: angka kasar) |
| 12 | 1823-1836 | 60.77-61.23 | pan | 0.47 | x1.04 | -13 / +4 | -0.5 | 0.29 ; 32 ; 19 | linear (0.38, 1.16) | 15.4 / 0.31 (inlier rendah: angka kasar) |
| 12 | 1837-1850 | 61.23-61.70 | roll | 0.47 | x0.89 | -1 / +9 | -16.3 | 0.92 ; 33 ; 62 | ease-out (puncak awal, melambat) (0.15, 1.66) | 5.8 / 0.43 (inlier rendah: angka kasar) |
| 12 | 1851-1889 | 61.70-63.00 | tilt | 1.30 | x0.97 | +0 / -3 | +1.8 | 0.39 ; 13 ; 13 | ease-out (puncak awal, melambat) (0.0, 1.8) | 3.3 / 0.74 |
| 13 | 1890-1954 | 63.00-65.17 | tilt | 2.17 | x0.36 | -6 / -111 | -16.5 | 3.02 ; 307 ; 266 | ease-in (menambah, berhenti mendadak) (0.7, 3.79) | 5.3 / 0.78 |

### B2. Statistik
- Waktu per gerak: diam 11.6%, pan 41.2%, push-in 21.9%, tilt 16.8%, roll 4.9%, pull-out 3.6%.
- Segmen andal (inlier >= 0,6): push-in n=11, median 0,53 dtk, zoom median x1,13 (p90 x2,88), puncak median 0,56 ln/dtk (maks 3,27); pull-out n=2, 0,33 dtk, zoom x0,81, puncak 1,6 ln/dtk; pan n=11, median 0,70 dtk, puncak median 42 %/dtk (maks 330); tilt n=13, median 0,37 dtk, pan-y 6%, puncak median 29 %/dtk (maks 307); roll n=2, 0,7 dtk, 7 deg.
- Gerak besar bertopeng ease-out: push-in f0-49 x2,54 dalam 1,67 dtk, easeOutQuad (puncak 1,86 ln/dtk di t=0,2, puncak/rata-rata 3,07), push-in f148-187 x2,88 (1,33 dtk), push-in f790-830 x4,2 dalam 1,37 dtk easeOutQuad; tilt/pan puncak 100-330 %/dtk dengan ease-out (t_puncak 0,15-0,23, puncak/rata-rata 1,6-3,6: f417-457, f994-1083, f1481-1592).
- Easing (fit 49 segmen kedua video; 24 dari video ini): linear 21, smoothstep 12, easeOutQuad 8, easeInQuad 4, smootherstep 2, cubic 2 gabungan. Di video ini ease-out dominan untuk gerak besar (easeOutQuad: f0-49, f148-187, f790-830, f994-1083, f1593-1623; easeOutCubic: f1339-1349 pull-out x0,74 dalam 0,37 dtk), easeInQuad untuk jatuh/akselerasi (f653-691, f1136-1145, f1452-1480, f1639-1655), linear untuk drift (f360-407, f604-618, f1121-1135, f1179-1194, f1761-1782).
- Shake: tak ada (0,11% lebar RMS di frame diam). Roll/tilt tipikal: orbit 12-52 deg dalam 0,5-1,4 dtk (f417-457: pan 44, tilt 65, roll 52 deg, zoom x2,17, 1,37 dtk).
- Kamera vs subjek: paralaks (res90 > 5) pada hampir semua gerak dasar (f50-86: 17,8; f188-233: 5,9; f495-603: 4,1; f724-768: 8,0; f1481-1592: 7,7) = kamera 3D, bukan zoom digital; karakter bergerak independen di atas latar yang berpindah.

## C. Aksi / animasi karakter

Gaya: tokoh stik 2D (kepala bulat putih, kostum berwarna) berpijak di dunia 3D bergaya senja ngarai, kamera selalu menjadi aktor utama. Lip-sync kasar (3 pose mulut: oval, garis, gigi), alis dan mata ekspresif (mata bulat saat kaget, alis turun saat marah), tubuh miring ke kamera.

Daftar peristiwa (frame / detik):
- **S1 f0-109 (0-3,7)**: insinyur muda menggergaji rel: tubuh condong ke depan, lengan mengayun (f15-30), percikan cahaya di rel f19-23; ekspresi: puas -> tersenyum lebar (f20-40) -> menyeringai (f40-55); kemudian kamera orbit dan ia berdiri tegak dengan tangan di pinggang (f60-85); lokomotif berjalan mendekat f95-111 dengan asap hitam. Kata "He sawed" f0, "gaps" f14, "into a" f27, "railroad" f36: percikan gergaji (f19-23) menyusul kata "gaps" +5-9 f.
- **S2 f110-350 (3,7-11,7)**: tidak ada karakter hidup 70% waktu: fly-through: tokoh kecil di ujung balok trestle (f215-262) ikut miring bersama balok; benda: tiang listrik, derek trestle (f160-215), baja bergoyang; taipan topi silinder di karpet merah dikelilingi kantong uang (f320-350), mata sipit/mengedip f345-350. Aksi mendahului kata bila ada: "so deep" f175-225 saat kamera masuk ngarai.
- **S3 f351-407 (11,7-13,6)**: lima insinyur duduk; yang termuda menunjuk/menoleh, ekspresi berubah mata bulat (f385-395), memicing (f386); posisi hold 0,2 dtk.
- **S4 f408-652 (13,6-21,7)**: bos berjalan (f410-480) melangkah ke kamera dan menunduk memperlihatkan celah ("a finger wide" f425-450: tubuh condong 40 deg ke bawah, topi), kemudian tegak lalu marah: wajah memerah-ungu (f512-524 perubahan warna dalam 12 f), uap putih menyembur dari kepala (f525-560, 2 puff), tangan di pinggang; insinyur muda menggeleng dan menolak (f565-640). Aksi mendahului kata: ungu mulai f517, kata "purple." f524 (aksi mendahului +7 f); "You're wrecking" f548-560 (marah) sinkron.
- **S5 f653-789 (21,8-26,3)**: petugas topi navy duduk di ujung rel, lalu berdiri dan menatap kamera dengan mata sinis (f700-720); percikan las f770-775 setelah kata "first."(f765).
- **S6 f790-855 (26,3-28,5)**: penumpang topi silinder minum, tersenyum (mata sipit f820-835), menyeka (f850-855): ekspresi santai kontras dengan gerak kamera.
- **S7 f856-937 (28,5-31,2)**: pria bowler berkacamata di jendela: mata bulat -> sipit (f880-905), tersenyum nakal; keringat (f915-925); "clickety clack" mulutnya bergerak.
- **S8 f938-1083 (31,2-36,1)**: pria koran: koran memenuhi layar (f945-1005), gestur menengok; menjatuhkan koran dan berjalan menjauh (f1010-1050): langkah 5-6 f per pose; koran terbang/melayang (f1035-1050, secondary motion); petugas kuning memegang papan ALL ABOARD (f1050-1080).
- **S9 f1084-1438 (36,1-47,9)**: insinyur masuk: kepala muncul dari kiri-bawah (f1108-1112), mengangkat tangan menggaruk kepala (f1115-1140); celah menyempit: rel berubah warna ungu -> pink -> kuning (f1150-1300); koin jatuh dalam celah (f1240-1255), lembaran kertas jatuh (f1270-1330); lengan derek menurunkan kertas (f1285-1320); bos kuning masuk dari atas (f1322-1340), lalu insinyur masuk dengan ekspresi datar (f1330-1345); bos tersenyum lebar (f1345-1365), mengangguk; bicara 1370-1430 (lip-sync); hold 6% frame.
- **S10 f1439-1632 (48,0-54,4)**: rel sempurna: rel melenturkan, mengerang (f1515-1540: glow + percikan f1520-1530); pria payung di kursi: terkejut, topi melayang (f1600-1630: mata bulat, mulut "o", topi mencelat dengan secondary motion).
- **S11 f1633-1782 (54,4-59,4)**: insinyur senyum (f1640-1690), mata bulat/menatap kamera; rel ungu-kuning memanjang menyilaukan; tokoh jalan masuk dari kanan (f1736-1745) lalu mundur ke tengah; ekspresi puas "Rail touching rail".
- **S12 f1783-1889 (59,4-63,0)**: kereta menuju kamera, asap coklat membumbung; rel kick sideways membentuk S (f1850-1885), percikan api (f1859-1880), kereta oleng (f1880-1885).
- **S13 f1890-1954 (63,0-65,2)**: kereta jatuh f1915-1925 (berputar), ledakan f1927-1933, mushroom cloud + puing (topi melayang f1943-1954); dua tokoh menonton dari platform dengan mata bulat dan mulut menganga (f1941-1954).
- Hubungan narasi: aksi mendahului atau bersamaan dengan kata (0-7 f) atau menyusul 5-9 f. Contoh: "gaps" f14 -> sparks f19-23 (+5-9); "purple." f524 <- warna ungu f517 (-7); "kicks" f1849 -> rel menekuk f1850-1857 (+1-8); "shrinking" f1187 vs warna menyusut dari f1150 (-37 f; aksi mendahului karena kamera sudah menunjukkan celah). Ledakan f1927 di antara "rolls" dan "onto" (VFX tepat pada kata kerja puncak).
- Kontinuitas: karakter selalu bergerak (selisih terkompensasi median 0,028; p10 0,010; p90 0,067). Frame diam total hanya 2,0%; tak ada shot dengan > 30% frame diam. Gerak langkah: pria koran berjalan dengan pose kaki berganti tiap <= 3-6 f (berbeda pada tiap tile strip 3-f).

## D. Cahaya & warna

### D1. Tabel per shot
| shot | lum rata2 | p5 / p50 / p95 | %>0.8 | %>0.5 | sorot:latar (puncak-blur) | top10%:sisa | area sorot (%) & pusat (x,y) | top10% energi | tepi/tengah | hangat sorot / bayangan | sat | diam (%frame) |
|--|--|--|--|--|--|--|--|--|--|--|--|--|
| 1 | 0.36 | 0.12 / 0.33 / 0.66 | 2.1 | 27.1 | 2.32:1 | 2.20:1 | 3.2 (0.40,0.42) | 0.19 | 0.77 | +0.05 / +0.22 | 0.50 | 0 |
| 2 | 0.41 | 0.19 / 0.38 / 0.68 | 1.1 | 37.6 | 1.87:1 | 1.87:1 | 15.4 (0.48,0.32) | 0.18 | 0.92 | -0.07 / -0.27 | 0.56 | 0 |
| 3 | 0.41 | 0.18 / 0.41 / 0.70 | 2.4 | 26.2 | 1.82:1 | 2.01:1 | 5.1 (0.69,0.31) | 0.18 | 0.86 | +0.04 / +0.03 | 0.62 | 0 |
| 4 | 0.48 | 0.14 / 0.49 / 0.80 | 9.0 | 45.5 | 1.88:1 | 1.88:1 | 13.0 (0.47,0.28) | 0.17 | 0.94 | +0.06 / +0.07 | 0.39 | 1 |
| 5 | 0.42 | 0.11 / 0.42 / 0.71 | 1.9 | 35.6 | 1.86:1 | 1.93:1 | 5.8 (0.46,0.22) | 0.17 | 0.95 | -0.09 / -0.04 | 0.47 | 0 |
| 6 | 0.23 | 0.09 / 0.17 / 0.51 | 2.0 | 6.7 | 3.80:1 | 3.20:1 | 2.0 (0.52,0.37) | 0.26 | 0.88 | +0.29 / +0.15 | 0.68 | 0 |
| 7 | 0.26 | 0.12 / 0.21 / 0.61 | 3.3 | 8.6 | 3.37:1 | 3.15:1 | 1.6 (0.49,0.52) | 0.26 | 0.67 | +0.03 / +0.31 | 0.59 | 4 |
| 8 | 0.46 | 0.20 / 0.44 / 0.83 | 9.9 | 36.4 | 1.88:1 | 2.01:1 | 9.2 (0.38,0.45) | 0.18 | 0.79 | +0.06 / +0.20 | 0.39 | 0 |
| 9 | 0.50 | 0.16 / 0.52 / 0.87 | 8.1 | 52.8 | 1.74:1 | 1.90:1 | 6.2 (0.40,0.53) | 0.17 | 0.89 | +0.13 / +0.41 | 0.56 | 6 |
| 10 | 0.39 | 0.10 / 0.36 / 0.73 | 2.7 | 33.1 | 2.08:1 | 2.15:1 | 9.3 (0.36,0.32) | 0.19 | 1.07 | -0.09 / -0.03 | 0.44 | 0 |
| 11 | 0.55 | 0.18 / 0.57 / 0.88 | 9.8 | 62.6 | 1.60:1 | 1.72:1 | 12.7 (0.53,0.52) | 0.16 | 0.86 | +0.08 / +0.22 | 0.45 | 10 |
| 12 | 0.50 | 0.17 / 0.45 / 0.87 | 16.4 | 45.7 | 1.99:1 | 1.91:1 | 19.7 (0.51,0.20) | 0.17 | 0.98 | +0.08 / +0.22 | 0.41 | 0 |
| 13 | 0.65 | 0.37 / 0.67 / 0.89 | 32.0 | 67.6 | 1.48:1 | 1.45:1 | 27.0 (0.48,0.47) | 0.14 | 0.92 | +0.09 / +0.16 | 0.33 | 0 |

### D2. Ringkasan
- Persentase frame: lum rata-rata < 0,25 = 6.7%; 0,25-0,5 = 60.9%; > 0,5 = 32.4%. Rentang lum frame 0,18-0,89; 16 frame > 0,7 (f1894-1903 jembatan putih, f1928-1933 ledakan).
- Piksel > 0,8 rata-rata 6.8% (maks 82,3% di f1930); > 0,5 rata-rata 40.6% (maks 98,2%).
- Sorot:latar rata-rata 2.01:1 (blob) / 2,03:1 (top-10%:sisa); area blob 10.0%; energi top-10% 18.0%; tepi/tengah 0.91 (tak ada vinyet; sedikit di shot 6-7: 0,67-0,88).
- Arah/sifat cahaya: golden hour; matahari rendah dari samping/belakang, dinding ngarai merah-oranye bergradien, bayangan panjang lembut di kerikil (f410-470, f1100-1115), langit biru-putih; interior gerbong (f800-870) = lampu hangat kuning kecil + lantai biru tua (kontras warna panas/dingin: hangat sorot +0,29 vs bayangan +0,15 di shot 6, shot 7 +0,03 vs +0,31 = interior gelap hangat); rel panas = emisi ungu -> kuning -> putih dengan bloom (lingkaran bloom +-10-25% lebar layar, estimasi visual); senja jembatan (f1783-1889) pink-oranye sat 0,41; ledakan putih -> jingga; kabut/volumetrik: asap lokomotif (f95-115), asap kereta (f1800-1900), debu gurun (f285-320), berkas sinar atas (f1700-1720: sinar matahari putih diagonal 15% lebar).
- Bayangan: lembut-panjang oranye gelap di tanah; tokoh stik tanpa bayangan keras (2D).
- Mengapa tidak fokus: sorot:latar hanya 2:1, 93% frame berada di lum 0,25-0,89, langit biru/putih, dinding dan lantai terang menutupi sebagian besar layar dengan lum tinggi, vinyet nol, saturasi 0,48 merata.
- Ideal "satu sumber fokus + sisa redup": lum rata-rata <= 0,20, p5 <= 0,03, p50 <= 0,15, > 0,5 <= 8%, > 0,8 <= 3%, sorot:latar >= 6:1, area sorot 8-15%, energi top-10% >= 35%, tepi/tengah <= 0,45. Shot terbaik video ini (6, f790-855): lum 0,23, p5 0,09, p50 0,17, > 0,5 = 6,7% (ya), > 0,8 = 2,0% (ya), sorot:latar 3,8:1 (kurang), top-10% 26% (kurang), tepi/tengah 0,88 (gagal), area 2,0% (kecil) = 2 dari 9 kriteria tercapai.

## E. Efek & grafis
- **Subtitle**: font sans tebal, putih, outline hitam tebal (estimasi 4-5 px); tengah x (359,5 px), y tengah 903 px (70,5% tinggi), tinggi kotak median 45 px (3,5% tinggi), lebar median 233 px (p5 98, p95 572). 1-3 kata (53% frame menampilkan 1 kata, 20% 2 kata, sisanya 3-6 kata). 117 pergantian (1.80/dtk), median 15 f (0,5 dtk), p10 5,5 f, p90 29,5 f. Tanpa animasi masuk (rasio lebar f0 = 1,04 dengan simpangan besar karena penggantian kata; f1-3 = 0,98-1,00); tanpa warna penekanan; tanpa kata ditumpuk.
- **Judul/kartu**: spanduk 3D "FIRST LINE IN GETS IT ALL!" (f315-350, bagian dunia), papan "ALL ABOARD!" (f1050-1080), koran "THE CLICKETY CLACK LINE!" (f945-1010), kalender MAY 1886. Ini grafis diegetik, bukan overlay.
- **Partikel**: debu gurun (f285-320), asap lokomotif hitam (f90-115), uap putih dari kepala bos (f525-560, 2 puff), percikan las/gergaji (f19-23, f770-775), percikan rel (f1520-1530, f1859-1880), asap kereta coklat (f1800-1900), ledakan + puing (f1927-1954), kertas melayang (f1035-1050).
- **Retak/flash/getar**: flash putih ledakan 7 f (f1927-1933, lum puncak 0,89 di f1930); tak ada retakan; getar kamera nol.
- **Color grading**: panas-saturasi tinggi (sat 0,33-0,68), kontras warna: ngarai merah/oranye vs langit/air biru; interior gerbong merah-biru; rel panas: gradien ungu -> pink -> kuning; jembatan senja pink-ungu.
- **DOF/blur latar**: sedang; latar tebing kadang blur halus pada f410-470; tokoh tajam; tepi frame radial-blur pada f296-302.
- **Motion blur**: kuat pada gerak cepat: streak radial ~15-25% tinggi layar (f297-302), blur vertikal bergerak pada f1093-1105 (jatuh ke tanah), blur horizontal pada f724-768 (pan -202% lebar dalam 1,5 dtk).

## F. Resep (10-15 aturan berangka)
1. Struktur: 13 shot / 65 dtk, median 4,6 dtk; 12 transisi, 10 di antaranya dissolve 9-11 f (0,3-0,37 dtk) saat berpindah lokasi/waktu; tak ada hard cut murni.
2. Penutup foreground wipe: benda gelap melintas 4-6 f (lokomotif + asap f107-112; tiang lampu f788-791) menyembunyikan sambungan; arah benda searah gerak kamera.
3. Kamera jarang diam (12% waktu); tiap 0,9 dtk ada gerak baru (73 gerak / 65 dtk). Push-in cepat x1,13 (p90 x2,9) dalam 0,5 dtk, puncak 0,56 ln/dtk; push-in besar x2,5-4,2 dalam 1,3-1,7 dtk memakai easeOutQuad (puncak awal t=0,2, 1,9-2,4 ln/dtk).
4. Pan/tilt: 4-6% per gerak biasa, 40-330 %lebar/dtk saat swoop (0,3-0,7 dtk); ease-out (t_puncak 0,15-0,25). Jatuh/akselerasi memakai easeInQuad.
5. Orbit besar: 50 deg roll + tilt 65% + pan 44% + zoom x2,2 dalam 1,4 dtk (f417-457) dengan ease-out untuk membuka karakter ke close-up.
6. Gerak "terbang menembus dunia": 8 dtk kontinu dari tebing -> dasar ngarai -> gurun -> aula stasiun, zoom sekitar 3 ln/dtk dengan radial blur 7 f di akhir untuk berpindah lokasi tanpa cut.
7. Karakter dikeluarkan dari tengah ke sisi, kamera diisi benda (rel, tebing) sebagai subjek; tokoh kecil di tiang trestle memberi skala (tokoh sekitar 5-8% tinggi layar saat kamera menyelam f215-260).
8. Subtitle: 1-3 kata, ganti tiap 15 f (0,5 dtk), tinggi 45 px (3,5%), y=70,5% (903 px), tengah x, putih + outline hitam tebal, tanpa animasi.
9. Aksi vs narasi: percikan 5-9 f SETELAH kata ("gaps" f14, percik f19-23); perubahan warna wajah 7 f SEBELUM kata ("purple" f524, warna f517); ledakan tepat pada kata kerja puncak (f1927).
10. Perubahan warna sebagai plot: bos menjadi ungu dalam 12 f (f512-524) + 2 puff uap; rel ungu -> pink -> kuning -> putih dalam 150 f (5 dtk, f1150-1300) = "celah menyempit"; ulangi 3 kali (f1500-1540, f1690-1740) sebagai ritme visual.
11. Cahaya fokus (bila meniru): ambil shot 6-7 sebagai dasar (lum 0,23-0,26, sorot:latar 3,4-3,8:1) lalu dorong: latar <= 0,10, sorot 0,7-0,9 di benda cerita, area sorot 8-15%, tepi/tengah <= 0,45, sorot hangat +0,3 vs bayangan dingin; hindari langit penuh (lum 0,6-0,9) di > 30% layar.
12. Ledakan/klimaks: flash putih naik 0,58 -> 0,89 dalam 4 f (f1926-1930), tahan 6 f (lum > 0,7, f1928-1933), turun ke 0,57 dalam 5-6 f (f1934-1939); gt8 0,35 -> 0,82; lalu tahan 20 f gumpalan jingga sebelum reaksi tokoh (mata bulat, mulut ternganga).
13. Grading: palet panas (merah/oranye) bertemu dingin (biru langit/air); ganti palet saat berganti adegan (merah-oranye -> biru interior -> pink senja); lum rata-rata 0,23-0,26 untuk interior, 0,45-0,55 untuk eksterior, 0,65 klimaks.
14. Lip-sync + deadpan: 3 pose mulut, ganti tiap 3-6 f; alis turun dan mata setengah tertutup saat sinis; hold 0,2-0,4 dtk di tiap ekspresi sebelum berubah.
15. Jangan memberi jeda: hanya 2% frame diam; tiap shot diisi minimal 1 gerak kamera + 1 gerak karakter/benda (selisih terkompensasi median 2,8%/frame).
