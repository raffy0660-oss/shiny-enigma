# 02 - He Could Spot Winning Tickets Just by Looking

Sumber: `He Could Spot Winning Tickets Just by Looking.mp4` - 720x1280, 30 fps, 1898 frame (63,27 s), audio AAC. Semua 1898 frame dianalisis (histogram HSV + selisih piksel tiap pasangan frame, optical-flow LK + RANSAC similarity per frame, luminans per frame, deteksi subtitle per frame) + pengamatan visual strip 2 frame sekali di sekitar tiap transisi dan contact sheet 1 frame/0,5 dtk. Data lengkap: `02-he-could-spot-winning-tickets-just-by-looking.json`.
Gaya: sama dengan video 01 - karakter stick-figure berkepala bulat dalam dunia 3D berperspektif + sangat banyak close-up/ECU benda grafis (tiket, peta, telepon, mesin cetak). Narasi VO + subtitle; karakter tidak lip-sync.

## A. SHOT & TRANSISI

**Temuan kunci**: dari 17 perpindahan hanya 1 hard cut (f1588, 1 frame); 10 dissolve polos 8-12 f (median 10 f); 6 komposit (14-25 f) (flip-cut objek f156, foreground-wipe lencana/kepala, ledakan kartu, whip-tilt sepanjang tiket, match-cut telepon -> headset). 196 frame (10.3%) berada dalam transisi.

### A1. Tabel transisi
| # | frame | detik | n frame | jenis | apa yang membuatnya mulus |
|---|---|---|---|---|---|
| T1 | 154-171 | 5.13-5.73 | 18 | flip-cut f156 + dissolve | match-cut objek: tiket yang sama pada posisi/skala sama, sisi depan -> belakang pada f156 (potongan keras 1 f, hdiff 45%), lalu 15 f settle/dissolve ke gelap; push-in (1,3-1,4 ln/dtk) berlanjut di kedua sisi |
| T2 | 194-203 | 6.47-6.80 | 10 | dissolve | dissolve 10 f; zoom 1,3 ln/dtk (push) langsung pada shot berikut -> gerak masuk menutupi pergantian dari grid angka ke lobi |
| T3 | 256-266 | 8.53-8.90 | 11 | dissolve | dissolve 11 f; kedua sisi punya garis horizon/lantai kisi; pan kanan +12 %W/dtk dimulai segera sesudahnya |
| T4 | 326-339 | 10.87-11.33 | 14 | dissolve + badge foreground-wipe | lencana ID berayun masuk dari atas (f334-338) sebagai foreground-wipe + dissolve 14 f; arah pan -13 %W/dtk sebelumnya |
| T5 | 409-419 | 13.63-14.00 | 11 | dissolve | dissolve 11 f dari tiket terang ke kantor gelap, kamera diam di kedua sisi; kontras gelap/terang selaras di tengah layar |
| T6 | 507-531 | 16.90-17.73 | 25 | head foreground-wipe + ticket rise | kepala karakter (push-in x4, 0,81 ln/dtk) menyapu layar f509-519 (foreground-wipe) lalu tiket naik dari bawah mengisi layar f521-531 (25 f) |
| T7 | 674-684 | 22.47-22.83 | 11 | dissolve | dissolve 11 f dengan tilt-down +34 %W/dtk menjelang; mesin berwarna ke minimarket putih; kamera diam sesudahnya |
| T8 | 835-846 | 27.83-28.23 | 12 | dissolve (card burst) | ledakan kartu beterbangan (puluhan partikel) menutup layar f835-846 + dissolve 12 f ke aula biru |
| T9 | 891-898 | 29.70-29.97 | 8 | dissolve | dissolve 8 f; pria kecil di tengah aula -> wajah pria besar di tengah (scale-match, titik pusat sama) |
| T10 | 950-959 | 31.67-32.00 | 10 | dissolve | dissolve 10 f dari wajah ke tiket makro; push-in/tilt-down +29 %W/dtk berlanjut |
| T11 | 1238-1252 | 41.27-41.77 | 15 | whip-tilt-up along ticket (match-cut) | BUKAN potongan: tilt-up cepat f1238-1252 dari grid angka ke wajah tiket (pix 15-19%/f, hdiff 10-14%/f; kecepatan tidak terlacak), objek (tiket) sama; sebelumnya ada scroll/whip serupa antar-baris angka f1184-1220 (-94 %W, ghosting 2 lapis) |
| T12 | 1277-1284 | 42.57-42.83 | 8 | dissolve | dissolve 8 f dari tiket terang ke aula gelap; kamera diam |
| T13 | 1347-1356 | 44.90-45.23 | 10 | dissolve | dissolve 10 f ke peta krem (luminans 0,30 -> 0,74); fokus tengah tetap |
| T14 | 1449-1458 | 48.30-48.63 | 10 | dissolve | dissolve 10 f; lingkaran merah peta mengembang lalu wajah pria |
| T15 | 1504-1513 | 50.13-50.47 | 10 | dissolve (phone->headset match) | match-cut bentuk: grid lubang gagang telepon (f1495-1503 memenuhi layar) -> grid lingkaran earpiece headset; push-in 0,41 ln/dtk lalu pull-out -1,13 ln/dtk; dissolve 10 f |
| T16 | 1588-1588 | 52.93-52.97 | 1 | hard cut (reframe MS->WS) | HARD CUT 1 f (hdiff 15%): reframe MS agen -> WS ruangan yang sama (pria masuk dari kanan); gerak kamera sebelum/sesudah searah (pan kanan 51 -> 41 %W/dtk); terjadi 3 f sebelum kata "walks" |
| T17 | 1799-1810 | 59.97-60.37 | 12 | dissolve | dissolve 12 f ke minimarket (high key -> high key); kamera diam |

