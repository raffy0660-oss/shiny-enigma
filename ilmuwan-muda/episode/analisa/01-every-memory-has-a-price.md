# 01 - Every Memory Has a Price

Sumber: `Every Memory Has a Price.mp4` - 720x1280, 30 fps, 2334 frame (77.80 s), audio AAC. Semua 2334 frame dianalisis (tanpa subsampling): histogram HSV + selisih piksel tiap pasangan frame, optical-flow LK + RANSAC similarity per frame, statistik luminans per frame, deteksi subtitle per frame; ditambah pengamatan visual strip 2 frame sekali di sekitar setiap transisi dan contact sheet 1 frame/0,5 dtk. Data lengkap: `01-every-memory-has-a-price.json`.
Gaya: karakter stick-figure 2D bergaris tebal (kepala bulat, tubuh kapsul) di dalam lingkungan 3D render berperspektif; kamera 3D bebas (crane, tilt, push); satu cerita, tanpa bicara-lip-sync, narasi VO + subtitle kata-per-kata.

## A. SHOT & TRANSISI

**Temuan kunci**: TIDAK ADA hard cut. Seluruh 21 perpindahan adalah cross-dissolve (median 12 frame = 0,40 dtk) yang selalu digabung dengan gerak kamera/objek besar yang menutup mata. 301 frame (12.9%) video berada di dalam transisi.

### A1. Tabel transisi (per frame; ketepatan +-1-2 frame karena dissolve mulus)
| # | frame | detik | n frame | jenis | apa yang membuatnya mulus |
|---|---|---|---|---|---|
| T1 | 152-167 | 5.07-5.60 | 16 | fg-wipe+dissolve | karakter melintas depan lensa 152-158 (benda menutup layar) + pan kiri keras (-31 %W/s) yang terus berlanjut sesudah dissolve; arah gerak sama |
| T2 | 194-205 | 6.47-6.87 | 12 | dissolve | kedua sisi sama-sama push-in pelan; lampu gantung terang masuk dari atas, luminans naik 0.26 -> 0.44 (tidak ada lompatan gelap) |
| T3 | 256-267 | 8.53-8.93 | 12 | dissolve | drift kanan +5-6 %W/s di kedua sisi; kedua shot bersumber lampu atas hangat (luminans ~0.4-0.45 tetap) |
| T4 | 466-478 | 15.53-15.97 | 13 | dissolve+whip-tilt | akhir tilt-up lalu kamera jatuh ke bawah (+24 %W/s, tilt-down) ke kolam; ramp gelap -> putih-silau (ym 0.31 -> 0.63) menyamarkan potongan |
| T5 | 556-564 | 18.53-18.83 | 9 | dissolve (white sky) | dissolve ke langit putih overexposed; shot berikut dimulai dengan pan kanan cepat (+64 %W/s) -> mata mengikuti gerak, bukan isi |
| T6 | 680-691 | 22.67-23.07 | 12 | dissolve | pull-out/tilt-up berlanjut ke warna cyan kolam; gerak vertikal -38 %W/s menyambung |
| T7 | 704-728 | 23.47-24.30 | 25 | long dissolve w/ blur streaks | crossfade panjang 25f dengan streak blur vertikal (efek kaca/hujan) menutupi layar; kamera tilt -38 %W/s lalu berhenti saat bangku muncul |
| T8 | 824-833 | 27.47-27.80 | 10 | dissolve | kedua shot diam; objek besar (timbangan) naik dari bawah saat pull-out (pany +50) sehingga pusat perhatian bergeser dulu |
| T9 | 944-956 | 31.47-31.90 | 13 | dissolve | kedua shot diam; timbangan emas (pusat layar) -> karakter di tengah-bawah; luminans 0.30 -> 0.21 mirip |
| T10 | 1074-1084 | 35.80-36.17 | 11 | dissolve (frog hop) | kodok melompat melintasi layar (benda foreground) + kamera tilt ping-pong (+14 lalu -16 %W/s) |
| T11 | 1165-1189 | 38.83-39.67 | 25 | zoom-through polaroid + dissolve | match-cut objek: push-in x3.5 (2.3 ln/s) ke polaroid sampai penuh layar (f1175-1177 foto penuh = 3f diam), lalu dissolve foto -> adegan nyata |
| T12 | 1265-1276 | 42.17-42.57 | 12 | polaroid shrink + dissolve | kebalikannya: adegan danau mengecil ke bingkai polaroid 1266-1272 (foto = jembatan), dissolve ke RS |
| T13 | 1324-1335 | 44.13-44.53 | 12 | dissolve | dissolve ke adegan lebih gelap (ym 0.21 -> 0.15); fade ke gelap alih-alih potongan |
| T14 | 1409-1421 | 46.97-47.40 | 13 | dissolve | gelap -> benda terang (kartu ulang tahun merah-kuning) mengisi tengah layar; objek close-up mengganti karakter |
| T15 | 1494-1506 | 49.80-50.23 | 13 | dissolve | kedua shot diam, Jerry tetap di tengah frame (pose-match); hanya latar dan ekspresi berubah |
| T16 | 1634-1645 | 54.47-54.87 | 12 | dissolve | push-in lambat berlanjut sesudah dissolve; posisi kepala Jerry kira-kira tetap di tengah |
| T17 | 1676-1683 | 55.87-56.13 | 8 | dissolve | dissolve 8f diikuti push-in cepat 1.66 ln/s ke buku -> gerak cepat menutupi pergantian |
| T18 | 1736-1748 | 57.87-58.30 | 13 | dissolve | halaman buku putih terang (ym 0.5) melebur ke lampu toko; luminans selaras |
| T19 | 1922-1938 | 64.07-64.63 | 17 | dissolve/morph to dark | lampu helm terangkat memenuhi tengah layar lalu gelap -> benda yang naik menutup layar |
| T20 | 1958-1990 | 65.27-66.37 | 33 | glow white-out + dissolve | white-out hangat 33f (ym 0.23 -> 0.7 -> 0.54): glow kuning membesar (>0.5 area 7% -> 94%), lalu fade ke kamar RS terang |
| T21 | 2134-2143 | 71.13-71.47 | 10 | dissolve | dissolve 10f, wajah Jerry di tengah di kedua sisi (match posisi), warna beralih ke biru |

