# 07. The Town Built Around a Button - analisa produksi

Sumber: 720x1280, 30 fps, 1965 frame (65.50 dtk), H.264 + AAC. Semua angka diukur pada SEMUA frame (tanpa subsampling) dari thumbnail 180x320 (cahaya/histogram) dan 360x640 (kamera: LK optical-flow 300 titik + RANSAC similarity). Frame dihitung dari 0. Data mentah per frame: `07-the-town-built-around-a-button.json`.

**Premis visual**: animasi 3D bergaya toon (tokoh stick-figure berkepala bulat kacamata/topi, garis tepi hitam tipis, shading datar + lantai/dinding 3D), cerita "kota dibangun mengelilingi sebuah tombol". Satu narator (VO, tidak ada dialog bibir), subtitle 2-3 kata per kemunculan di y=70% layar. 13 shot, 12 transisi, **nol hard cut**: semua sambungan memakai dissolve pendek, match-cut bentuk bundar, atau foreground-wipe. Kamera hampir selalu bergerak (59%).

**Alur narasi (direkonstruksi dari subtitle yang dibaca tiap 0,5 dtk; jeda suara = celah energi audio <-30 dB selama >=4 frame)**:
0,0-3,3 "There's a button in the middle of town nobody's allowed to press." | jeda f98-104 | 3,5-9 "The town is built in perfect circles. Every house facing the center, the button under a glass case," | 9-12,3 "guards who never take their eyes ... around all of it" | jeda f357-362 | 12,4-17 "is a wall so tall nobody's seen the other side. At night, a glow comes from the other side" | 18-22 "every year it gets dimmer. But Gary's always noticed two things." | 23-26 "Under glass, there are 47 tiny scratches nobody can explain." | 27-31 "And the statue of the town's founders - a woman looks exactly like his mom." | 31-34 "So when his friends bet him five bucks to press ... He can't say no." | 34,5-38 "At three in the morning, guards swap shifts, about 30 seconds." | 38,5-42 "He lifts the glass, holds his breath, and presses it. Nothing happens. Just a tiny scratching sound." | 43-48 "But as he walks home, the glow over the wall is brighter than it's ever been." | 48,5-52 "The next morning Gary wakes up in the grass. The houses are gone, the guards are gone, and the whole town is standing in a field around the button, staring." | 55-58 "They've never seen it before. Around the button ... 47/48 scratches" | 60,5-65,5 "Then his mom steps out of the crowd and says: 'Nobody touches this. We'll build the town right here.'" (kutipan dari subtitle yang terbaca; kata persis bisa meleset 1-2 kata).
Kerapatan narasi: aktif bicara 88% frame; 16 celah suara >=4 frame.


## A. Shot & transisi

Deteksi: selisih histogram 8x8x8 (setengah-L1) + selisih piksel + rasio inlier LK pada tiap pasangan frame; kandidat (hist>0,10 atau inlier<0,45, dan puncak lokal) lalu semua diverifikasi dengan strip frame berurutan (step 1-2 frame). Hard cut sejati hanya yang histogramnya melonjak >0,3 dalam 1 frame dengan gambar dua sisi berbeda total.

### A1. Daftar transisi (per frame)

| # | frame (detik) | panjang | jenis | apa yang membuatnya mulus |
|---|---|---|---|---|
| 1 | 372-382 (12.40s) | 11 f (0.37s) | dissolve | penjaga minum (latar plaza biru) -> tangga di tembok biru; keduanya dominan biru, tangga vertikal |
| 2 | 477-488 (15.90s) | 12 f (0.40s) | dissolve | tangga/dinding biru -> dasar tembok malam biru; pola diagonal |
| 3 | 562-572 (18.73s) | 11 f (0.37s) | match-cut bentuk (cincin->jendela atap) | cincin cahaya bundar = bukaan jendela; balok kayu mengisi dari tepi |
| 4 | 697-705 (23.23s) | 9 f (0.30s) | match-cut bentuk (karpet bundar->tombol bundar) | lingkaran konsentris menutup layar |
| 5 | 818-825 (27.27s) | 8 f (0.27s) | dissolve | polisi -> patung; latar sama (langit biru + stadion) |
| 6 | 934-945 (31.13s) | 12 f (0.40s) | dissolve | patung/ibu -> teman; palet biru-hijau malam |
| 7 | 1151-1157 (38.37s) | 7 f (0.23s) | dissolve | rumah malam -> Gary di tugu; tilt-up bertemu tugu naik |
| 8 | 1291-1304 (43.03s) | 14 f (0.47s) | foreground-wipe (kepala+badan Gary) + zoom-through | kepala Gary menyapu keluar kiri-atas, zoom 11x/dtk, makro tombol muncul |
| 9 | 1338-1349 (44.60s) | 12 f (0.40s) | dissolve | kilau emas makro -> jalan senja; tone oranye->biru |
| 10 | 1455-1470 (48.50s) | 16 f (0.53s) | white-out dissolve (bloom) | dinding cahaya jadi putih -> hijau rumput; terang->terang |
| 11 | 1663-1670 (55.43s) | 8 f (0.27s) | dissolve | lingkaran kerumunan aerial -> kerumunan sejajar; sama-sama hijau |
| 12 | 1815-1825 (60.50s) | 11 f (0.37s) | dissolve | tombol makro -> tombol di rumput (objek sama) |