Statistik transisi: n=17; panjang median 11 f, rata-rata 11,5 f, min 1 f (hard cut), maks 25 f (foreground-wipe kepala + tiket). Dissolve polos median 10 f (8-12 f); lebih cepat dari video 01 (12 f). Match-cut berbasis BENTUK/BENDA: 2 dari 17 (tiket depan -> belakang T1, grid telepon -> earpiece T15) + 1 whip sepanjang tiket (T11).

### A2. Tabel semua shot (18 shot)
Durasi = titik-tengah transisi ke titik-tengah berikutnya (jumlah 63,27 dtk).
| no | frame (murni) | rentang (titik-tengah transisi) | dur dtk | skala | sudut | subjek | lokasi |
|---|---|---|---|---|---|---|---|
| 1 | 0-153 | 0-161 | 5.40 | MS -> CU kartu | eye -> high | penjual (rambut cokelat, rompi oranye), dua kartu gosok | konter kayu hangat, dinding hijau gelap |
| 2 | 172-193 | 162-197 | 1.20 | ECU | top-down | punggung tiket: grid angka, '19 08 24' menyala | - |
| 3 | 204-255 | 198-260 | 2.10 | WS | eye | pria dipecat (kotak), dua tokoh latar | lobi kaca senja |
| 4 | 267-325 | 261-331 | 2.37 | MS | eye | penjual berdiri antre di kasir, dua pelanggan | minimarket putih |
| 5 | 340-408 | 332-413 | 2.73 | ECU | eye | tiket 'Vault Buster' + lencana ID berayun | latar ungu gelap |
| 6 | 420-506 | 414-518 | 3.50 | MS -> CU | eye | pria di kantor kayu, lampu meja hijau | ruang gelap hangat |
| 7 | 532-673 | 519-678 | 5.33 | ECU -> WS | high -> low | tiket besar -> lembar cetak -> mesin pabrik, pekerja kecil, angka 400,000 | pabrik berwarna cerah |
| 8 | 685-834 | 679-839 | 5.37 | MS | eye | pria berkotak 'DESK STUFF' + tumpukan kartu | minimarket putih |
| 9 | 847-890 | 840-893 | 1.80 | WS | high | pria kecil di ujung aula, ribuan kartu di lantai | aula biru senja |
| 10 | 899-949 | 894-953 | 2.00 | MCU | eye | pria memegang tiket di depan dada | meja & aula blur biru |
| 11 | 960-1237 | 954-1244 | 9.70 | ECU/macro | top-down | grid angka tiket menyala, pensil mencoret baris | tiket |
| 12 | 1253-1276 | 1245-1279 | 1.17 | ECU | eye | tiket 'a winner' + lencana swing | latar ungu |
| 13 | 1285-1346 | 1280-1350 | 2.37 | WS -> MS | eye | pria berdiri di aula, mengangkat tangan | aula biru senja |
| 14 | 1357-1448 | 1351-1452 | 3.40 | top-down graphic | top-down | peta negara bagian dengan SPBU, pensil/jarum, lingkaran merah | peta |
| 15 | 1459-1503 | 1453-1507 | 1.83 | MS -> ECU | eye | pria di depan telepon dinding, lalu gagang telepon mendekat | kantor kayu gelap |
| 16 | 1514-1587 | 1508-1587 | 2.67 | MCU | eye | agen call-center (headset) di meja | kantor biru, jendela terang |
| 17 | 1589-1798 | 1588-1803 | 7.20 | MS/WS | eye | agen, pria berkotak (masuk dari kanan 1588), kartu terdiam | kantor biru |
| 18 | 1811-1897 | 1804-1897 | 3.13 | WS | eye | barisan pegawai dipecat membawa kotak, penjual oranye | minimarket putih |

### A3. Statistik
- Durasi: rata-rata 3.52 dtk, median 2.70, min 1.17 (S2/S12), maks 9.70 (S11 tiket makro 9,7 dtk). Shot <1 dtk: 0%; <2 dtk: 4 dari 18; >=5 dtk: 5 (S1, S7, S8, S11, S17). 17.1 shot/menit (sama dengan 01).
- Ritme per sepertiga: 2.88 / 4.23 / 3.43 dtk -> tidak memendek menuju klimaks; justru bagian tengah (S11 9,7 dtk macro angka, S17 7,2 dtk) terpanjang. Klimaks "retas lotere" (S13-S16: peta, telepon, agen) berlangsung pendek berurutan (2,4 / 3,4 / 1,8 / 2,7 dtk), lalu "dampak" (S17-S18) panjang.
- Pola: shot panjang (5-10 dtk) = sorotan penjelasan (macro, pabrik, dampak); shot 1,2-2,4 dtk = ECU benda atau lompatan.

## B. KAMERA

Pelacakan sama (LK 400 fitur @270x480 + RANSAC similarity); inlier 300-400 pada shot grafis datar (S11-S12 hampir 400 = ECU datar, angka sangat andal), 40-300 pada shot 3D. Valid pada 88%+ frame (sisanya transisi/whip). Kurva per frame di `camera_curves`. Konvensi: pan_x+ = kamera ke kanan, pan_y+ = tilt turun, zoom+ = push-in.

