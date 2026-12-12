# 14 - Why the Second Draw Always Wins

Sumber: `Why the Second Draw Always Wins.mp4` - 720x1280 (9:16), 30 fps, 1682 frame, 56,07 dtk (H.264 + AAC). Semua 1682 frame dianalisis tanpa subsampling: histogram HSV 8x4x8 + selisih piksel tiap pasangan frame; optical flow Lucas-Kanade (300 titik, RANSAC similarity) di 270x480; statistik luminans/sorot per frame (Rec.709 pada sRGB, tanpa linearisasi); residu gerak subjek setelah kompensasi kamera (135x240); deteksi pergantian subtitle di band y 64-78%. Semua batas transisi dicek visual dengan strip frame berurutan. Data per frame: `14-why-the-second-draw-always-wins.json`.

Konvensi: zoom = skala konten (x>1 push-in, x<1 pull-out); pan = geseran kamera ke kanan (+) dalam % lebar layar; tilt-up = isi gambar turun (+); roll = rotasi isi gambar (+ = searah jarum jam). Peringatan: saat zoom > ~3x atau inlier LK < 0,5 (mis. f26-112 mengikuti peluru, f1251-1336 menembus pupil) angka zoom/pan hanya perkiraan kasar; bentuk easing tetap berguna. "Penantang" = karakter baju merah topi hitam (pemirsa/'kamu'); "Eddie" = koboi topi krem rompi teal.

Catatan jenis video: bukan noir/detektif. Kartun 3D cerah bergaya cel (karakter kepala bulat bergaris hitam tebal), koboi/Barat; cahaya siang cerah -> senja emas -> saloon hangat gelap -> kabin teal -> malam biru.

## Ringkasan (8 temuan)
1. 14 shot, 13 batas (12 transisi bermasa total 60 frame = 3,6% durasi + 1 hard cut); rata-rata 3,86 dtk, median 4,58, min 0,60, maks 7,70; 21,4% shot < 1 dtk (3 dari 14: 0,77 / 0,60 / 0,60), 28,6% < 2 dtk. Ritme: paruh awal (shot 1-7) rata-rata 2,91 dtk, paruh akhir (shot 8-14) 4,81 dtk: shot MEMANJANG setelah ledakan cepat; klimaks "tarik pistol" ada di f413-454 (shot 5-6 masing-masing 0,60 dtk) pada detik 13,8-15,1 (di 25% durasi).
2. Transisi: 7 dissolve (4-8 f, median 5 f = 0,17 dtk), 2 foreground-wipe oleh badan merah (3 f), 2 zoom-through (pupil mata f1337-1342 6 f, jendela bundar f1622-1626 5 f), 1 dissolve+whip (f24-25), 1 hard cut tersembunyi (f169, latar jalan sama). Pergantian subtitle jatuh dalam +-6 f dari tengah transisi (median 0 f).
3. Kamera: diam (< 2,5 %/dtk) 20,3% frame; hanyut 2,5-12 %/dtk 22,5%; sedang 12-40 %/dtk 26,1%; cepat > 40 %/dtk 31,1%. Dominan push-in 36%, pull-out 22,5%, pan/tilt 21%. Puncak: zoom-in menembus pupil x41 dalam 86 f (f1251-1336, 3,8 ln/dtk di akhir), mengikuti peluru x3,9 dalam 38 f (3,3 ln/dtk), pull-out jalan x0,08 dalam 56 f, whip pan saloon 91% lebar dalam 28 f (215 %/dtk). Tidak ada shake (jitter HF 0,04-0,1 %/frame di shot tenang).
4. Easing dominan ~ cubic-bezier(0.4, 0, 0.5, 1) (ease-in-out simetris): fit untuk push-in f194-251, f1402-1429, f1580-1606 (RMS 0,008-0,011); zoom ke pupil = ease-in eksponensial (progres hanya 7% / 22% / 32% pada 25 / 50 / 75% waktu, 2/3 jarak ditempuh di 1/3 akhir).
5. Cahaya tidak fokus di paruh pertama: lum rata-rata global 0,432; frame < 0,25 = 13,7%, 0,25-0,5 = 57,8%, > 0,5 = 28,5%; rasio sorot:latar rata-rata 2,0:1, hanya 17,1% frame >= 3:1; luas sorot rata-rata 18,4% layar; piksel < 0,1 hanya 6,3%. Kecerahan MENURUN sepanjang video: 0,55-0,62 (0-14 dtk, siang) -> 0,42-0,49 (senja/sore) -> 0,22-0,24 (kabin biru & malam, 51-56 dtk).
6. Bagian paling fokus: shot 11 (saloon: lum 0,28, rasio 3,1:1, piksel < 0,1 = 20%), shot 13 (kabin malam: lum 0,22, rasio 3,1:1, 37% piksel < 0,1, sorot 5% layar, p95 0,60) dan shot 14 (jalan malam: lum 0,24, 28% < 0,1). Tetap jauh dari ideal (6-10:1).
7. Aksi: karakter hampir selalu bergerak; frame tanpa gerak sama sekali 11,9% (run terpanjang 23 f di f1505-1527), terkonsentrasi di shot Eddie dan kabin (22-32% frame di shot 3, 4, 10, 12, 13, 14). Eddie diam total selama kalimat dialognya (shot 4: 84 f hanya hanyutan kamera <= 3 %/dtk); kontras komik: penantang bergerak berlebihan (garis api emas, mata bintang, jatuh).
8. Subtitle: 156 pergantian (2,78/dtk), median 10 f (0,33 dtk), 1-3 kata, putih ExtraBold + outline hitam, y tengah 70,4% tinggi, ganti instan; aksi bersamaan kata (tembakan f20 pada "gun" f18; peluru tiba f80 pada "draw" f80; jatuh f506 pada "yet" f504).

## A. SHOT & TRANSISI

### A1. Transisi
| frame | detik | panjang (f) | jenis |
|---|---|---|---|
| 24-25 | 0.80-0.87 | 2 | dissolve+whip |
| 252-256 | 8.40-8.57 | 5 | dissolve zoom |
| 408-412 | 13.60-13.77 | 5 | dissolve |
| 431-433 | 14.37-14.47 | 3 | foreground wipe |
| 452-454 | 15.07-15.17 | 3 | foreground wipe |
| 629-633 | 20.97-21.13 | 5 | dissolve |
| 766-773 | 25.53-25.80 | 8 | dissolve |
| 933-936 | 31.10-31.23 | 4 | dissolve |
| 1100-1105 | 36.67-36.87 | 6 | dissolve |
| 1337-1342 | 44.57-44.77 | 6 | zoom-through pupil |
| 1530-1537 | 51.00-51.27 | 8 | dissolve |
| 1622-1626 | 54.07-54.23 | 5 | zoom-through porthole |