Statistik transisi: n=21; panjang median 12 f, rata-rata 14,3 f, min 8 f (T17), maks 33 f (T20 white-out). 12 dari 21 adalah dissolve polos 8-13 f; 9 komposit (foreground-wipe T1, dissolve+whip T4, dissolve ke langit putih T5, kodok foreground T10, zoom-through polaroid T11 dan T12, streak-blur 25 f T7, morph gelap T19, white-out T20). Jenis lain (wipe geometri, whip-pan murni, flash putih keras) tidak dipakai. Dissolve jatuh di sekitar kata awal topik baru (+-0,2 dtk, mis. T4 f466-478 tepat saat subtitle "On one" -> "side,").

### A2. Tabel semua shot (22 shot)
Durasi = dari titik-tengah transisi ke titik-tengah berikutnya (jumlah = 77,8 dtk). Kolom "frame (murni)" = frame yang tidak berada dalam dissolve.
| no | frame (murni) | rentang (titik-tengah transisi) | dur dtk | skala | sudut | subjek | lokasi |
|---|---|---|---|---|---|---|---|
| 1 | 0-151 | 0-158 | 5.30 | MS -> ECU -> CU | eye -> top-down ~70 -> low | Jerry (rambut oranye, jaket kuning), tiket bersinar, orang asing berkerudung menyeringai | toko gadai memori, malam teal gelap |
| 2 | 168-193 | 159-198 | 1.33 | WS | low (kamera dekat tanah) | papan/TV toko berpendar, lorong kota basah | jalan malam |
| 3 | 206-255 | 199-260 | 2.07 | MS | eye | karakter pink di kursi ekstraksi (helm), pekerja putih | toko 'MEMORIES pulled while you wait' |
| 4 | 268-465 | 261-471 | 7.03 | WS -> MS | low, lalu tilt-up (Dutch -4 deg) | warga, anak bersepeda, etalase kaca oranye | jalan malam berhujan |
| 5 | 479-555 | 472-559 | 2.93 | WS -> MS | low (setinggi tanah) | orang kaya di kursi berjemur | kolam renang Bahamas siang |
| 6 | 565-679 | 560-684 | 4.17 | MS | low | pria kemeja bunga di bawah lampu dome emas; counter '300' muncul 607-618 | teras/laut |
| 7 | 692-703 | 685-715 | 1.03 | WS | high | pelampung flamingo | kolam |
| 8 | 729-823 | 716-827 | 3.73 | MS | eye | dua lansia di bangku memegang foto | jalan/pagar, biru malam |
| 9 | 834-943 | 828-949 | 4.07 | MS/CU | low | timbangan 'HAPPINESS' emas, bayangan orang asing menyeringai | di dalam toko |
| 10 | 957-1073 | 950-1078 | 4.30 | MS | low | Jerry dan adik bertopi katak, hidran | jalan malam bunting lampu |
| 11 | 1085-1164 | 1079-1176 | 3.27 | MS -> CU | eye | adik di ranjang RS, Jerry (kiri) tersenyum lalu polaroid | kamar rumah sakit biru |
| 12 | 1190-1264 | 1177-1269 | 3.10 | MS | eye | Jerry, adik, kodok memancing | dermaga danau senja |
| 13 | 1277-1323 | 1270-1328 | 1.97 | CU | eye | Jerry sedih, mesin infus | RS biru gelap |
| 14 | 1336-1408 | 1329-1414 | 2.87 | MS | eye | Jerry di meja dengan lampu kecil, siluet orang asing di kiri | ruangan gelap |
| 15 | 1422-1493 | 1415-1499 | 2.83 | ECU -> MS | high -> eye | kartu ulang tahun di pedestal; Jerry di depan pintu 'OPERATING' | klinik teal |
| 16 | 1507-1633 | 1500-1638 | 4.63 | MS/MCU | low | Jerry di halte 'BUY SUMMERS' | halte malam |
| 17 | 1646-1675 | 1639-1678 | 1.33 | MS | high | adik sakit, Jerry di sisi | RS dim |
| 18 | 1684-1735 | 1679-1741 | 2.10 | ECU | top-down/over-shoulder | buku 'MEMORY SAVINGS' | dalam toko |
| 19 | 1749-1921 | 1742-1929 | 6.27 | MCU/CU | eye | Jerry dan pembeli (stranger) | toko memori |
| 20 | 1939-1957 | 1930-1973 | 1.47 | ECU | - | jendela bercahaya di gelap | - |
| 21 | 1990-2133 | 1974-2137 | 5.47 | MS | eye | adik sembuh duduk di ranjang, kodok di topi | kamar RS hangat, DOF kuat (latar kabur) |
| 22 | 2144-2333 | 2138-2333 | 6.53 | CU -> MCU | eye | Jerry (kulit biru) bingung, adik di tepi | ruang biru |

### A3. Statistik
- Durasi shot: rata-rata 3.54 dtk, median 3.19, min 1.03 (S7 pelampung), maks 7.03 (S4 jalan + tilt-up). Shot <1 dtk: 0%; <2 dtk: 5 dari 22 (23%); >=5 dtk: 5. Ritme: 17.0 shot/menit.
- Ritme per sepertiga video (rata-rata durasi): 3.45 / 3.20 / 3.97 dtk -> TIDAK memendek menuju klimaks. Klimaks (S19-S21, 1749-2133) justru memakai shot panjang (6,27 / 1,47 / 5,47 dtk) dan ending 6,53 dtk; ritme dibangun oleh gerak kamera di dalam shot (push-in x1,75, x4,0), bukan potongan cepat.
- Pola: shot pendek (1,0-2,1 dtk) dipakai sebagai "kejutan/transisi objek" (S2, S7, S17, S18, S20); shot panjang (4-7 dtk) membawa narasi.
- Ritme potongan 1 per 3,5 dtk; tiap potongan = 1 klausa narasi.

## B. KAMERA

Pelacakan: LK 400 fitur @270x480 + RANSAC `estimateAffinePartial2D` tiap pasangan frame (2333 transformasi). Kamera 3D berperspektif sehingga "zoom" hasil fit similarity = parallax+dolly (angka kasar di frame yang blur). Pelacakan valid pada 91,8% frame (sisanya di transisi/whip). Kurva per frame: `camera_curves` di JSON (pan_x/pan_y %lebar/dtk, zoom ln/dtk, roll deg/dtk). Konvensi: pan_x+ = kamera ke kanan, pan_y+ = tilt turun, zoom+ = push-in.