### B1. Segmen gerak (28 segmen)
| f awal-akhir | dtk | dominan | zoom total | pan x %W | tilt y %W | roll deg | puncak zoom ln/s | puncak pan %W/s | easing (puncak di fraksi durasi; v awal/akhir) | keandalan | label |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0-16 | 0.57 | pany | x1.14 | -1.1 | +7.5 | -1.6 | 0.36 | 26 | ease-out (0.09; 1.00/0.02) | ok | tilt-down decel (pembuka) |
| 38-50 | 0.43 | zoom | x1.28 | -0.4 | +9.7 | -0.7 | 1.20 | 51 | ease-in-out (0.58; 0.29/0.11) | rendah (blur/whip, angka kasar) | tilt-down ke dua kartu |
| 122-153 | 1.07 | pany | x1.61 | +2.6 | +29.2 | +0.5 | 1.62 | 109 | ease-in (cubic) (0.95; 0.02/0.82) | ok | push-in ke tiket (ease-in) |
| 172-192 | 0.70 | zoom | x1.65 | -0.1 | +0.3 | +0.1 | 1.68 | 2 | punch(ease-out cubic) (0.07; 0.95/0.00) | ok | settle/pull-out ease-out |
| 204-236 | 1.10 | zoom | x2.29 | -21.2 | +36.8 | +1.1 | 1.31 | 42 | ease-out (0.17; 0.99/0.30) | ok | tilt+pan kiri whip (toko -> kasir) |
| 266-286 | 0.70 | zoom | x0.88 | +5.3 | -5.2 | -0.5 | 0.31 | 13 | ease-out (0.21; 0.95/0.03) | ok | pan kanan decel |
| 296-326 | 1.03 | panx | x1.25 | -14.1 | +10.9 | +1.9 | 0.29 | 20 | ease-in-out (0.66; 0.45/0.37) | ok | drift pan kiri + tilt-down |
| 340-408 | 2.30 | panx | x1.12 | +6.4 | +3.3 | -0.1 | 0.06 | 5 | ease-out (0.04; 0.70/0.42) | ok | drift pan kanan lambat |
| 420-498 | 2.63 | zoom | x1.20 | -0.4 | +2.2 | -0.6 | 0.12 | 4 | ease-out (0.39; 0.64/0.20) | ok | push-in sangat lambat ke wajah |
| 500-520 | 0.70 | zoom | x4.13 | -36.1 | +54.9 | +2.4 | 2.41 | 157 | ease-in (0.40; 0.29/0.99) | rendah (blur/whip, angka kasar) | push-in cepat ke kepala (wipe) |
| 538-612 | 2.50 | zoom | x0.06 | -23.3 | -115.4 | +6.6 | 1.64 | 70 | ease-in-out (0.31; 0.27/0.55) | ok | tilt-up/pull-out tiket->pabrik |
| 638-672 | 1.17 | pany | x1.45 | +1.7 | +25.9 | +0.2 | 1.36 | 36 | ease-in (0.96; 0.34/0.94) | ok | tilt-down ease-in ke mesin |
| 692-718 | 0.90 | pany | x1.22 | -8.1 | +10.7 | +1.2 | 0.31 | 16 | ease-in-out (0.69; 0.47/0.39) | ok | pan kiri + tilt-down |
| 738-772 | 1.17 | panx | x1.08 | +4.4 | +1.6 | -1.0 | 0.10 | 6 | ease-in-out (0.44; 0.53/0.39) | ok | drift pan kanan |
| 795-830 | 1.20 | zoom | x0.58 | -9.0 | +12.4 | -0.2 | 0.68 | 16 | ease-in-out (0.35; 0.63/0.27) | ok | pull-out + pan kiri (kartu meledak) |
| 848-892 | 1.50 | pany | x0.72 | +1.2 | +17.3 | +0.8 | 0.31 | 15 | ease-out (0.43; 0.94/0.22) | ok | tilt-down drift aula |
| 898-946 | 1.63 | zoom | x1.26 | -2.2 | +1.8 | +0.7 | 0.17 | 2 | linear (0.40; 0.91/0.55) | ok | push-in lambat ke wajah |
| 960-1000 | 1.37 | pany | x1.84 | -4.0 | +51.3 | +0.1 | 0.55 | 54 | ease-in-out (0.70; 0.48/0.42) | ok | tilt-down tiket makro (bell) |
| 1000-1182 | 6.10 | zoom | x1.09 | +2.5 | -4.5 | +0.0 | 0.07 | 5 | ease-in (cubic) (0.99; 0.11/0.13) | ok | drift sangat lambat (makro angka) |
| 1184-1220 | 1.23 | pany | x2.71 | +41.1 | -94.1 | -0.7 | 1.16 | 135 | ease-in-out (0.64; 0.37/0.07) | ok | whip/scroll tilt-up antar-baris angka (ghosting) |
| 1286-1344 | 1.97 | zoom | x1.33 | +3.5 | -3.5 | -1.4 | 0.18 | 3 | ease-in-out (0.69; 0.76/0.52) | ok | push-in lambat + drift |
| 1358-1448 | 3.03 | zoom | x1.15 | -3.1 | +4.4 | +0.4 | 0.06 | 2 | ease-in-out (0.42; 0.74/0.46) | ok | drift peta |
| 1514-1548 | 1.17 | zoom | x0.32 | -19.5 | +24.7 | +0.0 | 1.56 | 38 | ease-out (0.04; 0.77/0.20) | ok | pull-back dari agen (ease-out) |
| 1600-1628 | 0.97 | panx | x1.05 | -5.3 | +1.3 | +0.9 | 0.07 | 8 | ease-in-out (0.53; 0.26/0.67) | ok | pan kiri kecil |
| 1636-1680 | 1.50 | zoom | x2.33 | +11.1 | -9.9 | -1.8 | 0.80 | 28 | ease-in-out (0.72; 0.43/0.47) | ok | push-in + busur (pria dengan kotak) |
| 1738-1762 | 0.83 | zoom | x0.51 | -33.8 | +8.8 | +3.2 | 1.38 | 74 | ease-in-out (0.34; 0.51/0.02) | ok | whip pan kiri + pull-out |
| 1810-1832 | 0.77 | panx | x1.09 | +4.8 | +0.0 | -0.5 | 0.15 | 9 | ease-out (0.07; 0.90/0.22) | ok | drift pan kanan |
| 1850-1872 | 0.77 | zoom | x0.67 | +0.0 | +5.5 | +0.5 | 0.68 | 10 | ease-in-out (0.37; 0.81/0.31) | ok | pull-out + tilt-up akhir |