Jenis dan apa yang membuatnya mulus:
- f20-25: kilatan senapan (f20-23: tint oranye ~40% layar + debu bokeh bulat) -> dissolve 2 frame ke close-up muzzle (f24-25) lalu kamera ikut peluru; gerak laras yang sama jadi sudut kamera baru (match gerak).
- f169: hard cut tersembunyi: f162-168 jalan kosong dengan Eddie kecil di tengah, f169 jalan yang sama dengan penantang jatuh masuk dari kiri-atas (f169-173). Komposisi horizon/jalan identik (match latar), subjek baru masuk dari luar layar.
- f252-256: dissolve zoom (5 f): Eddie kecil di tengah jauh -> sabuk/dada Eddie memenuhi layar: skala berubah ~10x, tetapi sumbu vertikal Eddie sama (dua versi tubuh Eddie bertumpuk).
- f408-412: dissolve 5 f dari Eddie berdiri (kanan-tengah) ke penantang berdiri di posisi sama (tubuh hampir sejajar x 55-60%).
- f431-433 dan f452-454: foreground wipe oleh badan/torso merah penantang yang membesar dan melewati kamera (3 f), menyambung MS -> CU sarung pistol -> MS jatuh; dp antar-frame 0,22 / 0,19 (inlier LK 0,04 / 0,15 = benar-benar tertutup).
- f629-633 (wajah di tanah -> Eddie berjalan): dissolve 5 f; f766-773 (saloon -> senja): dissolve 8 f (terpanjang); f933-936 (penantang jatuh -> dua koboi): 4 f; f1100-1105 (dua koboi -> saloon): 6 f; f1530-1537 (kabin hangat -> kabin biru): 8 f dengan perubahan warna sekaligus.
- f1337-1342: zoom-through pupil: kamera menembus mata penantang (f1251-1336), pupil hitam memenuhi layar (f1335-1338, lum turun 0,04/f), lalu pupil menjadi jendela bundar kabin (f1339+), dissolve 6 f. Match bentuk bulat.
- f1622-1626: zoom-through jendela bundar kabin: kamera masuk ke jendela (f1580-1606 push 3x), isi jendela (penantang merah kecil) menjadi dunia nyata malam (f1626 jendela membuka sebagai bingkai bulat lalu hilang).
- Subtitle berganti pada tengah transisi (selisih tengah-transisi vs kata baru: 0, -6, +4, +6, -1, 0, +4, +3, 0, 0, -1, +2 f).

### A2. Tabel shot
| no | frame | dur (dtk) | skala | sudut | lokasi | apa yang terjadi |
|---|---|---|---|---|---|---|
| 1 | 0-23 | 0.80 | MS | eye | jalan kota koboi, siang | Penantang (topi hitam, baju merah) mengarahkan senapan ke kamera sambil berteriak; senapan menyalak (kilatan oranye + debu bokeh f20-23) |
| 2 | 26-168 | 4.77 | ECU laras -> CU peluru -> CU/MS Eddie -> CU sabuk -> WS jalan | rendah (setinggi tanah) -> eye | jalan kota koboi | Kamera menempel pada peluru (f26-112, garis kecepatan putih, whip f33-36), peluru tiba di Eddie (topi krem, rompi teal), kamera menyapu pinggang/sarung pistol (f84-126), lalu pull-out cepat 0,08x ke jalan kosong |
| 3 | 169-251 | 2.77 | WS | rendah-sedang | jalan kota, siang | Penantang jatuh masuk dari kiri-atas (f169-173) berdiri menatap Eddie yang jauh di tengah; push-in + pan kanan 2,1x ke Eddie |
| 4 | 257-407 | 5.03 | ECU -> CU -> MS | rendah (setinggi pinggang) naik ke eye | jalan, rumah merah di latar | Dissolve-zoom ke sabuk/sarung Eddie, kamera tilt-up pull-out ke MS; Eddie diam (tahan 2,8 dtk), batang korek di mulut, mengangguk dan bilang 'After you' |
| 5 | 413-430 | 0.60 | MS | eye | jalan | Penantang menyambar pistol: antisipasi (lengan ke belakang f413-416), mata jadi bintang kuning (f421-429), garis api emas vertikal mulai f418 |
| 6 | 434-451 | 0.60 | ECU | rendah | jalan | Sarung/pistol keluar, cincin kilatan (lens-flare elips ~25% lebar) f434-440, percikan emas |
| 7 | 455-628 | 5.80 | MS -> WS -> CU | eye -> rendah (tanah) | jalan, tanah pasir | Penantang melesat, mata putih + keringat (f455-504), jatuh tertelungkup (f506-523), meluncur + debu (f524-545), tahan, kamera dolly-in ke wajah berpasir (f566-600), mata jadi spiral (f606-628) |
| 8 | 634-765 | 4.40 | MS (tracking) | eye | depan saloon BEER, siang | Eddie berjalan ke kiri->kanan di depan saloon, kamera mengikuti (pan 97%); orang kecil berpunggung hijau membawa bir muncul di belakang lalu masuk pintu ayun (f700-765) |
| 9 | 774-932 | 5.30 | WS | rendah | jalan, senja emas | Tiga penunggang kuda masuk dalam debu senja; lima penantang berturut-turut jatuh dengan cara sama (f860-932); kamera pan kiri 53%, pan kanan 22%, push 1,41x + roll -10 deg |
| 10 | 937-1099 | 5.43 | MS (two-shot) | rendah | depan toko PHOTOGRAPHS, sore | Penantang (lidah keluar 'derp') dan Eddie berdiri; kamera push-in 1,84x lambat dengan tilt, keringat dan mata lebar di penantang (f1050-1075), Eddie menatap tangan; tahan sebelum dissolve |
| 11 | 1106-1336 | 7.70 | MS -> whip -> CU wajah -> ECU mata | eye -> Dutch -> eye | saloon, lampu hangat, ungu gelap | Penantang makan di meja poker, ponsel meluncur dari meja (f1134-1170) ia menangkapnya (f1182-1190), kamera whip kanan 91% lalu kiri 109% lalu roll -54 deg, lalu push-in x40 ke wajah dan menembus pupil mata (f1251-1336) |
| 12 | 1343-1529 | 6.23 | CU jendela -> WS kabin -> MS -> CU | eye | kabin teal 'otak' | Jendela bundar (pupil) berisi Eddie jauh; kamera mundur 0,2x menyingkap kabin; operator telegraf (ikat kepala hijau) mengetuk kunci; kamera push-in 2,8x; ia lemas saat jendela menjadi debu (f1494-1500) |
| 13 | 1538-1621 | 2.80 | WS -> push ke jendela | eye | kabin, malam | Kabin kosong malam biru, sinar bulan dari jendela membentuk kerucut di meja/lantai; pull-out 0,39x lalu push-in 3x ke jendela |
| 14 | 1627-1681 | 1.83 | WS/MS | eye | jalan, malam biru, 'FIRST BANK' | Eddie (besar, kanan) bicara, penantang kecil di kiri berdiri; kilatan kecil f1650 |