### B1. Segmen gerak (30 segmen; "ease" = bentuk kurva kecepatan terbaik cocok dari {linear, ease-in, ease-out, ease-in-out(sin), punch(ease-out kubik)})
| f awal-akhir | dtk | dominan | zoom total | pan x %W | tilt y %W | roll deg | puncak zoom ln/s | puncak pan %W/s | easing (puncak di fraksi durasi; v awal/akhir) | keandalan | label |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 16-34 | 0.63 | zoom | x5.43 | -3.3 | +18.4 | -10.1 | 5.66 | 51 | ease-in (cubic) (0.92; 0.04/0.94) | rendah (blur/whip, angka kasar) | tilt-down whip ke tiket (roll Dutch) |
| 44-56 | 0.43 | zoom | x0.18 | -11.6 | -10.2 | -11.5 | 5.53 | 74 | ease-in-out (0.42; 0.28/0.59) | rendah (blur/whip, angka kasar) | tilt-up/pull whip ke orang asing |
| 100-150 | 1.70 | zoom | x1.31 | +12.2 | +8.0 | +6.2 | 0.82 | 61 | ease-in (cubic) (0.97; 0.12/0.48) | ok | push-in lambat + busur tilt |
| 168-196 | 0.97 | panx | x0.81 | -14.2 | -1.8 | -1.2 | 0.41 | 32 | punch(ease-out cubic) (0.12; 0.97/0.05) | ok | pan kiri decel (lorong kota) |
| 206-242 | 1.23 | zoom | x1.65 | -3.2 | +2.2 | -1.1 | 0.70 | 10 | ease-out (0.42; 0.75/0.17) | ok | push-in ease-out (toko memori) |
| 268-288 | 0.70 | panx | x1.05 | +4.8 | -0.2 | -1.0 | 0.12 | 13 | ease-in (0.93; 0.42/0.73) | ok | drift kanan lambat |
| 288-322 | 1.17 | panx | x1.31 | +30.3 | +1.5 | -6.2 | 0.31 | 38 | ease-in-out (0.44; 0.64/0.23) | ok | pan kanan surge + roll |
| 334-376 | 1.43 | zoom | x1.81 | +27.5 | -3.4 | +2.5 | 0.57 | 29 | ease-in-out (0.62; 0.48/0.41) | ok | pan kanan + push-in |
| 388-452 | 2.17 | pany | x0.48 | +22.7 | -57.9 | -4.4 | 0.88 | 53 | ease-out (0.15; 0.71/0.10) | ok | tilt-up ke dinding (+roll) |
| 478-496 | 0.63 | pany | x1.15 | -6.8 | +12.1 | -1.5 | 0.36 | 35 | ease-out (0.08; 0.86/0.13) | rendah (blur/whip, angka kasar) | tilt-down/pan kolam |
| 514-530 | 0.57 | panx | x1.11 | -10.2 | +5.1 | -1.3 | 0.80 | 53 | punch(ease-out cubic) (0.09; 0.95/0.02) | ok | pan+dolly ke lounger |
| 570-606 | 1.23 | pany | x1.20 | +20.2 | +44.7 | +3.6 | 0.44 | 71 | ease-in (0.85; 0.37/1.00) | ok | crane/tilt Bahamas |
| 650-680 | 1.03 | panx | x0.85 | -19.7 | -3.1 | -5.8 | 0.98 | 57 | punch(ease-out cubic) (0.05; 0.93/0.13) | ok | pull-out + pan |
| 692-703 | 0.40 | pany | x1.13 | -10.2 | -14.7 | -3.5 | 0.38 | 40 | linear (0.54; 0.93/0.85) | ok | pan+tilt pelampung |
| 742-770 | 0.97 | panx | x1.30 | +22.3 | -9.2 | +3.7 | 0.74 | 52 | ease-in-out (0.36; 0.15/0.02) | ok | pan kanan bangku |
| 834-852 | 0.63 | zoom | x0.67 | -2.3 | +15.6 | -3.1 | 0.98 | 54 | ease-out (0.24; 0.93/0.08) | ok | pull-out timbangan |
| 886-914 | 0.97 | pany | x1.05 | +2.8 | -2.9 | +1.3 | 0.07 | 4 | ease-in-out (0.47; 0.59/0.59) | ok | drift timbangan |
| 960-1010 | 1.70 | pany | x1.06 | -1.7 | +9.2 | +1.7 | 0.11 | 12 | ease-in (cubic) (0.81; 0.07/0.88) | ok | orbit/dolly jalan malam |
| 1010-1060 | 1.70 | panx | x1.25 | +24.1 | +15.7 | +6.6 | 0.34 | 42 | ease-in-out (0.72; 0.19/0.43) | ok | pan kanan mengikuti karakter |
| 1086-1112 | 0.90 | pany | x1.09 | +10.3 | -22.3 | +6.6 | 0.29 | 36 | ease-in (0.72; 0.53/0.77) | ok | tilt-up rumah sakit |
| 1150-1166 | 0.57 | zoom | x3.51 | +3.7 | +17.6 | -2.0 | 2.67 | 40 | linear (0.32; 0.48/0.88) | rendah (blur/whip, angka kasar) | push-in cepat ke polaroid |
| 1277-1296 | 0.67 | zoom | x0.25 | -25.0 | -59.4 | -4.0 | 3.55 | 165 | ease-out (0.42; 0.89/0.01) | rendah (blur/whip, angka kasar) | pull-out/tilt mesin |
| 1426-1460 | 1.17 | zoom | x0.11 | +29.7 | -89.4 | -1.1 | 3.87 | 147 | ease-in-out (0.33; 0.23/0.05) | rendah (blur/whip, angka kasar) | pull-back + tilt-up kartu->pedestal |
| 1578-1634 | 1.90 | zoom | x1.43 | +4.1 | -11.5 | -0.3 | 0.32 | 13 | ease-in (0.78; 0.31/0.60) | ok | push-in lambat busstop |
| 1684-1724 | 1.37 | zoom | x4.01 | +32.0 | +51.3 | +6.6 | 1.79 | 75 | ease-out (0.18; 0.82/0.02) | ok | push-in cepat ke buku (zoom-through) |
| 1762-1800 | 1.30 | zoom | x1.75 | +20.7 | -13.0 | -6.4 | 0.70 | 27 | ease-in-out (0.50; 0.32/0.19) | ok | push-in + pan ke wajah |
| 1840-1872 | 1.10 | zoom | x0.70 | -15.5 | +4.7 | +3.0 | 0.59 | 26 | ease-in-out (0.50; 0.27/0.23) | ok | pull-out pan kiri |
| 2003-2024 | 0.73 | zoom | x0.85 | -3.0 | +4.3 | +0.4 | 0.33 | 10 | ease-in-out (0.52; 0.39/0.30) | ok | pull-back kecil |
| 2206-2250 | 1.50 | panx | x0.64 | -40.5 | -11.4 | -4.6 | 0.41 | 44 | ease-in-out (0.39; 0.51/0.20) | ok | pan kiri + pull-out (reveal kakak) |
| 2252-2294 | 1.43 | pany | x0.83 | +2.7 | -15.8 | +0.6 | 0.22 | 17 | ease-in-out (0.43; 0.45/0.25) | ok | tilt-up/crane pelan |