### B2. Statistik kamera (frame di luar transisi; ambang |zoom|>0,06 ln/dtk, |pan|>3 %W/dtk, |roll|>3 deg/dtk)
- Diam 45.0% | push-in 34.4% | pull-out 16.6% | pan/tilt murni 4.0% | roll murni 0%.
- Satu run diam panjang: S11 f1001-1181 (6,0 dtk) berisi drift sangat lambat 0,5-1,1 %W/dtk (frekuensi ~0,2 Hz, rms 0,007 %W) - kamera "hidup" di bawah ambang.
- Gerakan terbesar: push ke tiket x1,61 dalam 32 f (ease-in, puncak 1,62 ln/dtk di akhir, f122-153), push lanjutan x1,65 (f172-192, punch), push kepala ~x4,1 dalam 21 f (f500-520, foreground-wipe, estimasi kasar), whip/scroll tilt-up pada grid angka -94 %W dalam 37 f dengan zoom x2,7 (f1184-1220, puncak 135 %W/dtk), tilt-up tiket -> pabrik -115 %W (f538-612, 2,5 dtk, puncak 70 %W/dtk), pull-back agen x0,32 (f1514-1548, ease-out dengan puncak di 4% durasi, 1,56 ln/dtk).
- Kecepatan puncak (persentil 95): zoom 1,25 ln/dtk (maks 3,12), pan 58 %W/dtk (maks 183), roll 2,4 deg/dtk (maks 11,7). Push-in tipikal pada orang/benda: x1,1-1,35 dalam 1,0-2,6 dtk (drift lambat); pada kejadian: x1,6-2,3 dalam 0,7-1,5 dtk.
- Easing (26 segmen terlacak baik): 13 ease-in-out, 8 ease-out, 3 ease-in, 1 punch, 1 linear. Pola khas: segmen lambat (>=2 dtk) = linear/ease-out sangat landai (drift); segmen kejadian = ease-in-out (puncak 35-70% durasi) atau ease-out (puncak <20%).
- Shake/handheld: TIDAK ADA. Jitter pada frame diam rms 0,06 %W (x), 0,04 %W (y) per frame (~0,4 px @720) dan roll 0,012 deg - noise ukur; tidak ada getar disengaja. Roll hampir 0 (p95 2,4 deg/dtk; hanya puncak 10-11 deg/dtk pada tilt-up f575-585).
- Adegan tiket/peta/telepon berupa grafis datar (zoom/pan murni, pelacakan sangat andal); S4, S7, S17 berperspektif 3D (parallax tidak dipisahkan secara numerik).

### B3. Fungsi easing yang bisa ditiru
- Push-in ke benda (f122-153): z(t)=exp(0.47*t^3), t=0..1 selama 32 f (ease-in kubik; kecepatan akhir 1,6 ln/dtk, awal 0) -> berhenti mendadak pada flip-cut f156.
- Push-in lanjutan setelah flip-cut (f172-192): z(t)=exp(0.5*(1-(1-t)^2)) selama 21 f, total x1,65, v awal ~1,7 ln/dtk menurun ke 0 (ease-out/punch).
- Tilt-down ke dua kartu (f38-50, 13 f): total +9,7 %W, bell dengan puncak 51 %W/dtk di f45 (~58% durasi); tilt-down tiket makro (f960-1000): total 51 %W, puncak 54 %W/dtk di 70% durasi (ease-in-out miring), zoom x1,84.
- Whip/scroll tilt-up (f1184-1220): p(t)=94 %W*smoothstep(t) selama 37 f (puncak 135 %W/dtk di 64% durasi), zoom x2,7 bersamaan.
- Drift ECU: 0,5-1,1 %W/dtk konstan (arah +x,-y) selama 6 dtk.

## C. AKSI / ANIMASI KARAKTER

Animasi di setiap frame (30 fps penuh; frame duplikat 1,9% di jendela aktif), tidak ada lip-sync (mulut = pose diskrit: seringai, senyum lebar, gigi menggertak, O kaget, gelembung permen karet). Ekspresi berganti 2-4 f dari pose ke pose; karakter kaku-kepala; secondary motion: lencana ID berayun (osilasi teredam ~12-15 f), kertas beterbangan (arc 25-30 f), gelembung permen karet mengembang 7 f. Overshoot: ayunan lencana; anticipation jarang (ledakan kartu didahului tahan 1-2 f).
Karakter diam: area bergerak (setelah kompensasi kamera) <1% pada 17,5% frame (<0,5%: 10,5%; <2%: 27,3%) -> gerak/pergantian terus pada ~82% frame (batas atas, termasuk pulsa cahaya & grafis). Shot paling diam: S6 (52% frame; kantor, pria ekspresi saja), S11 (51%; macro angka dengan drift 0,5-1 %W/dtk). Paling aktif: S7 (pabrik, 19% area), S16 (agen), S4, S8, S15.