Statistik durasi shot (14 shot, tidak termasuk transisi): median 4,58 dtk, rata-rata 3,86, min 0,60 (shot 5, 6), maks 7,70 (shot 11); 21,4% < 1 dtk; 28,6% < 2 dtk. Urutan: 0,8 - 4,8 - 2,8 - 5,0 - 0,6 - 0,6 - 5,8 - 4,4 - 5,3 - 5,4 - 7,7 - 6,2 - 2,8 - 1,8. Sepertiga awal (shot 1-5) rata-rata 2,79 dtk, tengah (6-10) 4,31, akhir (11-14) 4,64. Pola: pembuka pendek-panjang, SATU ledakan potongan cepat (2 shot x 0,6 dtk) tepat di momen "menarik pistol", lalu shot panjang 4-8 dtk; penutup (2,8 dan 1,8 dtk) memendek hanya untuk payoff. Satu batas shot tiap 4,3 dtk.

## B. KAMERA

Segmen gerak otomatis dari kurva per frame ('drift/diam' = gerak < 3% total; puncak = kecepatan maksimum, zoom dalam 100 x ln/dtk, pan/tilt %/dtk). Kurva penuh di JSON.
| shot | frame | detik | gerak | zoom total | pan x % | tilt y % | roll deg | puncak | easing |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-23 | 0.00-0.80 | drift/diam | x1.03 | +0 | -0 | +0.0 | 22 | - |
| 2 | 26-44 | 0.87-1.50 | push-in | x1.92 | +14 | +12 | -13.1 | 186 | ease-in-out |
| 2 | 45-56 | 1.50-1.90 | pull-out | x0.70 | +10 | +4 | -1.1 | 120 | ease-in-out |
| 2 | 57-62 | 1.90-2.10 | push-in | x1.10 | +5 | +1 | +0.1 | 55 | ease-in |
| 2 | 63-74 | 2.10-2.50 | pan kanan | x1.12 | +18 | +7 | -0.1 | 74 | ease-out |
| 2 | 75-112 | 2.50-3.77 | push-in | x3.86 | +5 | -9 | -0.1 | 327 | ease-out |
| 2 | 113-168 | 3.77-5.63 | pull-out | x0.08 | -58 | -2 | -4.0 | 219 | ease-in-out |
| 3 | 169-178 | 5.63-5.97 | pull-out | x0.88 | -0 | +1 | -0.5 | 72 | ease-out |
| 3 | 179-193 | 5.97-6.47 | drift/diam | x1.00 | +0 | +0 | -0.1 |  | - |
| 3 | 194-251 | 6.47-8.40 | push-in | x2.11 | +23 | -2 | -0.5 | 73 | ease-in-out |
| 4 | 257-271 | 8.57-9.07 | drift/diam | x1.01 | +0 | +0 | -0.0 |  | - |
| 4 | 272-323 | 9.07-10.80 | pull-out | x0.46 | +3 | +31 | -2.6 | 104 | ease-in-out |
| 4 | 324-343 | 10.80-11.47 | push-in | x1.03 | -0 | +0 | +0.3 | 6 | ease-in-out |
| 4 | 344-369 | 11.47-12.33 | drift/diam | x1.01 | -0 | +0 | +0.1 |  | - |
| 4 | 370-384 | 12.33-12.83 | pull-out | x0.94 | +3 | -1 | -1.5 | 20 | ease-in |
| 4 | 385-396 | 12.83-13.23 | pan kanan | x0.98 | +3 | -1 | -1.4 | 11 | ease-out |
| 4 | 397-407 | 13.23-13.60 | drift/diam | x1.00 | +0 | -0 | -0.1 |  | - |
| 5 | 413-430 | 13.77-14.37 | push-in | x1.40 | +18 | +10 | +7.4 | 106 | ease-in-out |
| 6 | 434-446 | 14.47-14.90 | push-in | x1.07 | +2 | -2 | -0.3 | 42 | ease-out |
| 7 | 455-497 | 15.17-16.60 | pull-out | x0.40 | +15 | +5 | -2.7 | 258 | ease-out |
| 7 | 498-505 | 16.60-16.87 | pan kanan | x1.02 | +4 | -1 | +0.2 | 22 | ease-in-out |
| 7 | 506-522 | 16.87-17.43 | pull-out | x0.90 | -5 | -0 | +3.8 | 20 | linear |
| 7 | 523-540 | 17.43-18.03 | pan kiri | x0.95 | -7 | -2 | +1.5 | 15 | ease-out |
| 7 | 541-553 | 18.03-18.47 | roll (konten CW) | x0.98 | +1 | -0 | +2.6 | 7 | linear |
| 7 | 554-565 | 18.47-18.87 | drift/diam | x0.98 | -0 | +0 | +1.3 | 5 | - |
| 7 | 566-575 | 18.87-19.20 | push-in | x1.07 | +0 | -2 | -0.3 | 29 | ease-in-out |
| 7 | 576-582 | 19.20-19.43 | tilt-down | x0.98 | +6 | -7 | -0.3 | 34 | linear |
| 7 | 588-597 | 19.60-19.93 | tilt-down | x0.96 | +16 | -18 | -0.9 | 60 | ease-in-out |
| 7 | 598-610 | 19.93-20.37 | push-in | x1.10 | +2 | -3 | -4.2 | 44 | ease-out |
| 7 | 611-618 | 20.37-20.63 | drift/diam | x1.01 | +2 | -0 | +0.7 | 7 | - |
| 7 | 619-628 | 20.63-20.97 | push-in | x1.08 | +4 | -1 | +0.2 | 34 | ease-in |
| 8 | 634-729 | 21.13-24.33 | pan kanan | x0.75 | +97 | -0 | -7.2 | 57 | ease-in |
| 8 | 730-754 | 24.33-25.17 | pull-out | x0.81 | +10 | -0 | -0.7 | 39 | ease-out |
| 8 | 755-765 | 25.17-25.53 | drift/diam | x1.00 | +0 | +0 | -0.0 |  | - |
| 9 | 779-785 | 25.97-26.20 | drift/diam | x0.99 | -1 | +0 | +0.4 | 4 | - |
| 9 | 786-824 | 26.20-27.50 | pan kiri | x0.81 | -53 | +3 | -6.3 | 67 | ease-in-out |
| 9 | 825-855 | 27.50-28.53 | pan kanan | x0.98 | +22 | -6 | -3.1 | 31 | ease-in-out |
| 9 | 856-926 | 28.53-30.90 | push-in | x1.41 | +27 | -12 | -10.2 | 22 | ease-in-out |
| 9 | 927-932 | 30.90-31.10 | drift/diam | x1.00 | -0 | +0 | -0.1 |  | - |
| 10 | 937-949 | 31.23-31.67 | drift/diam | x1.01 | -0 | +0 | +0.3 |  | - |
| 10 | 950-1077 | 31.67-35.93 | push-in | x1.84 | -1 | -24 | +0.8 | 53 | ease-in |
| 10 | 1078-1099 | 35.93-36.67 | drift/diam | x1.00 | +0 | -0 | +0.8 |  | - |
| 11 | 1111-1138 | 37.03-37.97 | pan kanan | x0.85 | +91 | +10 | -12.1 | 215 | ease-in-out |
| 11 | 1139-1148 | 37.97-38.30 | drift/diam | x1.02 | -0 | -0 | +0.0 | 8 | - |
| 11 | 1149-1184 | 38.30-39.50 | pan kiri | x0.85 | -109 | -1 | +13.7 | 164 | ease-in-out |
| 11 | 1185-1193 | 39.50-39.80 | drift/diam | x1.00 | +1 | -0 | -0.8 | 4 | - |
| 11 | 1194-1204 | 39.80-40.17 | drift/diam | x1.01 | +0 | -0 | -0.2 |  | - |
| 11 | 1205-1229 | 40.17-41.00 | pull-out | x0.45 | +37 | +14 | -54.4 | 158 | ease-out |
| 11 | 1230-1250 | 41.00-41.70 | drift/diam | x1.00 | +0 | -0 | +0.1 |  | - |
| 11 | 1251-1336 | 41.70-44.57 | push-in | x41.67 | -71 | +3 | +38.0 | 382 | ease-in |
| 12 | 1343-1349 | 44.77-45.00 | drift/diam | x1.02 | -0 | -0 | -0.0 | 13 | - |
| 12 | 1350-1387 | 45.00-46.27 | pull-out | x0.20 | -9 | -13 | -0.2 | 220 | ease-in-out |
| 12 | 1388-1401 | 46.27-46.73 | drift/diam | x1.00 | -0 | -0 | -0.0 |  | - |
| 12 | 1402-1429 | 46.73-47.67 | push-in | x2.84 | +26 | -7 | +0.6 | 201 | ease-in-out |
| 12 | 1430-1445 | 47.67-48.20 | drift/diam | x1.00 | -0 | -0 | +0.1 |  | - |
| 12 | 1446-1457 | 48.20-48.60 | push-in | x1.11 | -5 | -2 | -1.2 | 36 | ease-in-out |
| 12 | 1458-1465 | 48.60-48.87 | pan kiri | x1.00 | -4 | -1 | -1.2 | 21 | ease-out |
| 12 | 1466-1486 | 48.87-49.57 | drift/diam | x1.00 | +0 | -0 | +0.1 |  | - |
| 12 | 1487-1500 | 49.57-50.03 | pull-out | x0.88 | +0 | +3 | +1.9 | 48 | ease-in-out |
| 12 | 1501-1529 | 50.03-51.00 | drift/diam | x1.00 | -0 | -0 | -0.1 |  | - |
| 13 | 1538-1569 | 51.27-52.33 | pull-out | x0.39 | -15 | +5 | +1.6 | 154 | ease-out |
| 13 | 1570-1579 | 52.33-52.67 | drift/diam | x1.00 | -0 | -0 | +0.0 |  | - |
| 13 | 1580-1606 | 52.67-53.57 | push-in | x2.98 | +9 | +1 | +2.6 | 213 | ease-in-out |
| 13 | 1607-1621 | 53.57-54.07 | drift/diam | x1.02 | -0 | +0 | +0.0 |  | - |
| 14 | 1627-1632 | 54.23-54.43 | tilt-up | x0.84 | +7 | +7 | +0.4 | 45 | ease-out |
| 14 | 1633-1681 | 54.43-56.07 | drift/diam | x1.01 | -0 | +0 | +0.3 |  | - |