### B2. Statistik kamera (frame di luar transisi, ambang gerak: |zoom|>0,06 ln/dtk atau |pan|>3 %W/dtk atau |roll|>3 deg/dtk)
- Diam 40.6% | push-in 36.7% | pull-out 15.7% | pan/tilt murni 6.7% | roll murni 0,4%. Kamera jarang benar-benar diam lama: hanya 2 run diam >=2 dtk (f2024-2120 = 3,2 dtk; f1507-1577 = 2,4 dtk).
- Gerakan terbesar: push-in/zoom-through x4,0 (f1684-1724, 1,37 dtk, ease-out, puncak 1,79 ln/dtk = 500%/dtk di awal), push cepat polaroid x3,5 (f1150-1166, 0,57 dtk), push toko x1,65 (f206-242, 1,23 dtk). Push-in tipikal: x1,3-1,8 dalam 1,2-1,9 dtk (median zoom segmen 0,7 ln/dtk di puncak). Pull-out tipikal x0,67-0,85.
- Kecepatan puncak (persentil 95 frame bergerak): zoom 0,82 ln/dtk, pan 48 %W/dtk, roll 8,5 deg/dtk; maks pan 181 %W/dtk (whip, tilt-up f1432), whip-tilt pembuka 51 %W/dtk.
- Easing: dari 24 segmen yang terlacak baik: 10 ease-in-out, 7 ease-out/punch (kecepatan awal tinggi lalu melambat panjang), 6 ease-in, 1 linear. Gerak "masuk cepat, berhenti lambat" (ease-out kubik) mendominasi untuk push-in/tilt besar: f168-196 (puncak 97% di awal, kecepatan akhir 5%), f388-452, f834-852, f1684-1724 (puncak di 18% durasi, akhir 2%).
- Shake/handheld: TIDAK ADA. Jitter frekuensi tinggi pada frame diam rms 0,02 %W (~0,14 px @720) dan 0,02 deg -> nol; kamera "virtual" mulus. Tidak ada getar impak.
- Roll/Dutch: dipakai hanya di tilt-up besar: -4,0 deg total di f388-452 (-4,4 deg), -9,9 deg f630-680 (pull-out Bahamas), +12,8 deg f979-1073 (street), +6,6 deg f1086-1112; roll puncak 8-11 deg/dtk, rata-rata total <=10 deg per gerakan. Frame diam: roll 0.
- Parallax: lorong/jalan memiliki parallax jelas (latar bergeser berbeda dari karakter; zoom efektif besar saat tilt karena perspektif). Karakter 2D tampak menempel di dunia 3D (ukuran/perspektif mengikuti kamera, bayangan jatuh ke lantai).

### B3. Fungsi easing yang bisa ditiru (dari kurva terukur)
- Push-in cepat (zoom-through buku f1684-1724): z(t)=exp(1.39*(1-(1-t)^2)), t=0..1 selama 41 f; kecepatan awal ~2,0 ln/dtk (terukur 1,8), akhir 0.
- Tilt-up ease-out (f388-452): p(t)=58 %W*(1-(1-t)^2) selama 64 f (awal 53 %W/dtk terukur, akhir ~10%). Pan surge bell (f288-322): p(t)=30 %W*(t*t*(3-2t)) selama 35 f (puncak 38 %W/dtk di 44% durasi).
- Push-in lambat (busstop f1578-1634, 56 f): z(t)=exp(0.35*t^1.5) (ease-in lembut, x1,43).
- Whip-tilt (f20-34, f47-57): 8-12 f, kecepatan puncak 40-75 %W/dtk disertai roll -8 sampai -18 deg/dtk (blur + Dutch).

## C. AKSI / ANIMASI KARAKTER

Animasi digerakkan pada SETIAP frame (30 fps penuh, bukan on-twos): hanya 1,2% frame duplikat di jendela aktif. Tidak ada lip-sync: karakter tidak "bicara"; narasi hanya VO. Mulut hanya pose diskrit (O kaget, seringai, senyum). Ekspresi berganti lewat pose (mata bulat/ alis/ mulut) dalam 2-4 frame; kepala bulat kaku, rambut/ aksesori ikut bergerak sedikit (secondary motion pada kain/rambut/ayunan lencana, sedikit overshoot pada lampu & ayunan), anticipation jarang (tidak teramati pada gestur; kamera yang anticipates). Gerak = relatif sedikit dan bermakna: seringkali tahan pose 0,5-1,5 dtk lalu satu perubahan ekspresi.
Persentase shot dengan karakter benar-benar diam: area piksel bergerak (setelah kompensasi kamera) <1% pada 25% frame (<0,5%: 16,7%; <2%: 37,8%) -> karakter bergerak kontinu (atau kamera/cahaya bergerak) pada ~75% frame; shot paling diam: S14 (68% frame diam), S21 (48%, 36 f berturutan), S1 (34%), S9 (31%). Shot paling aktif: S5/S6/S7/S15 (pool/Bahamas: kontras tinggi + gerak kamera). Catatan: metrik ini juga menangkap pulsa cahaya (glow), jadi batas atas gerak karakter.