### C1. Aksi per shot (frame; ketepatan +-3 f)
- **S1** (f0-153, 0.00-5.13 s): 0-12 tilt-down decel; 38-50 tilt-down ke dua kartu (bell, puncak 51%W/s di f45); 60-68 kartu kiri menyala emas + mata bulat 'a winner'; 96-122 kartu kanan hijau-kuning, wajah ikut tint kuning-hijau + seringai jijik ('garbage' ~9f lebih awal dari tint); 122-153 push-in x1.6 ease-in ke tiket
- **S2** (f172-193, 5.73-6.47 s): setelah flip-cut f156 kamera settle ease-out 172-192 (zoom x1.65 punch); angka menyala
- **S3** (f204-255, 6.80-8.53 s): pria melompat/gestur lengan naik 225, lalu tahan kotak; tilt+pan whip 204-236
- **S4** (f267-325, 8.90-10.87 s): pelanggan bergeser, penjual kedip/mendelik; pan decel 266-286, drift pan kiri 296-326
- **S5** (f340-408, 11.33-13.63 s): lencana ID berayun masuk dari atas 334-345 (foreground), drift pan 340-408, tahan ~2.2s
- **S6** (f420-506, 14.00-16.90 s): mimik: netral -> senyum lebar 'celebrating' (~440) -> alis turun/mata menyipit 'suspicious' 470-505; push-in x1.2 lambat 420-498
- **S7** (f532-673, 17.73-22.47 s): tilt-up dari tiket (545-610, -115%W total, puncak 70%W/s) lalu tilt-down ke mesin 638-672 (x1.45 ease-in); pekerja kecil naik turun lift
- **S8** (f685-834, 22.83-27.83 s): kotak diturunkan (696-704), pria mengangkat cek pesangon dan tersenyum lebar (706-740), menggeleng/mengerut 'severance' (~790), tumpukan kartu meledak jadi puluhan lembar yang beterbangan 800-834 (arc ~25-30f)
- **S9** (f847-890, 28.23-29.70 s): tilt-down drift 848-892 sambil pull-out; hampir tanpa gerakan karakter
- **S10** (f899-949, 29.97-31.67 s): mata membesar -> melirik; push-in lambat 898-946 x1.26
- **S11** (f960-1237, 32.00-41.27 s): tilt-down bell 960-1000 (x1.84), lalu drift sangat lambat 1000-1182 (0.5-1 %W/s, 6.1s); angka menyala berurutan (warna neon pelangi 1080-1110); pensil mencoret 1200-1240; whip-tilt-up 1186-1220 (-94%W, puncak 135%W/s)
- **S12** (f1253-1276, 41.77-42.57 s): lencana berayun masuk 1247-1262, tahan
- **S13** (f1285-1346, 42.83-44.90 s): push-in lambat x1.33 1286-1344; lengan naik 1318 ('cracked the lottery')
- **S14** (f1357-1448, 45.23-48.30 s): jarum/pensil hitam menunjuk dari kanan-bawah 1350-1400; lingkaran merah mengembang menutupi peta 1425-1445
- **S15** (f1459-1503, 48.63-50.13 s): pria memutar dial lalu mendekatkan gagang; telepon membesar memenuhi layar 1489-1503 (push-in objek, x ~4)
- **S16** (f1514-1587, 50.47-52.93 s): pull-back 1514-1548 (ease-out); agen melempar kartu 1560-1580, gelembung permen karet mengembang 1580-1587; lalu hard cut
- **S17** (f1589-1798, 52.97-59.97 s): pria berjalan masuk 1588-1660, kamera push-in + busur 1636-1680 x2.3; ekspresi agen: kaget -> tertawa 1700-1730; whip pan kiri 1738-1762
- **S18** (f1811-1897, 60.37-63.27 s): barisan bergerak dan berhenti, pull-out + tilt-up 1850-1872; tahan akhir 1872-1897 (0.8s)

### C2. Sinkronisasi dengan narasi/subtitle
| aksi/visual | frame | subtitle | selisih |
|---|---|---|---|
| kartu kiri menyala emas | 62-64 | "a winner" mulai ~f60 | menyusul 2-4 f |
| tint hijau-kuning kartu kanan + wajah jijik | ~96-100 | "garbage." mulai ~f84-90 | menyusul ~10-14 f |
| flip tiket depan -> belakang (potongan) | 156 | "scratching" (f156) | 0 f (tepat di kata) |
| lencana ID berayun masuk | 1247 | "a winner." (~1250) | mendahului ~3 f |
| gagang telepon diangkat / memenuhi layar | 1487 / 1495-1503 | "He calls" (~1479-1487) / "lottery," (~1495) | bersamaan |
| kepala menyapu layar | 509-519 | "gets suspicious." -> "If" (517) | bersamaan |
| agen melempar kartu / gelembung | 1560-1578 / 1580-1587 | "Okay." (1545-1575) -> "So he" | bersamaan |
| hard cut reframe | 1588 | "So he" (1582-1590) -> "walks" (1591) | cut 3 f sebelum "walks" |
Ringkasan: aksi karakter/gerak kamera bersamaan kata atau mendahului 0-5 f; perubahan warna/ekspresi hasil "penilaian" menyusul kata 2-14 f (efek reaksi), potongan/transisi di batas kata (0-8 f). Subtitle selalu menyala (0 celah), 223 kemunculan dalam 63,3 dtk = 3,5/dtk (median 8 f = 0,27 dtk).
Gerak berjalan: pria berkotak masuk dari kanan f1588-1660 (jalan ~70 f melintas setengah layar; langkah ~12 f, estimasi visual); barisan pegawai bergerak f1850-1870. Reaksi lingkungan: partikel kartu (S8), kilau bintang pada kartu pemenang (S1 f62-90), koin/ cahaya (S11). Gerak massa: barisan pegawai (S18) bergerak serempak sebagai kelompok; hamparan kartu di aula (S9) statis.