### Bentuk easing (fit cubic-bezier CSS; RMS 0,004-0,016)
- Push-in sedang/dialog: f194-251 (x2,11, 58 f) bezier(0.4,0,0.5,1); f272-323 (x0,46 tilt-up pull-out) (0.4,0.1,0.3,1); f1402-1429 (0.4,0,0.5,1); f1580-1606 (x2,98, 27 f) (0.5,0,0.6,1); f856-926 (x1,41, 71 f) (0.7,0.5,0.7,0.9). Puncak 0,5-0,7 ln/dtk di 40-60% durasi. => ease-in-out simetris.
- Pull-out dramatis: f1350-1387 (x0,20, 38 f) (0.4,-0.1,0.6,1.0): mulai lambat (progres 6% di 25% waktu), puncak 2,2 ln/dtk di 40-60%; f1538-1569 (x0,39, 32 f) (0.3,0.4,0.4,1.0) = ease-out; f113-168 (x0,08, 56 f) (0.4,0.1,0.2,0.4) = hampir linear 1,0-2,0 ln/dtk.
- Dorongan peluru: f75-112 (x3,86, 38 f): progres 57% / 98% / 99% pada 25 / 50 / 75% waktu, puncak 3,0 ln/dtk di sepertiga kedua = ease-out sangat kuat, bezier (0.5,0.8,0.0,1.0).
- Zoom ke pupil f1251-1336 (x40+, 86 f): ease-in eksponensial (0.24 -> 0.8 -> 0.63 -> 0.31 -> 2.2 -> 3.8 ln/dtk); setara p(t) = t^3.5 pada skala-log, berakhir tepat saat pupil hitam memenuhi layar.
- Whip pan saloon f1111-1138 (91% lebar, 28 f) (0.4,0,0.4,1.1) dan f1149-1184 (-109%, 36 f) (0.5,0.1,0.6,1.1): puncak 164-215 %/dtk, overshoot kecil 3-10%.
- Tracking pan di depan saloon f634-729 (97% lebar, 96 f = 3,2 dtk): kecepatan makin besar (ease-in, bezier (0,0,0.7,0.4)); kamera mengikuti langkah Eddie sehingga Eddie hampir diam di layar, latar (tiang, toko) bergeser (parallax).
- Rumus tiru: p(t) = cubic-bezier(0.4, 0, 0.5, 1) default; (0.5, 0.8, 0, 1) untuk dorongan cepat; (1, 0.4, 0.7, 0.2) untuk menembus mata/lubang.