### C1. Aksi per shot (frame; ketepatan +-3 f)
- **S1** (f0-151, 0.00-5.07 s): 0-24 Jerry tahan pose, kedip + alis naik; 24-34 whip-tilt turun ke tiket (Jerry keluar frame ke atas); 34-47 tiket tahan 13f dengan pulsa cahaya; 47-57 whip-tilt naik ke orang asing; 57-148 orang asing diam menyeringai, mata menyala, sway sangat kecil; 152-158 Jerry masuk dari kanan melintasi depan lensa (foreground-wipe)
- **S2** (f168-193, 5.60-6.47 s): pan kiri + pull-out decel 168-196; tidak ada karakter
- **S3** (f206-255, 6.87-8.53 s): push-in x1.65 ease-out 206-242 sambil pekerja menunduk/menyentuh helm; setelah 242 tahan
- **S4** (f268-465, 8.93-15.53 s): 268-290 drift kanan; 288-322 pan kanan surge x30%W; 334-376 pan+push; anak jatuh dari sepeda ~375-395; 388-452 tilt-up ke dinding raksasa (-58%W, ease-out)
- **S5** (f479-555, 15.97-18.53 s): 478-496 tilt-down/pan; 514-530 pan+dolly decel; dua tokoh mengangkat gelas/bersandar, kepala miring
- **S6** (f565-679, 18.83-22.67 s): push + crane 570-606 (rasio naik), lengan terangkat mengikuti kata; counter pop-in dengan angka berputar; pull-out 650-680
- **S7** (f692-703, 23.07-23.47 s): 12f saja; pan+tilt 692-703
- **S8** (f729-823, 24.30-27.47 s): bangku tahan; pan kanan 742-770; senyum tetap; foto dibawa; relatif diam (25% frame diam)
- **S9** (f834-943, 27.80-31.47 s): pull-out cepat 834-852; jarum naik 860-945, glow kuning naik; orang asing makin lebar menyeringai (885-930)
- **S10** (f957-1073, 31.90-35.80 s): kedua anak melompat/berjalan siklus bob ~9f 1001-1030; kodok melompat ke depan kamera 1045-1060 (arc 15f); kamera pan kanan 1010-1060
- **S11** (f1085-1164, 36.17-38.83 s): Jerry senyum -> sedih (1115-1135) -> senyum; mengangkat polaroid 1155-1165; push-in x3.5 cepat 1150-1166
- **S12** (f1190-1264, 39.67-42.17 s): jaring diangkat, kodok melompat 1215-1245 (arc + percikan); kamera hampir diam (96%)
- **S13** (f1277-1323, 42.57-44.13 s): pull-out/tilt cepat 1277-1296; ekspresi: mata bulat -> alis turun -> menunduk (1316-1330)
- **S14** (f1336-1408, 44.53-46.97 s): hampir statis (68% frame subjek diam); mata melirik, alis turun; 1396-1410 pandangan jatuh
- **S15** (f1422-1493, 47.40-49.80 s): pull-back + tilt-up 1426-1460; Jerry masuk frame, kedip 1470-1480; lampu 'OPERATING' merah menyala
- **S16** (f1507-1633, 50.23-54.47 s): kepala makin turun, mata setengah tertutup; push-in x1.43 lambat 1578-1634; glow oranye (lampu bus) naik 1590-1636
- **S17** (f1646-1675, 54.87-55.87 s): 30f; hampir diam (3%)
- **S18** (f1684-1735, 56.13-57.87 s): buku dibuka, zoom-through x4.0 ease-out 1684-1724 ke halaman, bintang 2016 tersorot
- **S19** (f1749-1921, 58.30-64.07 s): push-in x1.75 ke wajah 1762-1800; ekspresi kaget (mulut O) 1800-1830; pull-out pan kiri 1840-1872; lampu helm terangkat 1920
- **S20** (f1939-1957, 64.63-65.27 s): glow naik terus 1939-1957 -> white-out
- **S21** (f1990-2133, 66.33-71.13 s): tangan terangkat, mulut ekspresif (senyum, kaget 'frog' 2100); 36f diam berturutan 2024-2060
- **S22** (f2144-2333, 71.47-77.80 s): 2146-2200 ekspresi: bingung -> mata menyempit -> bibir bergetar; pan kiri + pull-out 2206-2250; tilt-up pelan 2252-2294; 2296-2333 tahan (1.2s)

### C2. Sinkronisasi dengan narasi/subtitle (sampel terukur dari subtitle per frame)
| aksi/visual | frame | kata subtitle (mulai) | selisih |
|---|---|---|---|
| dissolve ke kolam saat "On one side," | 466-478 | "side," muncul ~f473-478 | transisi mulai ~7 f sebelum kata, selesai ~0-5 f sesudah |
| counter "300" pop-in dan angka berputar | 607-618 | "Bahamas" mulai ~f593 | menyusul kata ~14 f |
| polaroid muncul di layar | 1159-1165 | "bedtime" (1155) -> "story." (1161) | bersamaan dengan "story." (0-2 f) |
| lampu helm terangkat | 1920-1926 | "and it" (1905-1920) -> "pays" (1926) | aksi dimulai ~0-6 f sebelum "pays" |
| ekspresi kaget lawan bicara (mulut O) | 1785-1800 | "Kid," (1800) | pose terbentuk 0-15 f sebelum kata |
| kodok melompat ke kamera | 1045-1060 | "brother" (1040) -> "gets" (1050) | bersamaan (+-5 f) |
| kejutan mulut O adik | 2100 | "frog" (2100) | bersamaan |
Ringkasan: aksi karakter dan gerak kamera bersamaan kata atau mendahuluinya 0-15 f (0-0,5 dtk); prop/grafis muncul bersamaan kata (0-2 f) atau menyusul 14 f (counter); dissolve dimulai 3-8 f sebelum kata topik baru. Tidak ada aksi yang menyusul kata lebih dari ~0,5 dtk. Tidak ada jeda panjang: subtitle on 100% waktu (tanpa celah), 231 kata/frasa dalam 77,8 dtk = 2,97 kemunculan/dtk.
Gerak berjalan/lari: anak-anak (S10) berayun-bob siklus ~9-10 f per langkah (estimasi visual, 1001-1030), melompat; kodok melompat busur ~15 f (f1045-1060). Reaksi sekitar: lonjakan bokeh bunting/hujan (S4), tidak ada debu/percikan khusus; kerumunan: bangku lansia (S8) dan rumah sakit - gerak massa tidak ada (karakter berpasangan, bukan kerumunan).

## D. CAHAYA & WARNA