## D. CAHAYA & WARNA

### D1. Tabel per shot
| S | dur | lum rata | p5 | p50 | p95 | >0.8 % | >0.5 % | rasio top10%:bawah50% | luar-sorot lum | luar/dalam | vinyet tengah/tepi | pusat sorot (x,y) | R/B sorot | R/B bayangan | frame <0.25 / 0.25-0.5 / >0.5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 5.4 | 0.40 | 0.10 | 0.37 | 0.88 | 7.2 | 31 | 3.7 | 0.33 | 0.40 | 2.2 | 0.43,0.43 | 1.65 | 2.32 | 0/95/5 % |
| 2 | 1.2 | 0.22 | 0.08 | 0.17 | 0.56 | 0.9 | 7 | 3.7 | 0.18 | 0.34 | 1.8 | 0.63,0.49 | 1.92 | 1.25 | 100/0/0 % |
| 3 | 2.1 | 0.49 | 0.18 | 0.51 | 0.71 | 1.4 | 55 | 1.8 | 0.45 | 0.65 | 1.1 | 0.43,0.45 | 2.62 | 1.46 | 0/87/13 % |
| 4 | 2.4 | 0.58 | 0.15 | 0.62 | 0.96 | 31.1 | 63 | 2.6 | 0.50 | 0.53 | 0.8 | 0.49,0.19 | 1.01 | 1.22 | 0/0/100 % |
| 5 | 2.7 | 0.30 | 0.04 | 0.14 | 0.83 | 7.2 | 26 | 8.0 | 0.20 | 0.25 | 1.5 | 0.48,0.75 | 1.98 | 1.63 | 0/100/0 % |
| 6 | 3.5 | 0.19 | 0.02 | 0.12 | 0.75 | 4.9 | 8 | 10.2 | 0.12 | 0.18 | 4.4 | 0.45,0.60 | 1.47 | 0.90 | 98/2/0 % |
| 7 | 5.3 | 0.50 | 0.17 | 0.47 | 0.86 | 10.2 | 43 | 2.2 | 0.44 | 0.54 | 1.1 | 0.50,0.51 | 1.37 | 1.14 | 0/71/28 % |
| 8 | 5.4 | 0.51 | 0.12 | 0.53 | 0.92 | 17.7 | 55 | 3.0 | 0.43 | 0.48 | 0.8 | 0.50,0.15 | 0.99 | 1.15 | 0/47/53 % |
| 9 | 1.8 | 0.19 | 0.06 | 0.15 | 0.44 | 0.3 | 3 | 3.3 | 0.15 | 0.37 | 2.3 | 0.37,0.48 | 1.21 | 0.23 | 100/0/0 % |
| 10 | 2.0 | 0.34 | 0.09 | 0.27 | 0.87 | 8.2 | 17 | 4.2 | 0.27 | 0.33 | 2.3 | 0.47,0.55 | 1.34 | 0.46 | 0/100/0 % |
| 11 | 9.7 | 0.24 | 0.05 | 0.17 | 0.63 | 0.9 | 12 | 4.0 | 0.19 | 0.36 | 1.1 | 0.62,0.49 | 1.34 | 0.58 | 57/42/0 % |
| 12 | 1.2 | 0.32 | 0.07 | 0.20 | 0.83 | 8.6 | 26 | 5.5 | 0.23 | 0.29 | 2.4 | 0.53,0.49 | 1.72 | 0.87 | 0/100/0 % |
| 13 | 2.4 | 0.30 | 0.07 | 0.25 | 0.74 | 3.1 | 16 | 4.3 | 0.23 | 0.32 | 2.4 | 0.34,0.35 | 1.75 | 0.67 | 10/90/0 % |
| 14 | 3.4 | 0.74 | 0.35 | 0.81 | 0.91 | 53.1 | 84 | 1.5 | 0.69 | 0.76 | 1.4 | 0.45,0.51 | 1.39 | 1.42 | 0/0/100 % |
| 15 | 1.8 | 0.30 | 0.10 | 0.25 | 0.78 | 7.4 | 20 | 4.5 | 0.23 | 0.32 | 2.1 | 0.57,0.55 | 1.52 | 2.02 | 62/38/0 % |
| 16 | 2.7 | 0.52 | 0.09 | 0.54 | 0.95 | 36.4 | 51 | 4.2 | 0.41 | 0.43 | 1.1 | 0.39,0.43 | 0.97 | 0.66 | 0/27/73 % |
| 17 | 7.2 | 0.54 | 0.10 | 0.57 | 0.94 | 40.2 | 53 | 3.6 | 0.44 | 0.48 | 0.9 | 0.53,0.41 | 0.99 | 0.79 | 0/0/100 % |
| 18 | 3.1 | 0.57 | 0.15 | 0.59 | 0.95 | 26.6 | 64 | 2.6 | 0.49 | 0.54 | 0.8 | 0.47,0.18 | 1.03 | 1.28 | 0/0/100 % |