### Hitungan
- % waktu (frame terestimasi): diam (< 2,5 %/dtk) 20,3%; hanyut lambat 2,5-12 %/dtk 22,5%; sedang 12-40 %/dtk 26,1%; cepat > 40 %/dtk 31,1%.
- Arah dominan: push-in 36,1%, pull-out 22,5%, pan/tilt 21,1%, diam 17-20%.
- Zoom total tipikal: push dialog 1,2-2,1x (1-2 dtk); dorongan dramatis 2,8-3,9x (0,9-1,3 dtk) dan x40+ (2,9 dtk, menembus mata); pull-out 0,2-0,46x (1,0-1,7 dtk).
- Kecepatan puncak: zoom 2,0-3,8 ln/dtk (f75-112 3,3; f1251-1336 3,8; f455-497 2,6; f1350-1387 2,2; f1580-1606 2,1); pan 160-215 %/dtk (f1111-1138, f1149-1184); tracking 57 %/dtk (f634-729).
- Roll: Dutch -13 deg saat peluru lepas (f26-44), +14 deg (f1149-1184), -54 deg dalam 25 frame saat kamera berputar di meja poker (f1205-1229, dengan pull-out x0,45), +38 deg bersamaan zoom pupil (f1251-1336); selain itu roll < 3 deg. Roll rms 13 deg/dtk, maks 151 deg/dtk.
- Shake: tidak ada; jitter HF 0,04-0,1 %/frame di shot tenang (9, 10, 13); kilatan senapan/jatuh tidak mengguncang layar.
- Kamera diam penuh: shot 10 f1078-1099 (22 f), shot 8 f755-765, shot 4 f344-369 dan f397-407 (total 2,8 dtk Eddie MS tanpa gerak), shot 13 f1570-1579 dan f1607-1621, shot 14 f1633-1681 (1,6 dtk). Shot dialog Eddie sengaja statis: kontras dengan kamera heboh saat penantang.

## C. AKSI / ANIMASI KARAKTER

Catatan: angka mikro-animasi (frame) adalah perkiraan visual dari strip frame berurutan (+-30%); angka kamera/cahaya/transisi terukur.

Karakter: kepala bulat (penantang putih dengan topi hitam, Eddie putih bermisai dengan topi krem), mata titik/lingkaran, tubuh stik (kaki sangat panjang, tipis), kostum 2D bergaris hitam tebal di dunia 3D. Lip-sync: ada pada karakter yang bicara di adegan (penantang berteriak f0-18 dan f1176-1200; Eddie 'After you' f384-402, kabin f1640-1681): mulut buka-tutup tiap ~4-6 frame. Narasi lain suara luar.

Persen diam: frame tanpa gerak sama sekali (selisih piksel < 0,004) 11,9% (1,9% di video 13); runs >= 6 frame: f183-194 (12), f318-323 (6), f1234-1248 (15), f1392-1399 (8), f1466-1471, f1473-1487 (15), f1505-1527 (23), f1568-1580 (13), f1609-1614, f1632-1648, f1676-1681. Proporsi frame statis (residu < 0,002) per shot: shot 4 = 32%, 12 = 28%, 13 = 26%, 10 = 25%, 14 = 25%, 3 = 22%, 1 = 21%, shot 5/6/8 = 0%.

Walk cycle (shot 8, Eddie berjalan f634-729): puncak autokorelasi residu gerak tiap 5,3 frame (lag 5, 11, 16, 21) = 1 langkah kaki ~5-6 f, 1 stride (kiri+kanan) ~11 f (~2,7 langkah/dtk), badan naik-turun tiap langkah; kamera ikut sehingga Eddie diam di layar.