### D1. Tabel per shot (luminans 0-1 Rec.709; sorot = 10% piksel terterang setelah blur; "bawah 50%" = separuh piksel tergelap; luar-sorot = piksel di luar sorot didilatasi 4 px)
| S | dur | lum rata | p5 | p50 | p95 | >0.8 % | >0.5 % | rasio top10%:bawah50% | luar-sorot lum | luar/dalam | vinyet tengah/tepi | pusat sorot (x,y) | R/B sorot | R/B bayangan | frame <0.25 / 0.25-0.5 / >0.5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 5.3 | 0.21 | 0.07 | 0.17 | 0.53 | 1.0 | 11 | 5.0 | 0.17 | 0.31 | 3.0 | 0.63,0.54 | 1.37 | 0.56 | 75/20/5 % |
| 2 | 1.3 | 0.26 | 0.10 | 0.21 | 0.59 | 1.3 | 8 | 3.9 | 0.20 | 0.34 | 1.5 | 0.37,0.42 | 1.17 | 0.32 | 0/100/0 % |
| 3 | 2.1 | 0.44 | 0.18 | 0.42 | 0.82 | 7.0 | 34 | 2.6 | 0.38 | 0.47 | 1.7 | 0.61,0.37 | 1.15 | 0.59 | 0/86/14 % |
| 4 | 7.0 | 0.31 | 0.10 | 0.25 | 0.83 | 6.4 | 14 | 4.3 | 0.24 | 0.31 | 1.6 | 0.31,0.44 | 1.34 | 0.36 | 0/100/0 % |
| 5 | 2.9 | 0.63 | 0.32 | 0.65 | 0.87 | 12.7 | 83 | 1.6 | 0.60 | 0.71 | 1.0 | 0.50,0.56 | 1.41 | 0.84 | 0/0/100 % |
| 6 | 4.2 | 0.69 | 0.26 | 0.73 | 0.94 | 38.3 | 81 | 1.7 | 0.64 | 0.69 | 1.1 | 0.56,0.31 | 1.06 | 0.92 | 0/0/100 % |
| 7 | 1.0 | 0.62 | 0.41 | 0.62 | 0.84 | 8.1 | 86 | 1.5 | 0.59 | 0.73 | 0.9 | 0.50,0.15 | 0.82 | 0.40 | 0/0/100 % |
| 8 | 3.7 | 0.34 | 0.12 | 0.34 | 0.68 | 0.2 | 12 | 2.4 | 0.31 | 0.48 | 1.3 | 0.43,0.42 | 1.81 | 0.74 | 0/100/0 % |
| 9 | 4.1 | 0.30 | 0.03 | 0.26 | 0.73 | 4.0 | 23 | 5.6 | 0.24 | 0.33 | 2.6 | 0.52,0.61 | 1.56 | 0.67 | 41/59/0 % |
| 10 | 4.3 | 0.21 | 0.07 | 0.15 | 0.55 | 0.7 | 6 | 4.4 | 0.16 | 0.28 | 1.9 | 0.43,0.40 | 1.02 | 0.18 | 100/0/0 % |
| 11 | 3.3 | 0.28 | 0.05 | 0.22 | 0.72 | 1.9 | 19 | 5.4 | 0.22 | 0.31 | 3.4 | 0.56,0.43 | 1.23 | 0.37 | 19/81/0 % |
| 12 | 3.1 | 0.47 | 0.22 | 0.44 | 0.83 | 7.4 | 38 | 2.4 | 0.41 | 0.50 | 1.2 | 0.42,0.23 | 1.30 | 0.42 | 0/100/0 % |
| 13 | 2.0 | 0.21 | 0.04 | 0.12 | 0.70 | 1.1 | 11 | 7.8 | 0.15 | 0.22 | 3.0 | 0.36,0.41 | 0.77 | 0.13 | 91/9/0 % |
| 14 | 2.9 | 0.15 | 0.03 | 0.10 | 0.54 | 1.8 | 5 | 8.9 | 0.10 | 0.18 | 3.3 | 0.67,0.51 | 0.86 | 0.37 | 100/0/0 % |
| 15 | 2.8 | 0.48 | 0.14 | 0.50 | 0.80 | 5.9 | 50 | 2.4 | 0.43 | 0.54 | 1.2 | 0.52,0.30 | 0.92 | 0.86 | 0/56/43 % |
| 16 | 4.6 | 0.28 | 0.09 | 0.24 | 0.71 | 0.2 | 12 | 3.8 | 0.23 | 0.34 | 2.1 | 0.50,0.48 | 1.36 | 0.38 | 10/90/0 % |
| 17 | 1.3 | 0.26 | 0.04 | 0.18 | 0.69 | 0.8 | 17 | 6.5 | 0.18 | 0.27 | 3.6 | 0.39,0.47 | 1.12 | 0.34 | 0/100/0 % |
| 18 | 2.1 | 0.45 | 0.04 | 0.50 | 0.81 | 11.4 | 55 | 4.5 | 0.37 | 0.46 | 2.4 | 0.30,0.39 | 1.12 | 0.60 | 4/40/56 % |
| 19 | 6.3 | 0.27 | 0.03 | 0.13 | 0.90 | 9.9 | 20 | 10.9 | 0.17 | 0.20 | 2.9 | 0.29,0.47 | 1.05 | 0.55 | 47/53/0 % |
| 20 | 1.5 | 0.23 | 0.08 | 0.16 | 0.74 | 4.5 | 11 | 6.5 | 0.16 | 0.23 | 4.0 | 0.57,0.51 | 1.30 | 0.45 | 74/26/0 % |
| 21 | 5.5 | 0.54 | 0.14 | 0.63 | 0.87 | 14.2 | 59 | 2.5 | 0.47 | 0.55 | 1.6 | 0.52,0.45 | 1.67 | 1.15 | 0/0/100 % |
| 22 | 6.5 | 0.33 | 0.07 | 0.22 | 0.81 | 6.2 | 25 | 4.6 | 0.25 | 0.31 | 2.2 | 0.33,0.47 | 1.19 | 0.25 | 0/100/0 % |

Catatan: "rasio" = rata-rata luminans 10% piksel terterang / 50% terendah (+0,01). "pusat sorot" = centroid 10% piksel terterang (x,y fraksi layar). R/B sorot vs bayangan = suhu warna relatif (R/B>1 hangat, <0,6 sangat dingin).