Catatan: definisi sama dengan video 01 (rasio = rata-rata luminans 10% piksel terterang / 50% terendah; pusat sorot = centroid 10% piksel terterang).

### D2. Ringkasan seluruh frame
- Frame lum <0,25: 20.0% | 0,25-0,5: 44.0% | >0,5: 36.0% (rata-rata 0.41). Piksel >0,8: rata-rata 15.5% layar (maks frame 59%); >0,5: 36.4% (maks 89%) - lebih terang dari 01.
- Rasio sorot:latar rata-rata 3.85 (median 3.49); frame gelap (<0,25) 5.4; frame terang (>0,5) 2.8. Frame rasio >=4: 33%; >=6: 9%; <2: 11%.
- Luar-sorot/dalam-sorot 0.44; vinyet tengah/tepi 1.53x; konsentrasi 0.20. Sorot di sepertiga tengah layar pada 66% frame; rata-rata (0,49; 0,43).
- Lum rata per 10 dtk: 0,42 / 0,35 / 0,44 / 0,26 / 0,44 / 0,53 / 0,57 -> menuju terang pada bagian dampak (kantor/minimarket high-key).

### D3. Bandingkan dengan ideal "satu sumber fokus + sisa redup"
Target yang sama dengan 01 (rasio >=6; luar/dalam <=0,3; vinyet >=2,5; p5 <=0,05; area >0,8 2-10%; lum rata 0,12-0,3).
Video ini lebih menyebar daripada 01: hanya 9.5% frame mencapai rasio >=6 (01: 20,7%), vinyet rata-rata 1.53x (01: 2,08x). Shot yang benar-benar fokus: S6 (rasio 10,2; lum 0,19; p5 0,02; vinyet 4,4x - lampu meja kantor gelap), S5 (8,0; vinyet 1,5x; tiket di tengah), S12 (5,5), S10, S11, S13, S15, S16 (4,0-4,5). Shot high-key (S3, S4, S7, S8, S14, S17, S18: rasio 1,5-3,6, lum 0,5-0,74) sengaja merata (minimarket, pabrik, peta).
Yang membuat shot gelap fokus (S6, S5, S1-S2, S9-S13): blob/benda terang kecil di sepertiga tengah, p5 0,02-0,07, vinyet 2-4x, luminans luar-sorot 0,12-0,23; sorot berwarna (emas pada kartu, kuning-oranye pada baris angka) di atas latar biru-ungu/hijau-hitam (kontras hue).
Fitur khas video ini - sorot "terkodekan warna": kartu pemenang = glow emas (area >0,8 7-11% pada f70-150) yang ikut mewarnai wajah karakter; kartu kalah = tint hijau-kuning (f96-122); baris angka pemenang = neon kuning di antara angka putih-biru dingin (f1090-1240). Tint ini bertindak sebagai "key light" sekaligus informasi cerita.
Arah cahaya: S1 kunci dari bawah/depan (kartu bersinar menerangi wajah dari bawah; lampu hijau-teal rim di kiri), S6 atas-samping (lampu meja hijau), S9/S13 jendela oranye belakang (kontra-jour kecil), S3 gradasi senja dari atas. Bayangan: lembut; tanpa bayangan jatuh panjang (render datar). Bloom: glow kartu r50 ~18-24% lebar; koin emas S11 (r50 12%). Volumetrik: kerucut cahaya pada kartu f62-90 (sparkle) dan sorot jendela di aula; tanpa kabut. Grading: hijau-kayu hangat (S1, S6), biru senja (S9, S10, S13), neon biru-ungu (S11), krem terang (S14), putih-biru (S4, S16-S18); saturasi HSV 0,19-0,64 (rata-rata ~0,46; minimarket sengaja pucat 0,19-0,23); tanpa grain.

Catatan per shot:
- **S1**: vinyet kuat (2.2x), lampu hijau-teal kiri sebagai rim; kartu bercahaya = spot sendiri; seluruh karakter di-tint emas/hijau sesuai kartu (grading dinamis)
- **S2**: grid neon kecil di latar hitam, satu baris menyala = sorot; rasio 3.7
- **S3**: gradasi senja oranye->ungu dari atas, lantai kisi; rasio 1.8 (menyebar)
- **S4**: high-key lampu neon langit-langit; rasio 2.6; tanpa sorot
- **S5**: tiket terang di tengah, tepi gelap (vinyet), rasio 8.0
- **S6**: spot dari lampu meja + sisa gelap; rasio 10.2 (tertinggi), p5 0.02, vinyet 4.4x
- **S7**: warna jenuh high-key (rasio 2.2); lampu kuning mesin = aksen
- **S8**: high-key (rasio 3.0), tanpa sorot
- **S9**: biru gelap + jendela oranye kecil di belakang; rasio 3.3
- **S10**: key hangat dari kiri-bawah, DOF; rasio 4.2
- **S11**: grid neon pada hitam kebiruan; baris terpilih = sorot kuning, rasio 4.0
- **S12**: tiket tengah terang, vinyet; rasio 5.5
- **S13**: jendela oranye + biru; rasio 4.3
- **S14**: high-key krem terang (ym 0.74), tanpa sorot (rasio 1.5)
- **S15**: lampu kayu hangat; rasio 4.5
- **S16**: high-key kantor putih-biru (rasio 4.2)
- **S17**: high-key (rasio 3.6), kontras biru-putih
- **S18**: high-key (rasio 2.6)