**Pola**: (1) tidak ada hard cut; satu-satunya lonjakan histogram 1 frame (f540, hist 0,13) terjadi di tengah gerak kontinu cincin (isi gambar sama sebelum/sesudah), bukan potongan. (2) Dissolve 7-16 frame (median 11 f = 0,37 dtk), linear mix kedua gambar, umumnya kamera masih bergerak di salah satu/kedua sisi (gerak menyamarkan campuran dua gambar). (3) Sambungan dibantu kesamaan: warna dominan (biru dingin -> biru dingin: #1,#2,#3,#6), bentuk bundar (#3 cincin langit -> jendela atap; #4 karpet bundar -> tombol bundar; #11 lingkaran manusia -> kerumunan), objek sama di posisi sama (#12 tombol), dan kecerahan (white-out #10 terang -> terang). (4) Waktu: dissolve dimulai 2-12 frame setelah celah suara pada #1 (+9), #2 (+2), #3 (+12), #6 (+2); sisanya di tengah kalimat (+27 s/d +89 f) tapi tepat pada kata benda kunci (mis. "glass," f697-705; "next morning" f1455-1470).
- Detail #8 (f1291-1304): bukan dissolve; kepala+badan merah Gary menyapu keluar kiri-atas layar (kamera masih push-in menembus wajahnya, zoom 8-11x/dtk, pan -102%/dtk, roll +18°/dtk) dan di belakangnya terbuka makro tombol. Ini satu-satunya "foreground-wipe/zoom-through".
- Detail #10 (f1455-1470): dinding cahaya naik ke putih (f1440-1465: luminans rata-rata 0,74, 92% piksel >0,5, 37% piksel >0,8 = frame paling terang di video) lalu rumput hijau muncul dari putih: bloom jadi penutup.

### A2. Tabel shot

| no | frame awal-akhir | dtk (mulai-akhir) | durasi | skala | sudut | subjek | lokasi |
|---|---|---|---|---|---|---|---|
| 1 | 0-371 | 0.00-12.40 | 12.40s | MS->WS->aerial->MS | eye->high(crane up)->eye | Polisi+Gary di tugu tombol; kota melingkar; polisi minum kopi | plaza tengah kota |
| 2 | 383-476 | 12.77-15.90 | 3.13s | WS->MS | low (mendongak ke tembok) | Gary memanjat tangga sangat tinggi | tembok kubah kota |
| 3 | 489-561 | 16.30-18.73 | 2.43s | MS->ECU(cincin) | eye->low-up (tilt-up) | Gary malam melihat cincin cahaya di langit | dasar tembok malam |
| 4 | 573-696 | 19.10-23.23 | 4.13s | MS | eye (tilt-down dari jendela atap) | Gary di loteng, karpet bundar | kamar loteng kayu |
| 5 | 706-817 | 23.53-27.27 | 3.73s | ECU->CU->MS | high (3/4 atas) lalu eye | Tombol bertutup kaca + penghitung 0047; swing ke polisi | tugu tombol |
| 6 | 826-934 | 27.53-31.17 | 3.63s | MS->MS(lebih rendah) | eye->high | Patung pendiri (tembaga) lalu ibu Gary + Gary | plaza |
| 7 | 946-1152 | 31.53-38.43 | 6.90s | MS->WS(night) | eye->tilt-up | Gary + 2 teman di tepi plaza, malam; kamera naik ke rumah-rumah | plaza malam |
| 8 | 1158-1290 | 38.60-43.03 | 4.43s | MS->CU | eye | Gary angkat kaca, tekan tombol, lalu muka mendekat | tugu tombol malam |
| 9 | 1305-1337 | 43.50-44.60 | 1.10s | ECU(makro) | high-ish | Goresan di cincin emas tombol, kilau | tombol |
| 10 | 1350-1454 | 45.00-48.50 | 3.50s | WS->MS | eye-low | Gary berjalan di jalan; dinding cahaya makin terang (fajar) | jalan permukiman |
| 11 | 1471-1662 | 49.03-55.43 | 6.40s | CU->MS->aerial | low-eye->high(pull up) | Gary tidur di rumput; kerumunan muncul; pull-up ke aerial lingkaran manusia | lapangan rumput |
| 12 | 1671-1814 | 55.70-60.50 | 4.80s | MS->(tilt-down)ECU | eye->top-down | Kerumunan menatap; kamera turun ke tombol+penghitung 0048 | lapangan |
| 13 | 1826-1964 | 60.87-65.50 | 4.63s | MS | eye-low | Gary berlutut, ibu & kerumunan, tombol di kanan-bawah | lapangan |

**Statistik durasi shot** (n=13; dihitung dari frame awal sampai sebelum transisi berikutnya, transisi tidak dihitung): median 4.13s, rata-rata 4.71s, min 1.10s, maks 12.40s, shot <1 dtk: 0 (0%), shot <2 dtk: 1 (8%). Rata-rata paruh pertama 4.91s vs paruh kedua 4.54s. Jumlah transisi 12; panjang transisi median 11 f (min 7, maks 16); hard cut: 0.

**Ritme**: durasi per shot (dtk) berurutan 12,40 / 3,13 / 2,43 / 4,13 / 3,73 / 3,63 / 6,90 / 4,43 / 1,10 / 3,50 / 6,40 / 4,80 / 4,63. Shot TIDAK memendek menuju klimaks: take terpanjang ada di awal (tur kota 12,4 dtk) dan di tengah (malam 6,9 dtk; reveal kerumunan 6,4 dtk); satu-satunya shot <2 dtk adalah makro goresan (1,10 dtk, f1305-1337) tepat sebelum balikan cerita. Dinamika dibawa oleh kamera (24 gerak, rata-rata 1 gerak per 2,7 dtk) bukan oleh potongan.

## B. Kamera

Metode: tiap pasang frame (360x640) -> 300 sudut Shi-Tomasi -> LK piramida -> `estimateAffinePartial2D` RANSAC (ambang 2 px) -> skala s, rotasi, translasi titik tengah. zoom/dtk = exp(30*ln s). Kamera dipisah dari gerak karakter oleh RANSAC (karakter kecil = outlier; latar mendominasi). Frame di dalam dissolve ditandai valid=0.

### B1. Segmen gerak kamera (otomatis, diverifikasi visual)

Konvensi: zoom = faktor skala total segmen (>1 push-in, <1 pull-out); pan = % lebar layar total, + = kamera ke kanan; tilt = % tinggi layar total, + = kamera naik; roll = derajat total (+ = isi gambar berputar searah jarum jam di layar). Inl = rata-rata rasio inlier LK; **inl < 0,6 = gerak 3D berparalaks (crane/orbit/fly-through), angka similarity hanya perkiraan kasar**. Kecepatan puncak = nilai maks pada kurva yang dihaluskan 5 frame.

| frame | dtk | f | gerak | zoom total | pan % | tilt % | roll ° | puncak zoom x/dtk | puncak pan %/dtk | puncak roll °/dtk | inl | easing (fit) | puncak kecepatan di |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0-33 | 0.00-1.13 | 34 | push-in | 1.36 | 0.7 | 1.4 | -0.3 | 1.51 | 3 | 1 | 0.88 | linear | 24% durasi |
| 91-206 | 3.03-6.90 | 116 | pull-out | 0.15 | -19.3 | -10.0 | -5.8 | 10.54 | 64 | 19 | 0.65 | - | 23% durasi |
| 218-271 | 7.27-9.07 | 54 | push-in | 2.19 | 8.8 | 5.0 | 6.8 | 2.88 | 25 | 18 | 0.53* | ease-out(cubic) | 37% durasi |
| 299-348 | 9.97-11.63 | 50 | pan kanan | 1.35 | 38.5 | 10.7 | 0.2 | 1.30 | 38 | 2 | 0.76 | ease-in-out(smoothstep) | 54% durasi |
| 382-434 | 12.73-14.50 | 53 | push-in | 2.92 | 26.4 | 37.7 | 20.6 | 2.82 | 44 | 23 | 0.59* | ease-in-out(smoothstep) | 36% durasi |
| 446-477 | 14.87-15.93 | 32 | tilt naik | 1.23 | -8.7 | 19.5 | -6.2 | 1.39 | 27 | 9 | 0.74 | linear | 53% durasi |
| 504-555 | 16.80-18.53 | 52 | tilt naik | 0.79 | -13.5 | 40.9 | -5.3 | 3.10 | 49 | 9 | 0.67 | ease-in-out(smoothstep) | 48% durasi |
| 574-653 | 19.13-21.80 | 80 | pull-out | 0.45 | 26.8 | -36.8 | 3.4 | 6.72 | 89 | 29 | 0.65 | - | 68% durasi |
| 705-731 | 23.50-24.40 | 27 | roll | 1.15 | 13.7 | -5.8 | -10.0 | 1.42 | 21 | 17 | 0.64 | linear | 15% durasi |
| 741-804 | 24.70-26.83 | 64 | diagonal kanan/naik | 1.15 | 82.6 | 71.9 | -2.6 | 2.05 | 109 | 10 | 0.67 | ease-in-out(smoothstep) | 52% durasi |
| 870-920 | 29.00-30.70 | 51 | diagonal kanan/turun | 0.60 | 24.7 | -30.8 | 3.6 | 1.83 | 39 | 8 | 0.76 | ease-in-out(smoothstep) | 59% durasi |
| 965-995 | 32.17-33.20 | 31 | push-in | 1.15 | -0.7 | 1.5 | -0.7 | 1.16 | 2 | 2 | 0.97 | linear | 32% durasi |
| 1017-1062 | 33.90-35.43 | 46 | tilt naik | 1.43 | 15.0 | 31.2 | -2.6 | 1.40 | 60 | 4 | 0.83 | ease-out(cubic) | 22% durasi |
| 1088-1150 | 36.27-38.37 | 63 | tilt naik | 1.58 | -3.8 | 31.6 | -0.0 | 1.70 | 45 | 1 | 0.94 | linear | 28% durasi |
| 1167-1186 | 38.90-39.57 | 20 | pan kanan | 1.07 | 4.7 | 0.2 | -2.7 | 1.12 | 8 | 4 | 0.91 | linear | 15% durasi |
| 1197-1201 | 39.90-40.07 | 5 | pan kanan | 1.00 | 1.0 | 0.1 | -0.3 | 1.04 | 6 | 2 | 0.65 | - | 20% durasi |
| 1261-1292 | 42.03-43.10 | 32 | push-in | 1.97 | -17.1 | -8.4 | 0.6 | 4.81 | 52 | 4 | 0.68 | ease-in(cubic) | 84% durasi |
| 1303-1311 | 43.43-43.73 | 9 | push-in | 1.31 | -5.3 | -5.9 | 6.3 | 4.46 | 42 | 37 | 0.69 | ease-in-out(smoothstep) | 33% durasi |
| 1355-1404 | 45.17-46.83 | 50 | pan kiri | 0.79 | -16.1 | 4.0 | -3.1 | 1.23 | 13 | 3 | 0.94 | linear | 64% durasi |
| 1416-1446 | 47.20-48.23 | 31 | push-in | 1.25 | 6.1 | 12.9 | -6.2 | 1.36 | 18 | 9 | 0.87 | ease-in-out(smoothstep) | 52% durasi |
| 1500-1662 | 50.00-55.43 | 163 | pull-out | 0.06 | -7.3 | 47.4 | -14.8 | 2.92 | 97 | 63 | 0.83 | - | 5% durasi |
| 1713-1774 | 57.10-59.17 | 62 | tilt turun | 1.12 | -20.0 | -90.6 | 0.9 | 1.63 | 102 | 3 | 0.85 | ease-in-out(smoothstep) | 47% durasi |
| 1801-1812 | 60.03-60.43 | 12 | tilt naik | 1.01 | 0.5 | 2.7 | -0.4 | 1.03 | 7 | 1 | 0.98 | linear | 75% durasi |
| 1835-1862 | 61.17-62.10 | 28 | push-in | 1.12 | 4.6 | -3.8 | -0.8 | 1.14 | 7 | 2 | 0.87 | linear | 56% durasi |

(* = gerak 3D berparalaks; angka zoom/pan di baris ini bukan zoom optik murni.)

### B2. Statistik kamera

- Frame diam (di bawah ambang zoom <12%/dtk, pan/tilt <6%/dtk, roll <4°/dtk): **40.8%**; bergerak 59.2%. Frame valid untuk estimasi 93.3% (sisanya di dalam transisi dissolve).
- Push-in 25.5% frame, pull-out 18.3%, pan/tilt dominan 14.7%. Segmen gerak 24 buah, panjang median 48 f (1.6 dtk); masa diam antar gerak median 26 f (0,87 dtk); diam terpanjang 102 f (1863-1964, adegan penutup).
- Kecepatan puncak (persentil 95 / maks): zoom 2.66x/dtk / 10.5x/dtk; pan/tilt 48 / 109 % layar/dtk; roll 12.3 / 63 °/dtk (maks hampir pasti dari gerak 3D berparalaks).
- Roll: rata-rata |roll| 3.2°/dtk; roll bersih dalam satu gerakan tipikal 3-7° (maks tercatat lihat tabel B1); roll disengaja saat kamera orbit/dive, bukan goyang.
- Shake handheld: tidak ada. Simpangan frekuensi tinggi (high-pass 9 frame) pada frame diam median 0,18 px (720 px lebar) - praktis nol.

### B2b. Gerakan utama (frame, besar, bentuk)

| frame | gerak | angka | bentuk |
|---|---|---|---|
| 0-54 | push-in "settle" pada MS tombol | 1,44x dalam 54 f (1,8 dtk); laju awal 1,42x/dtk -> 1,05x/dtk pada 1,5 dtk | ease-out kuadrat: z=1+0,44*(1-(1-t/54)^2); terverifikasi: f9=1,123 (model 1,134), f27=1,30 (1,33) |
| 55-90 | tahan | 36 f diam; zoom 1,00-1,04x/dtk, jitter 0 | - |
| 91-130 | pull-out + crane naik dari MS ke WS | zoom 0,15 total (~6,6x mundur) dalam 116 f; kecepatan puncak 10,5x/dtk di f105-125; pan -19%w; roll -5,8° (puncak 19°/dtk) | ease-in-out tajam (3D, inl 0,65): f90-104 0,48x/dtk, puncak f105-119 0,14x/dtk (7x mundur/dtk), lalu campur orbit/roll sampai f165 |
| 135-165 | orbit turun ke aerial top-down, roll -12,5°/dtk (f135-149) dan -8,5°/dtk (f150-164) | roll bersih sekitar -10° | linear, lalu tahan 165-225 dengan roll +4°/dtk (rotasi lambat di atas kota) |
| 218-271 | dive balik ke plaza | zoom 2,2x, roll +6,8°, puncak 2,9x/dtk pada 37% durasi | ease-out kubik (fit) |
| 299-348 | pan kanan mengikuti penjaga | 38,5%w, zoom 1,36x, puncak 38%/dtk di 54% durasi | smoothstep (3t^2-2t^3) |
| 382-434 | tangga: push+tilt naik+roll | zoom 2,9x, tilt +37,7%, pan +26%, roll +20,6° (puncak 23°/dtk) | smoothstep; roll mengikuti kemiringan tangga |
| 446-477, 504-555 | tilt naik ke cincin cahaya | +19,5% lalu +40,9% (pull-out 0,79x) | linear / smoothstep |
| 574-653 | tilt turun + pull-out: cincin -> jendela atap | zoom 0,45 (2,2x mundur), tilt -36,8%, pan +26,8%, roll puncak 29°/dtk | ease-in-out |
| 705-731 | twist roll saat match-cut karpet->tombol | roll -10° dalam 27 f (puncak 17°/dtk) | linear |
| 741-804 | swing dari tombol makro ke polisi | pan +82,6%w, tilt +71,9% (diagonal 109%/dtk puncak) dalam 64 f | smoothstep, puncak 52% durasi |
| 870-920 | tarik mundur turun (patung -> ibu & Gary) | zoom 0,60, tilt -30,8%, pan +24,7% | smoothstep |
| 965-995 | push-in perlahan pada 3 anak | 1,15x dalam 31 f (peak 1,16x/dtk) | linear (hampir konstan) |
| 1017-1062, 1088-1150 | tilt naik: teman -> rumah malam; lalu naik lagi | +31,2% (ease-out kubik, puncak 22% durasi) lalu +31,6% & zoom 1,59x (linear) | ease-out, linear |
| 1261-1292 | push-in ke wajah Gary lalu tembus (zoom-through) | zoom 1,97x dalam 32 f; z-1 ~ 0,97*(t/32)^3 | **ease-in kubik** (akselerasi sampai transisi 1291-1304: 8-11x/dtk) |
| 1355-1404 | pan kiri mengikuti Gary berjalan | -16%w pelan, puncak 13%/dtk | linear |
| 1416-1446 | push-in + roll -6° | 1,25x/31 f, roll -6,2° | smoothstep |
| 1500-1662 | tilt up + pull-out raksasa: Gary tidur -> lingkaran kerumunan aerial | zoom 0,064 (15x mundur) dalam 163 f (5,4 dtk); tilt +47%, roll -14,8° (puncak 63°/dtk di awal, f1500-1515) | ease-out (laju terbesar di awal: 5% durasi) |
| 1713-1774 | tilt turun ke tombol | -90,6% tinggi, puncak 102%/dtk di 47% durasi, zoom 1,12x | smoothstep |
| 1835-1862, 1863-1964 | push-in kecil 1,125x lalu **diam 102 f** | - | linear lalu tahan |

Parallax latar-vs-karakter jelas hanya pada gerak 3D (inl<0,6: 91-165, 218-271, 382-434, 574-653, 1500-1662); pada gerak lain kamera praktis bergerak sebagai satu bidang (pan/tilt/zoom murni, inl 0,76-0,98). "tracking benda" terjadi pada Gary berjalan (1355-1404, pan kiri yang menjaga Gary di 1/3 kiri layar) dan pada Gary memanjat (tilt mengikuti).

### B3. Rangkuman 1 detik (kurva penuh per frame ada di JSON: `camera_per_frame`)

| dtk | zoom x/dtk | pan %w/dtk | tilt %h/dtk | roll °/dtk | inl |
|---|---|---|---|---|---|
| 0-1 | 1.34 | 0.7 | 1.3 | -0.2 | 0.87 |
| 1-2 | 1.08 | 0.8 | 0.5 | -0.7 | 0.97 |
| 2-3 | 1.04 | 1.3 | 0.1 | 0.6 | 0.94 |
| 3-4 | 0.26 | -1.8 | -2.9 | 4.3 | 0.64 |
| 4-5 | 1.00 | -18.9 | -7.0 | -9.2 | 0.39 |
| 5-6 | 0.52 | 1.6 | -1.0 | -4.8 | 0.66 |
| 6-7 | 1.14 | -0.2 | 0.9 | 4.3 | 0.95 |
| 7-8 | 1.71 | -1.3 | -0.9 | -0.8 | 0.74 |
| 8-9 | 1.29 | 9.9 | 4.6 | 7.7 | 0.43 |
| 9-10 | 0.93 | -0.2 | 1.7 | 1.1 | 0.88 |
| 10-11 | 1.24 | 27.1 | 7.5 | -0.4 | 0.72 |
| 11-12 | 1.10 | 11.5 | 3.3 | 0.6 | 0.88 |
| 12-13 | 1.17 | 1.7 | 3.8 | 3.1 | 0.75 |
| 13-14 | 2.32 | 22.9 | 29.0 | 17.7 | 0.45 |
| 14-15 | 1.10 | -0.3 | 6.7 | -0.8 | 0.94 |
| 15-16 | 1.21 | -8.4 | 18.4 | -5.9 | 0.68 |
| 16-17 | 1.01 | -1.8 | 2.5 | 0.2 | 0.79 |
| 17-18 | 1.02 | -13.2 | 29.6 | -2.4 | 0.60 |
| 18-19 | 0.76 | 0.4 | 9.1 | -2.9 | 0.89 |
| 19-20 | 1.26 | -1.9 | -0.4 | -1.9 | 0.75 |
| 20-21 | 0.55 | 10.7 | -18.3 | 4.2 | 0.52 |
| 21-22 | 0.65 | 18.5 | -18.7 | 1.1 | 0.77 |
| 22-23 | 1.02 | -0.6 | 0.3 | 0.4 | 0.99 |
| 23-24 | 1.15 | 7.8 | -3.9 | -7.1 | 0.76 |
| 24-25 | 1.09 | 9.0 | -0.9 | -3.2 | 0.77 |
| 25-26 | 1.18 | 54.9 | 41.9 | -4.3 | 0.57 |
| 26-27 | 0.89 | 25.2 | 29.4 | 2.5 | 0.78 |
| 27-28 | 1.00 | -0.7 | -0.9 | 0.2 | 0.81 |
| 28-29 | 1.01 | -2.1 | -0.1 | 1.6 | 0.94 |
| 29-30 | 0.76 | 12.7 | -17.7 | 3.0 | 0.77 |
| 30-31 | 0.78 | 12.4 | -13.6 | 0.8 | 0.81 |
| 31-32 | 1.03 | -0.3 | 0.3 | 0.4 | 0.98 |
| 32-33 | 1.14 | -0.7 | 1.2 | -0.8 | 0.96 |
| 33-34 | 1.07 | 0.7 | 2.0 | 0.2 | 0.95 |
| 34-35 | 1.30 | 13.9 | 28.6 | -2.3 | 0.79 |
| 35-36 | 1.12 | 0.9 | 3.0 | -0.3 | 0.96 |
| 36-37 | 1.30 | 5.4 | 22.2 | -0.3 | 0.95 |
| 37-38 | 1.22 | -4.2 | 12.2 | 0.1 | 0.94 |
| 38-39 | 1.04 | -2.8 | -2.0 | -1.2 | 0.88 |
| 39-40 | 1.08 | 6.3 | 0.5 | -3.5 | 0.92 |
| 40-41 | 1.02 | 2.2 | 0.3 | -1.2 | 0.94 |
| 41-42 | 1.04 | -3.7 | 0.4 | 1.6 | 0.88 |
| 42-43 | 1.86 | -15.5 | -7.1 | 0.8 | 0.70 |
| 43-44 | 1.37 | -6.9 | -6.8 | 5.8 | 0.59 |
| 44-45 | 1.03 | -0.2 | -0.2 | 0.7 | 0.93 |
| 45-46 | 0.85 | -8.1 | 2.9 | -1.7 | 0.94 |
| 46-47 | 0.91 | -9.6 | 1.5 | -1.6 | 0.95 |
| 47-48 | 1.20 | 5.0 | 11.5 | -5.3 | 0.89 |
| 48-49 | 1.06 | 1.7 | 2.4 | -1.5 | 0.95 |
| 49-50 | 1.00 | 0.0 | 0.2 | 0.2 | 0.98 |
| 50-51 | 0.65 | -1.0 | 46.5 | -12.4 | 0.66 |
| 51-52 | 0.93 | 9.3 | -5.9 | -0.1 | 0.90 |
| 52-53 | 0.77 | -12.5 | -8.5 | 1.1 | 0.80 |
| 53-54 | 0.38 | -4.0 | -0.6 | -3.1 | 0.80 |
| 54-55 | 0.43 | 1.3 | 11.6 | -0.6 | 0.94 |
| 55-56 | 0.86 | -0.1 | 5.6 | 0.3 | 0.99 |
| 56-57 | 1.05 | 0.4 | 1.3 | -0.3 | 0.99 |
| 57-58 | 0.98 | -5.9 | -36.6 | 0.5 | 0.93 |
| 58-59 | 1.15 | -13.6 | -53.3 | 0.5 | 0.77 |
| 59-60 | 1.02 | -1.0 | -0.1 | -0.6 | 0.99 |
| 60-61 | 1.02 | 1.1 | 3.1 | -0.6 | 0.98 |
| 61-62 | 1.13 | 4.8 | -3.9 | -0.9 | 0.88 |
| 62-63 | 1.06 | 2.1 | -1.9 | -0.1 | 0.95 |
| 63-64 | 1.00 | 0.5 | 0.1 | -0.4 | 0.96 |
| 64-65 | 1.00 | -0.4 | 0.2 | 0.1 | 0.99 |
| 65-66 | 0.99 | -0.3 | 0.3 | -0.0 | 0.98 |

### B4. Fungsi easing yang bisa ditiru (t dinormalisasi 0..1 pada durasi gerak)

- **settle-in (MS pembuka)**: z(t)=1+0,44*(1-(1-t)^2), T=54 f. Kecepatan awal 1,4x/dtk, nol di akhir.
- **ease-in kubik menembus muka (zoom-through)**: z(t)=1+0,97*t^3, T=32 f, lanjut ke zoom 8-11x/dtk 14 f; tutup dengan wipe kepala keluar layar.
- **smoothstep pan/tilt**: p(t)=P*(3t^2-2t^3); contoh P=-90,6% tilt, T=62 f; P=+82,6%w & +71,9% tilt, T=64 f.
- **pull-out crane eksponensial**: z(t)=exp(-ln(15)*u), u=smooth(t), T=163 f (5,4 dtk); 60% perubahan terjadi di 25% durasi awal.
- **roll**: tidak berdiri sendiri; roll 5-20° ditumpuk pada gerak tilt/orbit (puncak roll bersamaan dengan puncak kecepatan, 40-60% durasi), kembali 0° saat tahan.
- **tahan**: jitter 0,2 px; tidak ada handheld shake, tidak ada punch-in beat pada kata.

## C. Aksi / animasi karakter

### C1. Adegan demi adegan (frame/detik)

Skala tokoh: stick-figure dengan kepala bulat putih, mata titik + kacamata; ekspresi dibuat dengan mengganti mata/alis/mulut (bukan lip-sync). **Tidak ada lip-sync**: mulut berubah bentuk saat emosi/kata kunci, bukan per suku kata.

1. **f0-98 (0-3,3 dtk) - MS tombol**: polisi (kiri, topi biru, mata bulat tak berkedip jelas) + Gary (kanan, baju merah, senyum lebar, siku mengayun menyapa/menunjuk tombol). Anticipation: tak ada; mulai langsung dengan gerak bob 1-2 px (idle). f59-63 butir keringat muncul di pelipis Gary dan mata melebar (f63-75) pada kata "nobody's allowed": ekspresi berubah dari grin ke cemas dalam 4 f (tanpa tween, pose ganti). Tombol merah menyala tetap (glow statis). Kamera push-in settle (B). **Aksi bersamaan dengan kata** ("nobody's" f59 = keringat). Kamera mulai menarik mundur f91 (7 f sebelum jeda suara f98-104) dan mencapai kecepatan puncak f105-119 (0,14x/dtk = 7x mundur/dtk) tepat saat kalimat berikut mulai (f105 'The town'): **kamera mendahului kata 0-14 f**.
2. **f105-270 (3,5-9 dtk) - wide/aerial kota**: tokoh mengecil <5% tinggi layar, lalu dibiarkan statis; yang bergerak hanya kamera (crane, orbit, roll). Rumah dan lantai statis. f255-345 plaza: penjaga berdiri di 2 sisi tutup kaca; f330-345 penjaga mengangkat gelas ke mulut dan minum (tertahan sampai f360+) sambil kamera pan kanan - satu-satunya gestur mikro di shot ini; gestur ini tidak mengilustrasikan kata ("guards who never take their eyes"), hanya pengisi.
3. **f383-476 (12,8-15,9 dtk) - tangga ke atas dinding**: Gary memanjat: sosok ~4% tinggi layar di f390, ~12% di f450 (kamera mendekat); gerak tangan-kaki bergantian (siklus langkah tak terukur pada ukuran sekecil itu); kamera tilt+roll mengikuti. Latar: panel tembok biru + sinar kuning di atas (rim light dari atap).
4. **f489-561 (16,3-18,7 dtk) - malam di dasar tembok**: Gary berdiri/berjalan kecil di dasar (f495-525) dan menengadah; kamera tilt naik ke cincin cahaya oranye (bloom ~8% lebar tepi cincin). Narasi "glow" (f495) -> cincin masuk layar f504 (**gambar menyusul kata 9 f**).
5. **f573-696 (19,1-23,2 dtk) - loteng**: Gary berdiri di karpet bundar, lengan kanan terangkat (f645-690), ekspresi datar/penasaran; jendela atap memperlihatkan cincin; lampu meja di kanan. Pada "noticed two things" (f645-675) tidak teramati gestur khusus (tidak ada hitungan dua jari).
6. **f706-817 (23,5-27,2 dtk) - tombol makro + penghitung**: tombol bertutup kaca; sinar kaca vertikal; penghitung angka "0047" muncul f720-735 dari bawah-kiri dan ditahan 20 f (kata "47 tiny" f735: **angka muncul bersamaan dengan kata**); f765-800 camera swing; polisi masuk dari kanan atas lalu berdiri, tangan terbuka dengan kedua alis naik (shrug) f795-815 pada "explain" (bersamaan).
7. **f826-934 (27,5-31 dtk) - patung & ibu**: patung tembaga 2 tokoh, diam total (poses statis 45 f), lalu kamera turun (f870-915) memperlihatkan ibu (kacamata hitam, bun) + Gary di depan; Gary dan ibu berdiri berdampingan (ibu berkacamata hitam, bun); keduanya tahan pose.
8. **f946-1152 (31,5-38,4 dtk) - 3 teman malam**: 3 tokoh berjajar (Gary di tengah), idle bob dan menoleh kecil bergantian (f975-1020), kamera push pelan lalu tilt naik ke rumah malam (jendela kuning berkelip tiap 40-60 f; gerak massa tidak ada); rumah rumah malam sebagai establishing "3 am".
9. **f1158-1290 (38,6-43 dtk) - Gary dan tombol**: **angkat kaca f1157-1173** (kubah naik dan keluar frame 16 f; Gary ayun lengan kiri bersama; "He lifts" f1155 bersamaan), **menahan napas f1185-1200** (pipi menggembung/mulut 'o' f1193-1197, bahu naik; bersamaan "breath"), **menekan f1199-1219** (lengan kanan terulur 15 f ke tombol, kepala miring ke belakang, mata dipejam >< f1201+; tombol turun sebentar), **nothing happens f1229-1250** (ekspresi datar: alis rendah, mata separuh; **tahan 40 f tanpa gerak selain napas ±1 px** = pose tahan komedi). Kamera: diam 1200-1260 lalu push zoom 1,97x ke wajah (f1261-1292, antisipasi kamera mendahului kata "scratching" f1290 ~0 f).
10. **f1305-1337 (43,5-44,6 dtk) - makro goresan**: garis-garis di cincin emas; kilau titik putih bergerak melintasi goresan (f1320-1335, ~12 px/f); tidak ada karakter.
11. **f1350-1454 (45-48,5 dtk) - Gary pulang**: sosok ~6% tinggi layar, berjalan di jalan (langkah tidak terbaca di 6% tinggi layar), kamera pan kiri; dinding cahaya naik dari biru ke oranye-putih (f1385-1440): perubahan warna 20 f. f1396-1419: Gary menengadah (kepala terangkat 10°, mata melebar, mulut 'o' 1409-1414).
12. **f1471-1662 (49-55,4 dtk) - bangun di rumput**: Gary berbaring, tubuh miring ~30° terhadap layar, **bangun: kepala terangkat f1489-1505 (16 f), mata terbuka, roll kamera -23°/dtk (f1500-1514) mengikuti gerak bangun**; kerumunan masuk dari atas f1510-1530; tokoh-tokoh berdiri statis dalam lingkaran; **kerumunan = ratusan tokoh kecil, statis (tanpa siklus), masing-masing hanya idle bob**; "standing" f1605 -> lingkaran ditunjukkan aerial.
13. **f1671-1814 (55,7-60,5 dtk)**: kerumunan menatap (shot sejajar mata, ~15 wajah; kepala menoleh/jitter 1-2 px, tidak ada gesture); kamera tilt turun cepat (f1713-1774) ke tombol; penghitung "0048": angka berubah f1770-1790 (47->48, bersamaan dengan "scratches").
14. **f1826-1964 (61-65,5 dtk) - klimaks sunyi**: Gary berlutut (tangan di lutut, jongkok) di kiri-bawah; ibu keluar dari kerumunan (f1830-1849, 20 f, langkah ke depan, ayun lengan), berdiri di sebelah Gary dengan tangan di pinggang; Gary menoleh ke arah ibu (f1860-1900) dengan alis turun; kepala ibu mengangguk kecil pada "build" (f1905-1925); mata Gary membulat + kacamata muncul di f1950-1964 (reaksi akhir). Kamera diam 102 f dan tombol di kanan-bawah (ancang fokus).

**Hubungan aksi-narasi (diukur dari subtitle)**: aksi emotif terjadi **bersamaan** dengan kata kunci (keringat f59 "nobody's"; angkat kaca f1157 "lifts"; napas f1193 "breath"; penghitung f735 "47"; ibu melangkah f1830 "steps out"; terang f1389 "wall is brighter"). Kamera cenderung **mendahului** 0-12 f (pull-out setelah jeda f98-104; push ke wajah f1261 persis saat celah suara f1260-1263). Gambar baru (cincin, bangun) menyusul kata 0-9 f. Jeda antar-aksi dan narasi umumnya <=0,4 dtk.

**Gerak kontinu vs momen diam**: karakter hampir tidak pernah benar-benar diam (sekitar 5% frame dengan residu <0,4%, lihat C2), tetapi ada pose tahan 40-100 f dengan gerak idle (1-2 px, napas). Shot tanpa kamera maupun karakter bergerak: patung 826-870 (45 f) dan penutup 1863-1964 (102 f).

### C2. Gerak independen (setelah kompensasi kamera) per shot

Residu = persentase piksel yang berubah >0,08 luminans setelah frame sebelumnya diwarp dengan gerak kamera yang diestimasi (mengukur gerak karakter/benda + parallax 3D). "diam" = frame dengan residu <0,4% area.

| shot | residu median % area | p90 % | frame "diam" (<0,4%) | kamera diam % |
|---|---|---|---|---|
| 1 | 6.5 | 26.4 | 0% | 32% |
| 2 | 5.0 | 12.2 | 0% | 12% |
| 3 | 3.2 | 7.4 | 5% | 29% |
| 4 | 2.9 | 13.8 | 12% | 37% |
| 5 | 11.8 | 16.3 | 0% | 20% |
| 6 | 4.1 | 11.1 | 2% | 53% |
| 7 | 2.2 | 6.0 | 1% | 32% |
| 8 | 3.7 | 8.4 | 14% | 57% |
| 9 | 0.7 | 3.6 | 42% | 79% |
| 10 | 3.0 | 6.4 | 1% | 23% |
| 11 | 8.3 | 17.3 | 8% | 15% |
| 12 | 4.8 | 10.5 | 0% | 49% |
| 13 | 2.1 | 7.5 | 12% | 80% |

**Ringkas**: median residu seluruh video 4.3% area; hanya 4.8% frame (berbobot durasi shot) yang benar-benar tanpa gerak independen, dan shot yang 100% tidak pernah diam: 6 dari 13. Catatan: tokoh kecil (<5% tinggi layar) di shot lebar bisa bergerak di bawah ambang 0,4% area, jadi angka "diam" cenderung terlalu besar, bukan terlalu kecil, untuk adegan lebar. Artinya karakter hampir tidak pernah "beku": selalu ada gerak kecil (napas, kedip, miring kepala, ayun lengan) di atas pose tahan.

## D. Cahaya & warna

Cahaya dihitung dari luminans thumbnail 180x320 setiap frame; tabel D1 memberi rata-rata per shot. Karena video ini cerah/jenuh, ukuran "fokus" diberi dua rujukan: shot siang (1,2,5,6,10-13) dan shot malam/ember (3,4,7,8,9) yang paling dekat dengan gaya "satu sumber + sisa redup".

### D1. Per shot

Luminans = 0,2126R+0,7152G+0,0722B (0-1), rata-rata semua frame shot. "Rasio sorot:latar" = rata-rata 10% piksel terterang / rata-rata 90% sisanya. "Luar:dalam" = rata-rata luminans piksel <=0,8 dibanding piksel >0,8 (hanya bila >0,5% area terang). "Sorot" = area di mana luminans yang diblur σ=6px > rata-rata+1σ.

| shot | L rata | p5 | p50 | p95 | >0,8 % | maks>0,8 % | >0,5 % | maks>0,5 % | sorot:latar | luar:dalam | sorot area % | sorot pusat (x,y) | vinyet (tengah:tepi) | R/B sorot | R/B bayangan |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.55 | 0.21 | 0.56 | 0.86 | 12.4 | 31 | 60 | 82 | 1.74 | 0.57 | 16 | [0.5, 0.46] | 1.11 | 1.11 | 0.61 |
| 2 | 0.58 | 0.42 | 0.58 | 0.78 | 3.3 | 8 | 83 | 87 | 1.40 | 0.69 | 17 | [0.59, 0.14] | 0.96 | 1.37 | 0.86 |
| 3 | 0.31 | 0.20 | 0.28 | 0.59 | 1.4 | 2 | 7 | 13 | 2.26 | 0.34 | 15 | [0.51, 0.43] | 1.22 | 1.43 | 0.27 |
| 4 | 0.36 | 0.20 | 0.33 | 0.63 | 1.2 | 3 | 12 | 17 | 2.03 | 0.38 | 15 | [0.45, 0.35] | 1.22 | 1.39 | 0.83 |
| 5 | 0.61 | 0.17 | 0.66 | 0.92 | 26.2 | 37 | 71 | 80 | 1.62 | 0.58 | 17 | [0.51, 0.49] | 1.00 | 1.11 | 0.91 |
| 6 | 0.48 | 0.14 | 0.52 | 0.71 | 2.2 | 6 | 54 | 58 | 1.62 | 0.53 | 21 | [0.54, 0.37] | 0.89 | 0.92 | 1.51 |
| 7 | 0.34 | 0.14 | 0.30 | 0.59 | 0.6 | 1 | 21 | 37 | 2.08 | 0.33 | 19 | [0.5, 0.67] | 1.12 | 1.33 | 0.75 |
| 8 | 0.30 | 0.12 | 0.24 | 0.65 | 0.8 | 2 | 15 | 36 | 2.67 | 0.33 | 15 | [0.59, 0.51] | 1.25 | 1.40 | 0.83 |
| 9 | 0.36 | 0.11 | 0.34 | 0.66 | 0.9 | 1 | 28 | 29 | 2.12 | 0.40 | 22 | [0.5, 0.55] | 2.06 | 1.89 | 0.64 |
| 10 | 0.51 | 0.21 | 0.51 | 0.78 | 9.2 | 56 | 53 | 94 | 1.85 | 0.55 | 14 | [0.31, 0.31] | 1.07 | 1.33 | 1.07 |
| 11 | 0.55 | 0.24 | 0.57 | 0.79 | 8.7 | 26 | 67 | 79 | 1.57 | 0.60 | 15 | [0.49, 0.23] | 1.03 | 1.17 | 1.39 |
| 12 | 0.59 | 0.17 | 0.65 | 0.81 | 15.4 | 34 | 69 | 82 | 1.50 | 0.62 | 22 | [0.55, 0.4] | 1.03 | 1.22 | 1.23 |
| 13 | 0.51 | 0.13 | 0.55 | 0.84 | 5.8 | 6 | 59 | 67 | 1.81 | 0.52 | 14 | [0.53, 0.38] | 0.98 | 1.08 | 1.40 |

### D2. Ringkasan seluruh video (semua frame)

- Luminans rata-rata frame: <0,25 = **0.0%**; 0,25-0,5 = **50.8%**; >0,5 = **49.2%** (rata-rata 0.48).
- Persentil rata-rata per frame: p5 0.20, p50 0.49, p95 0.76. Piksel >0,8: rata-rata 7.7% (maks satu frame 57%); piksel >0,5: rata-rata 49% (maks 95%).
- Rasio sorot:latar (top10%/sisa): rata-rata 1.83, median 1.71, frame dengan rasio >=3: 0%, >=4: 0%. Luar:dalam rata-rata 0.53. Area sorot rata-rata 17% layar. Vinyet tengah:tepi rata-rata 1.10.

**Pengamatan arah/warna (visual + angka)**:
- **Siang (shot 1,5,6,10-13)**: cahaya matahari tinggi dan agak dari belakang-samping; bayangan keras bertepi tajam, panjang 0,8-1,5x tinggi benda (bayangan lampu & tokoh di plaza f1-12 s; bayangan kerumunan di rumput); langit putih-biru difus. Rim light kuning di tepi atas tembok (shot 2). Pantulan: kubah kaca tombol memantulkan sinar vertikal putih (f720-780, 2-3 garis lebar 2-3% layar).
- **Malam (shot 3,4,7,8,9)**: satu sumber hangat (cincin langit, lilin, lampu jalan, jendela rumah) di tengah latar biru-navy. Persentase warna: R/B sorot 1,33-1,89 (hangat), R/B bayangan 0,27-0,83 (biru) -> kontras suhu warna sorot:bayangan 1,7-5,3x. Luminans rata-rata 0,30-0,36, p5 0,11-0,20, p95 0,59-0,66, sorot:latar 2,0-2,7, luar:dalam 0,33-0,40, vinyet tengah:tepi 1,12-1,25 (vinyet halus alami), sorot area 15-22%.
- **Cincin/glow (shot 3, juga f1385-1450)**: halo oranye-putih, lebar bloom kira-kira 6-8% lebar layar (perkiraan visual), melingkar utuh (bukan kerucut); berkas diagonal tipis pada latar langit shot 1 (f0-60, kontras rendah) dan kabut biru di aerial (f165-225, jauh lebih redup).
- **Grading**: palet jenuh tinggi, bayangan teal-biru, highlight hangat; saturasi HSV rata-rata 0,46.

**Mengapa terasa "fokus" di shot malam, tapi tidak di siang**: pada shot malam sorot:latar 2,0-2,7 (siang 1,5-1,8), luar:dalam 0,33-0,40 (siang 0,52-0,69), piksel >0,5 hanya 7-28% (siang 53-83%), dan hanya satu elemen yang hangat. Tetapi dibanding "ideal" (satu sumber dominan + sisa redup) video ini **masih menyebar**: tidak ada satu pun frame dengan sorot:latar >=4 (0%); area >0,5 rata-rata 49% (ideal <=20%); frame <0,25 luminans 0% (ideal untuk adegan fokus 50-70%).

**Target ideal (dari selisih terhadap ref)**: rata-rata L 0,18-0,28; p5 <=0,05; p95 0,75-0,90; piksel>0,8 3-8%; piksel>0,5 <=20%; sorot:latar >=4; luar:dalam <=0,2; sorot 8-12% layar; vinyet tengah:tepi >=1,4; R/B sorot 1,5-2,0 vs bayangan 0,4-0,6.

## E. Efek & grafis

Ukuran subtitle diukur pada piksel putih bertepi gelap di pita y=862-944 (resolusi 720x1280): tinggi kotak teks median 36 px, lebar median 173 px (p10 99 px, p90 299 px). Perubahan teks terdeteksi 158 kali = 2.41 perubahan/dtk; selang median 11 f (0.37s), p10 4 f, p90 24 f (termasuk beberapa positif-palsu dari perubahan latar putih; angka = batas atas).

- **Subtitle**: putih bold sans-geometris (mirip Montserrat/Poppins ExtraBold), kapital campur kecil, tepi hitam 3-4 px (+ bayangan lunak), tengah horizontal, garis dasar ~y=910 (70% tinggi; pusat kotak y=900), tinggi kotak 36 px, **2-3 kata per tampil**, ganti teks dalam 1 frame **tanpa animasi** (tidak ada pop/scale, tidak ada fade; terverifikasi f17-26), tidak ada penekanan kata (semua putih, tidak ada warna/ukuran beda), ~2,4 perubahan/dtk (selang median 11 f). Posisi tetap walau latar berganti.
- **Teks/kartu judul**: tidak ada. Satu-satunya grafis: penghitung digital "0047/0048" 3D di dunia (bukan overlay).
- **Partikel / retakan / debu**: tidak ada percikan; hanya kilau titik putih di makro (f1320-1335), sinar kaca vertikal, bloom cincin. Tidak ada flash putih layar penuh kecuali white-out f1455-1470 (dissolve bloom, 16 f).
- **Getar kamera**: tidak ada. **Motion blur**: tidak terlihat; frame tajam walau kamera 100%w/dtk (rendering 3D tanpa blur), jejak 0 px. **DOF/blur latar**: tidak ada pada ukuran 720 px; hanya makro f1305-1337 memiliki gradasi lunak di pinggir. **Grain**: tidak ada (kompresi H.264 halus). **Vinyet**: ringan 1,0-1,25 (alami), makro 2,06 (shot 9). **Color grading**: jenuh tinggi, teal-oranye pada shot malam, ungu-oranye pada fajar (f1385-1450).

## F. Resep (aturan berangka)

1. **Struktur transisi**: 12 sambungan dalam 65,5 dtk, tidak ada hard cut. Gunakan dissolve linear 8-12 f (0,27-0,4 dtk) dengan kamera tetap bergerak di kedua shot; jangan menahan kamera saat dissolve.
2. **Match-cut bentuk bundar**: akhiri shot dengan lingkaran (cincin/karpet/tombol) memenuhi 60-70% lebar layar, mulai shot berikut dengan lingkaran dengan diameter sama selama 10 f dissolve; ditambah roll -10° selama 27 f (twist) pada transisi 697-705.
3. **Zoom-through penutup adegan**: 32 f push-in ease-in kubik z=1+0,97*t^3 ke wajah, lalu 14 f zoom 8-11x/dtk dengan kepala/badan menyapu keluar kiri-atas (foreground-wipe) dan makro objek di belakangnya. Mulai tepat pada celah suara.
4. **Pembuka**: MS 2 tokoh + objek, push-in settle 1,44x dalam 54 f (ease-out kuadrat), tahan 36 f, ayunkan kamera mundur+naik 6,6x dalam ~2-4 dtk setelah celah suara; ini cocok dengan format "premis -> bangun dunia".
5. **Kamera selalu bergerak**: 59% frame; gerak panjang median 48 f (1,6 dtk), jeda diam median 26 f (0,87 dtk); tahan terpanjang (102 f) hanya untuk beat komedi/penutup.
6. **Besar gerak**: push-in biasa 1,12-1,36x per gerak, kecepatan puncak 1,2-1,4x/dtk; gerak dramatis 2-3x dengan puncak 2,8-2,9x/dtk; pull-out reveal 6-15x dalam 3,9-5,4 dtk. Tilt 31-41% tinggi layar per gerak, puncak 45-60%/dtk; pan 15-40% lebar.
7. **Roll**: 5-20° saat orbit/dive (puncak 20-30°/dtk) mengikuti arah gerak karakter; kembali 0° saat tahan; tidak ada shake (jitter <=0,2 px).
8. **Pelan di dekat aksi**: saat karakter melakukan aksi kunci (angkat kaca, menahan napas, menekan, "nothing happens") kamera diam sekitar 59 f (2 dtk; f1202-1260) dan karakter melakukan 3 beat 15 f (angkat 16 f, tahan napas 15 f, tekan 15 f), lalu pose tahan datar 40 f.
9. **Ekspresi**: ganti pose wajah dalam 4 f tanpa tween (grin -> mata melebar + butir keringat); pada kata kunci, sama frame; tidak ada lip-sync.
10. **Cincin/sumber fokus malam**: satu sumber hangat (R/B 1,4-1,9) di tengah-atas layar, latar navy (R/B 0,3-0,8); luminans rata-rata 0,30-0,36, sorot:latar 2,0-2,7; untuk lebih fokus: geser ke rata-rata <=0,25, sorot:latar >=4, luar:dalam <=0,2.
11. **Subtitle**: 2-3 kata, sans bold putih tepi hitam 3-4 px, tinggi kotak 36 px di 720 px, pusat y=70% layar, ganti tanpa animasi, 2,4 perubahan/dtk, tampil 11 f median (0,37 dtk); tidak ada penekanan warna.
12. **Sinkron**: aksi emotif pada frame kata kunci (0 f), kamera mendahului kata 0-12 f setelah jeda suara >=4 f, transisi dimulai 2-12 f setelah jeda.
13. **Ritme shot**: median 4,1 dtk (min 1,1, maks 12,4), tidak ada shot <1 dtk; gunakan 1 shot makro 1,1 dtk (kamera diam 79%) sebelum plot-twist; shot penutup 4,6 dtk static.
14. **Kerumunan**: ratusan tokoh statis dengan idle bob 1-2 px; gerak massa tak ada; kesan banyak dari aerial pull-out 15x (5,4 dtk) + tilt +47% + roll -15°.
15. **Warna**: siang jenuh + bayangan biru; malam navy + 1 sumber oranye; fajar ungu-oranye putih; transisi warna dalam shot 20 f (f1385-1405) untuk menunjukkan waktu/ancaman bertambah.