### Adegan per detik (aksi -> kata)
| shot / frame | detik | aksi | catatan animasi | hubungan dg narasi |
|---|---|---|---|---|
| 1 / 0-19 | 0,0-0,63 | Penantang membidik senapan, mulut terbuka berteriak (f6-19), kaki tegak | Tubuh diam, hanya mulut dan sedikit goyang | "The fastest gun" f0-18 |
| 1 / 20-23 | 0,67-0,77 | Senapan menyalak: laras menyentak ke atas (3 f), kilatan oranye, debu bokeh bulat melayang | Hentakan balik (overshoot) lalu turun; tint oranye ~40% layar 4 f | Tembakan +2 f setelah "gun" f18 |
| 2 / 26-44 | 0,87-1,5 | Kamera ikut peluru keluar laras, whip blur f33-36 (Laplacian turun 440 -> 257), garis kecepatan putih panjang ~18% lebar, kilau bintang f36 | Peluru oranye-tembaga mengecil/memanjang; latar mengalir (parallax) | "West" f28-38 tepat saat keluar |
| 2 / 45-112 | 1,5-3,77 | Peluru melayang ke arah Eddie jauh (f63-80), kamera push-in 3,9x ke Eddie (f75-112) | Peluru melambat hingga hampir diam di dekat Eddie (f90-126 geser < 1 %/dtk) | "had one rule... Never" f40-80, tiba di "draw" f80 |
| 2 / 80-126 | 2,7-4,2 | Eddie (cemberut, misai) tegak diam; kamera menyapu ke pinggang/sarung pistol; peluru kecil mengambang di kiri | Eddie nyaris diam (hanya kedip) | "draw first. Imagine you're" |
| 2 / 126-168 | 4,2-5,6 | Pull-out ke jalan; Eddie mengecil jadi titik | Tilt pelan 3 f | "standing in the street at noon" |
| 3 / 169-178 | 5,63-5,97 | Penantang jatuh masuk dari kiri-atas dan memantul (f170-173) lalu berdiri; goyang kaki | Masuk 4 f, pantul 3 f | "staring" f169 = bersamaan |
| 3 / 179-251 | 5,97-8,4 | Penantang menyilangkan kaki, menengok; Eddie jauh diam; semak berguling (f210-225); kamera push + pan kanan | Mikro-gerak kepala 1-2%/dtk | "down a guy everyone calls Slow Eddie" f174-240 |
| 4 / 257-271 | 8,57-9,07 | CU sabuk dan sarung Eddie (hampir tak bergerak) | Diam, gesper berkilat | "His hands are at his sides" f252-290 |
| 4 / 272-323 | 9,07-10,8 | Kamera tilt-up ke wajah: topi, misai, batang korek di mulut | Batang korek bergerak naik-turun ~1 siklus | "He hasn't even looked" f288-300 |
| 4 / 324-407 | 10,8-13,6 | Eddie MS, mata setengah tertutup, mengangguk (f354-360), "After you" (f384-402) mulut bergerak | Kedip f296, 330; kepala miring 2-3 deg; kaki tetap | "at his gun. And he just nods at you and says, After you" f306-402 = bersamaan |
| 5 / 413-430 | 13,77-14,37 | Penantang meraih pistol: antisipasi lengan ke belakang (f413-416), tangan ke depan (f417-424), mata jadi bintang kuning (f421-429), api emas vertikal | Pose-to-pose cepat 3 f/pose; garis api emas 15-20 batang naik | "So you grab your gun" f408-432 |
| 6 / 434-451 | 14,47-15,03 | CU pistol keluar sarung, cincin kilatan elips + percikan | Cincin 25% lebar muncul f434, hilang f441 | "faster" f438-450 |
| 7 / 455-504 | 15,17-16,8 | Penantang melesat (kaki melebar), mata putih besar + keringat terbang (f462-498), kerikil memantul, api emas tiap kaki | Secondary: butir keringat 2-3 buah, pita api | "than you've ever moved in your life" f452-498 |
| 7 / 504-523 | 16,8-17,4 | Topi terbang naik (f504-512), badan condong 90 deg dalam ~14 f, pistol jatuh (f507-512), membentur tanah f519-523, memantul | Squash: badan menekuk saat benturan; topi lepas di kiri-atas; pantulan kecil setelah benturan | "yet you're face down" f504-523, jatuh PERSIS di "yet" f504-510 |
| 7 / 524-565 | 17,4-18,9 | Meluncur 20 f dengan awan debu coklat (3 gumpal), tahan diam ~1,5 dtk, semak kecil | Debu mekar 6 f lalu tipis | "in the dirt before it clears the holster" f528-570 |
| 7 / 566-628 | 18,9-20,9 | Kamera dolly-in ke wajah berpasir; mata melebar 'bulat' (f598); tangan menunjuk dagu; mata jadi spiral/X dan gigi bergetar (f606-628) | Ekspresi berubah tiap 8-12 f | "How is that possible?" f589-624 |
| 8 / 634-765 | 21,1-25,5 | Eddie berjalan, cemberut; orang kecil berbir di belakangnya; berhenti di pintu | Siklus langkah ~5,3 f/langkah; lengan bergoyang; tahan di f755-765 | "Eddie isn't even fast. He'd lose a race to a guy carrying two beers" f636-760 |
| 9 / 774-860 | 25,8-28,7 | Tiga penunggang kuda masuk (debu senja), duel | Kuda berderap, debu oranye | "But men from three states ride in to duel him" f764-840 |
| 9 / 860-932 | 28,7-31,1 | Lima penantang jatuh tengkurap berturutan, di tanah berdebu | Setiap jatuh: sama (badan 90 deg dalam ~12 f, debu bulat) | "every one of them goes down the exact same way" f846-930 |
| 10 / 937-1049 | 31,2-35,0 | Penantang lidah menjulur, tangan di pinggul; Eddie menatap ke bawah | Mata penantang berputar; Eddie diam | "The only weird thing anyone notices is that Eddie never looks at your face" f936-1044 |
| 10 / 1050-1077 | 35,0-35,9 | Penantang berkeringat, mata lebar; kamera push-in 1,84x | Tetes keringat; alis naik | "He just stares at your hand" f1050-1075 |
| 11 / 1106-1170 | 36,9-39,0 | Penantang makan sup; ponsel meluncur di meja dan jatuh | Ponsel meluncur dan berkilau (f1134-1170) | "Think about the last time your phone slid off a table" f1106-1170 |
| 11 / 1176-1200 | 39,2-40,0 | Penantang menangkap ponsel, mulut terbuka ('You caught it') | Lengan menyambar 6 f | "You caught it before you even realized it was falling" f1176-1250: gerak +6 f setelah kata |
| 11 / 1251-1336 | 41,7-44,6 | Wajah membesar (alis, kacamata/mata lingkaran), pupil menjadi target, hitam memenuhi layar | Mata berubah dari bulat ke lingkaran konsentris f1316-1330 | "Your body just did." f1296-1332 |
| 12 / 1343-1529 | 44,8-51,0 | Operator telegraf (ikat kepala hijau) duduk, memandang jendela, mengetuk kunci (f1436-1470), kepala miring (f1422), lemas f1494-1500 saat jendela menjadi debu | Ketukan 4-6 f/siklus; kepala miring 20 deg | "you had to decide the exact moment to draw. And that tiny decision slowed your hand down" f1370-1500 |
| 13 / 1538-1621 | 51,3-54,1 | Kabin kosong, sinar bulan, jendela menunjukkan merah kecil bergerak | Hanya cahaya | "Eddie never decides anything. He just waits for your hand to twitch" f1536-1620 |
| 14 / 1627-1681 | 54,2-56,0 | Eddie bicara (mulut), penantang berdiri | Kilatan kecil f1650 | "and lets his body react on its own" f1626-1680 |

Ringkas animasi: antisipasi jelas (lengan ke belakang f413-416, laras sentak balik f20-23), overshoot pada jatuh (pantul benturan f519-523), squash saat benturan, secondary motion: topi terbang, keringat, debu, garis api, batang korek; gerak massa: 3 kuda + 5 penantang jatuh serempak dengan pola sama (komik repetitif). Lip-sync ada hanya saat karakter berbicara di dalam adegan. Gestur: penantang ekspresif berlebihan (mata bintang, spiral, lidah keluar), Eddie nyaris tanpa gestur (kontras 'tenang vs heboh' = inti cerita).

Hubungan aksi-narasi: aksi bersamaan atau +-6 frame dengan kata kunci (tembakan +2 f setelah "gun"; peluru tiba di "draw"; jatuh pada "yet"; transisi tengah +-6 f). Aksi menyusul kata hanya di tangkapan ponsel (+6 f). Jeda: karakter tidak bergerak sepanjang kalimat hanya di shot Eddie (shot 4: 2,8 dtk, shot 10 sebagian) dan kabin kosong (shot 13).

## D. CAHAYA & WARNA