## E. EFEK & GRAFIS
- Subtitle: identik dengan 01 - putih, sans-serif tebal bulat (Montserrat/Poppins ExtraBold-like), outline hitam 4-5 px + bayangan lembut, tengah, y ~70% layar, tinggi huruf besar ~3,1% tinggi layar (~40 px @1280), 1-3 kata, 223 kemunculan (median 8-10 f), selalu ada, muncul langsung (pop), tanpa warna/ukuran penekanan (kata kunci "a winner", "garbage", "lottery" tetap putih biasa).
- Teks/kartu: tidak ada kartu judul/end-card. Teks hanya di dunia: "Vault Buster" (logo tiket), "DESK STUFF" pada kotak, papan "WINNERS 400,000" (angka berputar f588-596), "STATE ROAD MAP", angka-angka lotere.
- Partikel & grafis dinamis: kilau bintang pada kartu pemenang (f62-90), koin emas, kertas/kartu beterbangan (f800-834), garis pensil kuning menandai baris (f1200-1240), lingkaran merah mengembang pada peta (f1425-1445), grid angka menyala berurutan warna neon (f1080-1110), tint warna seluruh karakter (emas/hijau).
- Flash putih: tidak ada; transisi cahaya hanya lewat dissolve. Retak: tidak ada. Getar layar: tidak ada.
- DOF/blur: latar blur pada S10 (pria memegang tiket, meja/aula kabur) dan S6 (kantor, ke belakang); S1-S5, S7-S9 tajam. Motion blur: ghosting 2 lapis pada whip-tilt-up tiket f1186-1220 (offset antar-lapisan ~35-40% tinggi layar, bukan blur kontinu); gerak kamera sedang (<30 %W/dtk) tajam tanpa blur.

## F. RESEP (angka siap pakai)
1. Transisi standar = dissolve 8-12 f (median 10 f) pada batas klausa; komposit (wipe/match) 14-25 f; sisipkan 1 hard cut 1 f hanya untuk reframe ruangan sama (MS -> WS, pria masuk) 3 f sebelum kata baru.
2. Match-cut objek: tiket depan -> belakang pada posisi/skala sama, potong keras 1 f pada kata kunci, lalu push-in lanjutan ease-out x1,65 dalam 21 f (v awal 1,7 ln/dtk -> 0) sambil dissolve 15 f ke gelap.
3. Match-cut bentuk: grid lubang telepon memenuhi layar (push-in 15 f, 0,41 ln/dtk) -> dissolve 10 f -> grid earpiece; pakai pola (grid/lingkaran) yang sama di tengah layar.
4. Foreground-wipe: benda/kepala menyapu layar selama 10-12 f (lencana ayun masuk dari atas 5 f; kepala push-in ~x4 dalam 21 f, estimasi kasar) lalu benda baru naik dari bawah 10 f - total 14-25 f.
5. Ritme: rata-rata shot 3,5 dtk (median 2,7); ECU benda 1,2-2,4 dtk; shot "penjelasan makro" panjang 5-10 dtk dengan drift sangat lambat 0,5-1,1 %W/dtk + elemen berubah warna/menyala berurutan (tiap 0,3-0,5 dtk) agar tidak terasa statis.
6. Whip/scroll tilt-up pada benda makro: 37 f, total -94 %W, puncak 135 %W/dtk pada 64% durasi, zoom x2,7, ghosting 2 lapis (pergantian baris angka); disusul tilt-up 15 f (f1238-1252) dari angka ke wajah tiket tanpa potongan.
7. Push-in ke benda 32 f x1,6 ease-in kubik berhenti pada kata kunci/potongan; push-in ke wajah lambat x1,2-1,26 dalam 1,6-2,6 dtk (0,1-0,2 ln/dtk) pada momen mimik berubah (senyum -> curiga).
8. Pull-back reveal: x0,32 dalam 35 f, ease-out puncak 1,56 ln/dtk pada awal, untuk membuka ruang (agen -> kantor) - disertai ekspresi/gelembung yang berhenti.
9. Kamera diam <=6 dtk dan hanya jika ada drift mikro; tanpa shake (jitter < 0,06 %W); roll 0 deg kecuali tilt-up besar (+-10 deg/dtk puncak, 1 dtk).
10. Aksi karakter: pose-ke-pose 2-4 f, tahan 0,5-1,5 dtk; secondary: ayunan lencana teredam 12-15 f; partikel kertas arc 25-30 f; tidak ada lip-sync.
11. Penilaian visual berkode warna: benda "menang" = glow emas (area >0,8 8-11%) + sparkle 28 f; "kalah" = tint hijau-kuning pada benda dan karakter selama 26 f, mulai 2-14 f sesudah kata kunci.
12. Cahaya fokus gelap: satu sumber kecil (lampu meja/ benda) di tengah, lum rata 0,19, p5 0,02, vinyet 4,4x, rasio top10:bawah50 = 10; luar-sorot 0,12; sorot hangat vs latar hijau-teal/biru (R/B 1,5 pada sorot vs 0,9 pada bayangan di S6).
13. Variasi terang-gelap: gelap bersorot untuk "insight/deduksi" (S1, S5, S6, S11-S13) lalu high-key putih untuk "dampak sosial" (S17-S18, lum 0,57); lum rata naik 0,26 -> 0,57 menuju akhir.
14. Subtitle: 1-3 kata, median 8-10 f/kemunculan, 3,0-3,5 kemunculan/dtk, tanpa celah, pop langsung, y=70%, putih + outline hitam 4-5 px, ~40 px tinggi huruf.
15. Akhiri dengan pull-out + tilt-up 23 f (x0,67) lalu tahan 0,8 dtk tanpa gerak pada barisan karakter.