### D2. Ringkasan seluruh frame
- Frame lum <0,25: 25.2% | 0,25-0,5: 52.9% | >0,5: 21.9% (rata-rata lum 0.36). Piksel >0,8: rata-rata 7.2% layar (maks frame 56%, white-out); piksel >0,5: rata-rata 29.5% (maks 99%).
- Rasio sorot:latar rata-rata 4.51 (median 4.13); pada frame gelap (<0,25) 6.9; pada frame terang (>0,5) 2.0. Frame dengan rasio >=4: 53%; >=6: 21%; <2 (menyebar): 14%.
- Luminans di luar sorot / di dalam sorot: 0.39. Vinyet tengah/tepi rata-rata 2.08x. Konsentrasi (porsi total cahaya di 10% piksel terterang) 0.23 (seragam = 0,10).
- Pusat sorot jatuh di sepertiga tengah layar (|x-0,5|<0,17 dan |y-0,5|<0,17) pada 62% frame; rata-rata (0,46; 0,45) -> sorot hampir selalu di subjek/benda utama di tengah, bukan di tepi.
- Ritme gelap-terang per 10 dtk (lum rata): 0,27 / 0,46 / 0,45 / 0,29 / 0,33 / 0,31 / 0,40 / 0,37 -> dunia "kaya" (Bahamas) = terang high-key (lum 0,63-0,69, rasio 1,6-1,7), dunia "miskin"/emosional = gelap bersorot (lum 0,15-0,3, rasio 4-11).

### D3. Bandingkan dengan ideal "satu sumber fokus dominan + sisa redup"
Target kuantitatif yang kami rumuskan: rasio top10:bawah50 >= 6; luminans luar-sorot / dalam-sorot <= 0,3; vinyet tengah/tepi >= 2,5; p5 <= 0,05 dan p50 <= 0,2; area >0,8 hanya 2-10% layar; lum rata 0,12-0,3; kontras hangat (sorot R/B>=1) vs dingin (bayangan R/B<=0,5).
Video ini memenuhi target di 20,7% frame (rasio>=6) - shot S14 (8,9), S19 (10,9), S13 (7,8), S17 (6,5), S20 (6,5); setengah lainnya (S1, S9-S11, S16, S18, S22: rasio 3,8-5,6) memenuhi sebagian. Shot siang/high-key (S5-S7, S12, S15, S21) sengaja menyebar (rasio 1,5-2,5).
Yang membuat sorot terasa FOKUS (bukan menyebar), dari angka shot gelap:
1. Satu blob terang kecil: gt0,8 = 1-10% layar, gt0,5 = 5-23%, di sepertiga tengah; p95 0,53-0,90 vs p50 0,10-0,25 -> p95:p50 = 3-7x.
2. Sisa dibiarkan gelap: p5 0,025-0,08, luminans luar-sorot 0,10-0,25 (0,10 di S14), vinyet 3,0-4,0x (S1 3,0; S11 3,4; S14 3,3; S17 3,6; S20 4,0).
3. Tepi cahaya jatuh cepat: radius setengah-intensitas (r50) hanya 9-24% lebar layar (lampu meja S14: 15%; kotak glow S20: 18%; timbangan S9: 24%), bukan gradasi lebar.
4. Kontras warna: sorot hangat/putih (R/B 0,8-1,6; wajah putih diterangi) di atas bayangan biru-ungu (R/B 0,13-0,67) -> sorot terpisah dari latar bukan hanya oleh kecerahan tapi juga hue.
5. Sorot menempel pada subjek naratif (wajah, tiket, timbangan, buku, lampu); sumber cahaya motivasi diperlihatkan di frame (lampu meja, lampu gantung, jendela etalase, lampu bus).
6. Rim/kontra: lampu gantung kiri-atas S1; lampu bus oranye S16 (glow oranye naik 1590-1636); wajah putih menyala biru dingin pada S19/S22 (cahaya depan lembut + rim).
Arah cahaya: S1/S14/S19 atas-samping (kunci dari atas-kiri), S3 atas (top light + bloom), S4 etalase samping-kanan (area hangat besar), S12 backlight (kontra-jour matahari terbenam), S5-S7 matahari depan-atas high key, S21 samping kiri hangat. Bayangan: keras & panjang di adegan siang (bayangan kursi/pria memanjang ke kanan-bawah), lembut hampir tanpa bayangan jatuh di malam. Pantulan: lantai basah S2/S4/S10 (refleksi lampu/benda terlihat di sepertiga bawah layar). Bloom: lampu S3 (r50 15%W), S6 dome (area >0,8 = 25%), S20 (r50 18%W -> 30%W saat mengembang). Volumetrik/kabut: berkas lampu dinding S4 (f396-450), kerucut lampu S16 (dinding), debu/bintang kecil di S19. Grading: palet malam teal-biru-ungu dengan aksen oranye; siang cyan-biru jenuh; saturasi HSV rata-rata per shot 0,37-0,70 (rata-rata ~0,52, malam justru jenuh); tanpa grain.

Catatan per shot:
- **S1**: lampu gantung kiri-atas (rim hijau-teal), tiket = satu-satunya sumber hangat (spot ~2% layar), sisa ruang hampir hitam; vinyet kuat (3.0x)
- **S2**: jendela toko oranye dan lampu jalan = titik hangat kecil di latar biru-ungu; lantai basah memantul
- **S3**: lampu gantung putih-hangat atas (bloom r50% ~15% lebar), volumetrik halus, lantai catur biru kontras hangat-dingin
- **S4**: etalase oranye lebar = sumber hangat dominan, tepi biru gelap; garis hujan; berkas lampu dinding
- **S5**: matahari siang, high-key menyebar (rasio 1.6), bayangan keras pendek, air bergelombang berkilau
- **S6**: langit biru bersih high-key; lampu dome = highlight emas dengan bloom lingkaran (area >0.8: 25%)
- **S7**: air cyan siang, caustic; tanpa sorot
- **S8**: oranye-biru dua tone, lampu bangku samping; ratio 2.4
- **S9**: timbangan = spot emas tengah (r50% 24% lebar) dalam ruangan hampir hitam (rasio 5.6, p5 0.03)
- **S10**: bunting + jendela hangat = bokeh titik; biru-ungu dominan; rasio 4.4
- **S11**: lampu meja kecil hangat + ambient biru; rasio 5.4; vinyet 3.4x
- **S12**: golden hour kontra-jour: matahari terbenam belakang, air biru-oranye; high key hangat; rasio 2.4
- **S13**: biru dingin gelap + lampu kecil; rasio 7.8; p5 0.035
- **S14**: spot dari lampu meja/layar di wajah, rasio 8.9, rata-rata luminans 0.15; vinyet 3.3x -> paling 'fokus' di video
- **S15**: terang teal (rasio 2.4), lampu merah kecil di atas pintu sebagai aksen
- **S16**: spot lampu atas-kiri berkerucut di dinding; biru-teal vs oranye; rasio 3.8
- **S17**: lampu meja kuning kecil; rasio 6.5
- **S18**: halaman putih terang sebagai sorot (gt0.8 11%), sisa biru gelap; rasio 4.5
- **S19**: lampu atas kiri + wajah putih bersinar vs latar hampir hitam; rasio 10.9; p5 0.03 -> terfokus
- **S20**: satu sumber kotak kuning (area >0.5: 7% lalu 94%)
- **S21**: key hangat kiri, ambient biru; rasio 2.5 (menyebar)
- **S22**: dominan biru, sorot putih di wajah (rim lembut), jendela oranye kabur di latar