Kolom: lum rata-rata; p5/p50/p95; % piksel > 0,8 (rata-rata / maks); % piksel > 0,5 (rata-rata / maks); rasio top-10%:bawah-50%; rasio sorot:latar; luas sorot % layar; tengah:pojok; R/B di sorot / di bayangan.
| shot | lum | p5/p50/p95 | >0,8 | >0,5 | top10:bot50 | sorot:latar | luas sorot | tengah:pojok | R/B sorot | R/B bayang |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.566 | 0.17/0.59/0.83 | 6.2% / 6.7% | 70% / 73% | 2.0 | 1.40 | 28.6% | 1.23 | 1.07 | 0.86 |
| 2 | 0.531 | 0.20/0.56/0.77 | 3.3% / 8.0% | 61% / 82% | 2.2 | 1.56 | 39.2% | 1.13 | 1.35 | 0.73 |
| 3 | 0.622 | 0.27/0.65/0.82 | 7.4% / 9.5% | 81% / 84% | 1.7 | 1.39 | 57.9% | 1.18 | 1.11 | 0.59 |
| 4 | 0.494 | 0.18/0.48/0.87 | 7.4% / 13.6% | 48% / 53% | 2.6 | 1.47 | 17.9% | 0.95 | 1.15 | 0.67 |
| 5 | 0.554 | 0.20/0.57/0.89 | 10.2% / 13.2% | 60% / 63% | 2.3 | 1.47 | 16.5% | 1.03 | 1.25 | 0.66 |
| 6 | 0.493 | 0.19/0.47/0.77 | 3.2% / 6.1% | 48% / 52% | 2.7 | 1.74 | 30.8% | 0.81 | 1.55 | 1.79 |
| 7 | 0.590 | 0.23/0.63/0.87 | 9.5% / 21.6% | 73% / 82% | 2.0 | 1.38 | 31.3% | 1.13 | 1.32 | 0.98 |
| 8 | 0.426 | 0.15/0.40/0.79 | 4.7% / 6.6% | 39% / 44% | 3.1 | 1.57 | 12.6% | 0.95 | 1.37 | 1.67 |
| 9 | 0.465 | 0.17/0.47/0.73 | 2.0% / 3.4% | 48% / 64% | 2.4 | 1.57 | 19.3% | 1.25 | 2.04 | 0.96 |
| 10 | 0.427 | 0.14/0.42/0.82 | 7.1% / 13.5% | 37% / 40% | 3.2 | 1.69 | 4.4% | 1.10 | 1.62 | 1.28 |
| 11 | 0.283 | 0.08/0.22/0.85 | 12.2% / 67.5% | 17% / 78% | 6.9 | 3.13 | 7.0% | 2.07 | 1.31 | 1.82 |
| 12 | 0.358 | 0.10/0.29/0.84 | 8.9% / 18.4% | 25% / 58% | 4.8 | 2.37 | 10.2% | 1.65 | 1.28 | 1.37 |
| 13 | 0.219 | 0.04/0.16/0.60 | 0.7% / 1.0% | 11% / 20% | 7.0 | 3.07 | 5.0% | 2.71 | 0.85 | 0.27 |
| 14 | 0.238 | 0.06/0.18/0.49 | 3.0% / 3.4% | 5% / 10% | 5.9 | 3.05 | 2.1% | 1.22 | 1.35 | 0.48 |

Ringkasan global (1682 frame): lum rata-rata 0,432; frame < 0,25 = 13,7%; 0,25-0,5 = 57,8%; > 0,5 = 28,5%. Rata-rata p5/p50/p95 = 0,15 / 0,42 / 0,80. Piksel > 0,8: rata-rata 6,7%, maks 67,5% (f1325-1336, wajah krem memenuhi layar); > 0,5: rata-rata 41,6%, maks 84,6%. Rasio sorot:latar rata-rata 2,0:1 (33% frame >= 2:1, 17,1% >= 3:1); top-10%:bawah-50% rata-rata 3,7:1. Piksel < 0,1 rata-rata 6,3%. Luas sorot rata-rata 18,4%. Vinyet tengah:pojok 1,46. Saturasi rata-rata 0,48.

Pembacaan per fase:
- Siang (shot 1-7, f0-628): lum 0,49-0,62, sorot 16-58% layar (langit/pasir terang = area besar), rasio 1,4-1,7:1, p5 0,18-0,27 (bayangan tidak pernah hitam). Matahari tinggi dari kanan-atas/samping (di shot 3 bayangan karakter jatuh ke bawah-kiri; perkiraan visual): bayangan biru, tepi tegas, pendek-sedang; pasir kuning hangat (R/B 1,1-1,35) vs langit biru dingin; bayangan R/B 0,6-1,0 (biru). Debu bokeh dan tint oranye hanya saat kilatan senapan (f20-23).
- Senja emas (shot 9, f774-932): lum 0,465, sorot R/B 2,04 (jingga kuat), bayangan 0,96; matahari DI BELAKANG subjek (kontra-jour, rendah di horizon kiri): siluet kuda/penunggang, bayangan sangat panjang ke arah kamera dan kanan-bawah (>2x tinggi tubuh) berwarna biru-ungu, kabut debu oranye + bloom besar di horizon (~15% layar), kilau bintang di topi/kuda. Ini satu-satunya shot dengan cahaya terarah jelas (belakang + rim).
- Sore hangat (shot 10, f937-1099): lum 0,43, p95 0,83, sorot kecil 4,4% layar (wajah), rasio 1,7:1; bayangan biru ke kiri-bawah; sorot R/B 1,62.
- Saloon (shot 11, f1106-1336): lum 0,283, dark 20%, rasio 3,1:1, luas sorot 7%; lampu gantung/tungku hangat jingga di kanan-atas (cahaya samping-atas), ruang ungu gelap di tepi (vinyet tengah:pojok 2,07), p5 0,08.
- Kabin teal (shot 12): lum 0,36, rasio 2,4:1, sorot 10% (jendela terang + lampu minyak hangat); hijau-teal dingin vs jingga hangat (R/B sorot 1,28, bayang 1,37).
- Kabin biru malam (shot 13, f1538-1621): lum 0,219, p95 0,60, 37% piksel < 0,1, rasio 3,1:1, sorot 5% layar; sinar bulan: pilar cyan-putih dari jendela bundar kiri turun hampir vertikal (<= 10 deg dari vertikal) ke meja, lebar ~15-20% layar, panjang ~45% tinggi, tembus-pandang (volumetrik), plus 2 bercak jendela di lantai bawah (f1545-1580) (perkiraan visual); bayangan biru-navy R/B 0,27; saturasi 0,71.
- Jalan malam (shot 14): lum 0,24, 28% < 0,1, rasio 3,1:1, sorot 2% layar (wajah Eddie kanan), bulan biru + jendela oranye samar di 'FIRST BANK'.

Perbandingan dengan ideal (lum 0,10-0,20, sorot 5-12%, rasio >= 6:1, >= 50% piksel < 0,1, vinyet >= 2): paruh pertama video 2-3x lebih terang dan rasio 1,4-1,7:1; baru shot 11-14 mendekati (lum 0,22-0,28, rasio 3,0-3,1:1, 20-37% piksel < 0,1, vinyet 1,2-2,7). Yang membuat shot 13 terasa fokus secara kuantitatif: lum 0,22 (< setengah rata-rata video), p95/p50 = 3,6, sorot 5% layar dengan rasio 3,1:1, satu warna dominan biru (R/B 0,27) dengan satu bercak terang hangat-dingin, dan kerucut cahaya terarah.

Bloom/glow: kilatan senapan f20-23 (glow oranye ~40% layar); gesper/cincin kilatan f434-441 (elips 25% lebar); matahari senja (~15% layar); layar ponsel dan lampu saloon kecil (~4-6% lebar); jendela bulat kabin (glow ~10%). Tidak ada kabut berat kecuali debu senja.

## E. EFEK & GRAFIS

- Subtitle: 156 pergantian (2,78 /dtk), median 10 f (0,33 dtk) per teks, p10-p90 = 5-18 f; 1-3 kata (median 2; lebar median 21% layar). Posisi tengah, pusat y = 70,4% tinggi (~900 px dari 1280), font sans geometris ExtraBold ~48 px (tinggi kapital ~34 px), putih + outline hitam ~4 px + bayangan ringan, huruf campur, tanda baca ikut. Pergantian instan (hard swap), tanpa animasi masuk, tanpa penekanan warna/ukuran pada kata kunci. Ada di 99,8% frame.
- Kartu judul/teks: tidak ada; teks dunia: PHOTOGRAPHS (toko), FIRST BANK, BEER, TELEGRAM, poster 'THINK BEFORE YOU DRAW' di kabin.
- Partikel/FX 2D bergaris: peluru + garis kecepatan putih, kilatan senapan, garis api emas vertikal (f418-505), cincin kilatan (f434-441), keringat, kerikil, debu coklat (f527-545), bintang di mata, spiral di mata, uap/debu senja, hujan debu bokeh (f20-24), sinar bulan volumetrik (shot 13).
- Retakan: tidak ada. Flash putih transisi: tidak ada; whip blur f33-36 (3 frame, Laplacian turun 40%) dan radial blur peluru.
- Getar layar: tidak ada.
- Color grading: siang = biru langit + kuning pasir (komplementer), senja = jingga-ungu, saloon = coklat-ungu gelap + jingga, kabin = teal + jingga, malam = biru kobalt; saturasi naik dari 0,36-0,48 (siang) ke 0,67-0,71 (malam). Tidak ada grain.
- DOF/blur: latar toko di shot 8 dan 10 agak lunak (tepi lunak, bukan DOF kuat); foreground tiang di shot 8 kabur; sebagian besar tajam (Laplacian 600-1500; 400 di kabin malam, 636 di shot 2).
- Motion blur: hampir tidak ada; hanya f33-36 (whip peluru, ~15-25 px) dan f431-433 (wipe).

## F. RESEP (aturan berangka)

1. Pembuka: aksi pemicu (tembakan) di 0,67 dtk, kilatan 4 frame dengan tint oranye 40% layar + dissolve 2 f, lalu kamera langsung "ikut peluru" (f26-112) dengan ease-out kuat bezier(0.5,0.8,0,1): x3,9 dalam 38 f.
2. Ikut benda cepat: kamera menempel pada benda, latar mengalir (parallax), garis kecepatan putih ~18% lebar, whip blur hanya 3 frame (f33-36); roll -13 deg di awal.
3. Setelah push-in 3-4x, lakukan pull-out ke ruang kosong x0,08 dalam 56 f (kecepatan 1-2 ln/dtk, hampir linear) untuk menunjukkan jarak; letakkan target kecil di titik tengah.
4. Match cut latar: hard cut 1 frame hanya bila horizon dan jalan identik (f169), subjek baru masuk dari luar layar dalam 4 f dengan pantulan 3 f.
5. Dissolve zoom: skala x10 dalam 5 f dengan sumbu vertikal subjek sama (f252-256); dissolve biasa 4-8 f (median 5 f), mulai pada kata kunci (kata baru di tengah transisi +-3 f).
6. Foreground wipe: torso karakter membesar dan melewati kamera dalam 3 f (f431-433), sambung ke CU benda (pistol) lalu wipe kedua 3 f kembali ke MS.
7. Shot subjek tenang (musuh) = statis: MS tahan 2,8 dtk, kamera drift <= 3 %/dtk, karakter hanya kedip jarang, kepala miring 2-3 deg, bicara dengan mulut; kontraskan dengan subjek heboh (garis api emas, mata bintang, jatuh 90 deg dalam ~14 f + pantulan kecil + debu).
8. Burst potong cepat di klimaks: 2 shot x 0,6 dtk (18 f) + wipe 3 f, lalu shot panjang 5,8 dtk; jangan pendekkan shot terus-menerus.
9. Jatuh: antisipasi 3 f, topi terbang naik 8 f, benturan di f+13..17, pantul + awan debu 3 gumpal selama 20 f, tahan 1,5 dtk sebelum kamera dolly-in ke wajah (x1,07 -> ekspresi berubah tiap 8-12 f).
10. Adegan jalan (walk cycle): 5-6 frame per langkah (stride ~11 f), kamera tracking sejajar 97% lebar dalam 96 f dengan ease-in; subjek hampir diam di layar, latar bergeser.
11. Whip pan interior: 90-110% lebar dalam 28-36 frame, puncak 165-215 %/dtk, bezier(0.4,0,0.4,1.1) (overshoot kecil); disusul roll -54 deg dalam 25 f dengan pull-out x0,45.
12. Zoom menembus mata/jendela: ease-in eksponensial (progres 7% di 25% waktu, 32% di 75%), x40 dalam 86 f, berakhir pupil hitam memenuhi layar 4 f (lum turun 0,04/f), dissolve 6 f ke bundaran jendela; ulangi bundaran di akhir (f1622-1626) agar bentuknya berulang.
13. Cahaya fokus (tujuan kita; referensi shot 13): lum 0,20-0,24, 35-40% piksel < 0,1, satu pilar cahaya cyan-putih dari jendela bulat (lebar ~15-20% layar, ~45% tinggi, tembus-pandang, hampir vertikal) + bercak jendela di lantai, sorot 5% layar rasio >= 3:1 (target kita >= 6:1), satu warna dominan biru (R/B 0,27), bercak lantai berpola kisi.
14. Subtitle: 2,8 ganti/dtk, 1-3 kata, putih ExtraBold ~48 px + outline hitam 4 px, pusat y = 70,4%, tanpa animasi; kata berganti tepat pada aksi (+-3 f).
15. Penurunan cahaya sepanjang cerita: 0,55-0,62 (0-14 dtk) -> 0,42-0,49 (22-36 dtk) -> 0,22-0,28 (37-56 dtk); kegelapan menjadi pertanda masuk ke "pikiran" (kabin) dan simpul penjelasan.