## E. EFEK & GRAFIS
- Subtitle: putih, huruf tebal sans-serif geometris (mirip Montserrat/Poppins ExtraBold), outline hitam ~4-5 px + bayangan lembut, rata tengah, posisi vertikal tetap di y~70% layar (atas teks 68,9%, bawah 72,2%); tinggi huruf besar ~3,1% tinggi layar (~40 px @1280, ukuran font ~56 px), 1-3 kata sekaligus (lebar median teks 22% lebar layar, p90 42%); 231 kemunculan, durasi median 10 f (0,33 dtk; p10-p90 = 4-16 f); selalu ada (tanpa celah); muncul langsung (pop, tanpa fade/scale); semua kata putih, ukuran sama - tidak ada penekanan warna/ukuran.
- Teks/kartu judul: TIDAK ada kartu judul/end-card. Teks hanya di dalam dunia (papan "MEMORIES pulled while you wait", "BUY SUMMERS", buku "MEMORY SAVINGS", polaroid bertuliskan "the frog!").
- Partikel: hujan (S4, garis tipis), debu/bintang halus (S19), percikan air kodok (S12), caustic air; tidak ada ledakan debu/ retak. Flash: 1 white-out hangat (f1958-1990). Getar layar: tidak ada. Retakan: tidak ada.
- Color grading: gelap-malam teal/biru-ungu vs high-key tropis; kontras tinggi; tidak ada grain; DOF: kuat pada S21/S22 (latar kabur membentuk bokeh persegi), S9/S10 (bokeh lampu bunting); S1-S4 3D tajam.
- Motion blur: hanya pada whip (>60 %W/dtk): jejak sekitar 1/2 perpindahan per frame (shutter ~180 deg) - terlihat di f28-32 dan T7 (streak vertikal buatan sengaja 25 f). Gerak sedang (<30 %W/dtk) tajam tanpa blur.

## F. RESEP (angka siap pakai)
1. Tidak ada hard cut: semua perpindahan adegan = cross-dissolve 10-13 f (0,33-0,43 dtk, kurva linear). Pakai 8 f untuk dissolve cepat, 24-33 f hanya untuk efek (streak/white-out).
2. Selama dissolve, kamera tetap bergerak: kecepatan 5-30 %lebar/dtk di sisi keluar dan masuk (arah sama), atau benda foreground (karakter/kodok/lampu) menyapu layar 6-8 f.
3. Panjang shot: rata-rata 3,5 dtk (rentang 1,0-7,0); 1 klausa narasi = 1 shot; sisipkan 1 shot "objek" 1,0-1,5 dtk kira-kira setiap 5 shot (S2, S7, S17, S20).
4. Push-in dramatis: x1,6-1,8 dalam 36-40 f dengan ease-out (v0=0,7 ln/dtk, turun ke 0 di akhir); zoom-through ke benda (buku/foto): x3,5-4,0 dalam 17-41 f, ease-out kubik, lalu 3 f tahan penuh sebelum dissolve.
5. Pan/tilt surge 30-58 %W dalam 35-65 f, puncak 35-50 %W/dtk pada 10-20% durasi, lalu melambat (ease-out); sisipkan roll 4-10 deg (Dutch) saat tilt-up besar.
6. Whip-tilt pembuka 8-12 f (40-75 %W/dtk, roll -8..-18 deg/dtk) untuk membuang karakter dan mengarahkan ke benda; tahan benda 13 f (0,43 dtk) sebelum kembali.
7. Kamera tidak diam lebih dari ~3 dtk (run diam terpanjang 3,2 dtk); target 40% diam/ 37% push-in / 16% pull-out / 7% pan murni; tanpa shake (jitter <0,02 %W).
8. Aksi: tahan pose 0,5-1,5 dtk, ganti ekspresi dalam 2-4 f, jangan lip-sync; animasi pada setiap frame (30 fps), bukan on-twos.
9. Subtitle: 1-3 kata per kemunculan, 10 f (+-6) per frasa, tanpa celah, muncul langsung (pop), y=70% layar, font tebal putih + outline hitam 4-5 px, ~40 px tinggi huruf @1280, tanpa warna penekanan.
10. Cahaya fokus malam: satu sumber motivasi kecil di tengah (area >0,8 = 2-10% layar, r50 = 9-24% lebar), p5 <=0,05, luminans luar-sorot 0,10-0,25, vinyet tengah/tepi 3-4x, rasio top10:bawah50 6-11; warna sorot hangat/putih (R/B~1) di atas bayangan biru-ungu (R/B 0,3-0,6).
11. Dunia kontras: adegan "bahagia/kaya" = high-key (lum 0,6-0,7, rasio 1,6); adegan "kehilangan" = gelap bersorot (lum 0,15-0,3, rasio 4-11). Ganti mood lewat dissolve + ramp luminans dari 0,3 ke 0,6 dalam 8-12 f.
12. Klimaks: ganti ritme bukan lewat potongan cepat tapi lewat push-in x1,75 (1,3 dtk) ke wajah + ekspresi kaget pada kata kunci (terbentuk 0-15 f sebelum kata), lalu lampu/benda naik memenuhi layar -> gelap -> white-out hangat 33 f.
13. Ending: pull-out/tilt-up pelan 2,5-3 dtk (x0,5-0,8, v puncak 0,4 ln/dtk) lalu tahan 1,2 dtk tanpa gerak.
14. Benda "jembatan": foto/polaroid/kartu dipakai untuk pindah adegan (zoom-in ke bingkai -> isi bingkai jadi adegan); ulangi pada akhir adegan (bingkai mengecil) = 12 f.
15. Gerak karakter dan kamera mulai 0-15 f sebelum/bersamaan kata kunci; prop/grafis bersamaan (0-2 f) atau menyusul <=14 f; dissolve mulai 3-8 f sebelum kata topik baru.
