# 08. This Shape Saved Roller Coasters - analisa produksi

Sumber: 720x1280, 30 fps, 1895 frame (63.17 dtk), H.264 + AAC. Semua angka diukur pada SEMUA frame (tanpa subsampling) dari thumbnail 180x320 (cahaya/histogram) dan 360x640 (kamera: LK optical-flow 300 titik + RANSAC similarity). Frame dihitung dari 0. Data mentah per frame: `08-this-shape-saved-roller-coasters.json`.

**Premis visual**: render game (gaya Planet Coaster: lintasan rel, perancah kayu, taman hiburan, mobil) dengan tokoh stick-figure bola putih bertopi merah (pekerja) dan jas krem (pesaing) disisipkan di atasnya. Cerita: bentuk loop roller coaster, pesaing menyabotase loop jadi tinggi-kurus, tapi bentuk itu justru menyelamatkan kereta. 15 shot, 14 transisi (1 hard cut, 2 dissolve cepat 4-5 f, 11 dissolve 8-19 f). Kamera bergerak 68% frame. Siang cerah vs malam bulan biru; ledakan nuklir + awan jamur sebagai punchline di akhir.

**Alur narasi (kata terbaca dari subtitle tiap 0,5 dtk, ejaan bisa meleset; jeda suara = celah energi audio <-30 dB >=4 frame)**:
0-2 "He bent the roller coaster['s] loop shape" | 2,6-6 "see, the [first] ride ever [to go] upside down, and it cost him everything" | 6,9-8 "So, of course, [his] rival copies it" | 9,5-16 "But the night before [the] opening, [?] comes ... crushed a soda can ... he can't miss the opening. So he grabs [a] hammer, beats the bottom [into a] long lazy curve" (jeda f566-574, 9 f) | 19,5-21 "what [is he] doing? Not really. His rival laughs, then sneaks in and cranks the sides together." | 24,5-28,5 "the loop is tall and skinny ... the first cart will snap like a twig" | 28,5-32 "The next morning, [crowd] lines up at [the] rival's perfect circle" | 32-37 "rival climbs [in] to show off, [the] owner ... into his cart, as his cart tips over the first [hill] he finally sees tall, skinny [loop] ahead" | 41-45 "But [it's] too late. You see a car creep around a turn at five, take it at 60 and flips." | 46-52 "A cart is fastest at the bottom of a loop - a perfect circle is a hairpin right there, crushed the dummy" | 52,5-62 "But his hammer ... [bottom] gentle, [and the] rival's [loop] squeeze moved [the] hairpin up top where the cart is crawling. He floats over without [a] scratch. Just as the rival's [tower] hits the bottom of that perfect circle" -> ledakan f1832.
Kerapatan: bicara aktif 87% frame; 21 celah suara >=4 frame (terpanjang 9 f di f566-574).


## A. Shot & transisi

Deteksi: selisih histogram 8x8x8 (setengah-L1) + selisih piksel + rasio inlier LK pada tiap pasangan frame; kandidat (hist>0,10 atau inlier<0,45, dan puncak lokal) lalu semua diverifikasi dengan strip frame berurutan (step 1-2 frame). Hard cut sejati hanya yang histogramnya melonjak >0,3 dalam 1 frame dengan gambar dua sisi berbeda total.

### A1. Daftar transisi (per frame)

| # | frame (detik) | panjang | jenis | apa yang membuatnya mulus |
|---|---|---|---|---|
| 1 | 78-86 (2.60s) | 9 f (0.30s) | dissolve | trek miring pada kedua sisi; pola garis rel |
| 2 | 202-215 (6.73s) | 14 f (0.47s) | dissolve | wajah ke latar hijau; objek bulat (muka) -> lingkaran loop |
| 3 | 296-306 (9.87s) | 11 f (0.37s) | dissolve | pesaing -> rel malam; kamera sama-sama menurun |
| 4 | 478-488 (15.93s) | 11 f (0.37s) | dissolve | pekerja -> malam; lampu hangat jadi bulan |
| 5 | 630-630 (21.00s) | 1 f (0.03s) | hard cut | pekerja -> teleskop; ritme cepat 'His rival' |
| 6 | 662-670 (22.07s) | 9 f (0.30s) | dissolve | cincin lingkaran jadi cincin loop |
| 7 | 855-864 (28.50s) | 10 f (0.33s) | dissolve | malam -> siang; cahaya bulan jadi karpet merah |
| 8 | 944-952 (31.47s) | 9 f (0.30s) | dissolve | balon merah naik -> kereta merah |
| 9 | 1018-1028 (33.93s) | 11 f (0.37s) | dissolve | pemilik -> pekerja memanjat; palet merah |
| 10 | 1052-1056 (35.07s) | 5 f (0.17s) | quick dissolve | kereta merah bawah layar tetap terus ke kereta |
| 11 | 1228-1246 (40.93s) | 19 f (0.63s) | dissolve | loop tinggi (garis vertikal) -> tiang tanda jalan vertikal |
| 12 | 1327-1331 (44.23s) | 5 f (0.17s) | quick dissolve | mobil mint ke mobil merah, objek sama di bawah-tengah |
| 13 | 1380-1391 (46.00s) | 12 f (0.40s) | dissolve | mobil terbang -> loop jauh di rumput |
| 14 | 1566-1574 (52.20s) | 9 f (0.30s) | dissolve | lintasan cahaya -> lintasan loop; lengkung sama |

**Pola**: (1) 14 transisi: 1 hard cut (f630), 2 dissolve cepat 4-5 f (f1052-1056, f1327-1331), 11 dissolve 8-19 f (median 9,5 f = 0,32 dtk). (2) Hard cut f630: histogram melonjak 0,54 dalam 1 frame, pixel diff 46; dari pekerja tahan datar (f606-629, 24 f diam) ke teleskop pesaing tertawa. Mulus karena: warna dasar biru-navy sama, bulan putih bundar (atas-kiri) -> cincin loop putih bundar (belakang pesaing), dan titik terang pada pusat layar; dipotong 20 f setelah celah suara f605-609, tepat pada awal kalimat berikutnya ("His rival ..."). (3) Dissolve di-sync pada akhir kalimat/awal kalimat: #2 (f202) -5, #5 (f630 cut) +20, #7 (f855) +3, #8 (f944) -10, #14 (f1566) +3 terhadap akhir celah suara terdekat; sisanya jatuh di tengah kalimat. (4) Kemulusan dissolve dari: warna dominan sama (hijau -> hijau: #1,#2; biru malam -> biru malam: #4,#6; merah -> merah: #9,#10), objek sama di posisi sama (kereta merah bawah layar tetap pada #10; mobil di bawah-tengah pada #12), bentuk bundar/vertikal sama (wajah bulat -> cincin loop #2; garis vertikal loop -> tiang tanda #11), dan kamera masih bergerak di sisi keluar/masuk.
- **Match-cut gerak**: #10 (f1052-1056, 4 f): pekerja duduk di kereta -> kamera sudah naik: tepi merah kereta di bawah layar menutup transisi.
- **Foreground-wipe/whip**: tidak ada; f1057-1159 adalah fly-over 3D 103 f (pan 239%w, roll -37°) tanpa potongan.
- **Flash**: f1832-1841 kilatan ledakan (frame paling terang: f1841, >0,8 pada 32% piksel) sebagai efek, bukan transisi.

### A2. Tabel shot

| no | frame awal-akhir | dtk (mulai-akhir) | durasi | skala | sudut | subjek | lokasi |
|---|---|---|---|---|---|---|---|
| 1 | 0-80 | 0.00-2.70 | 2.70s | MS->WS | low-eye (kamera mundur & naik) | Pekerja topi merah mengayun palu di rel; kamera mundur membuka loop | rel/taman siang |
| 2 | 87-205 | 2.90-6.87 | 3.97s | WS->MS->CU | eye (turun lewat perancah) | Perancah + kereta terbalik; pekerja di panggung bicara, kamera push-in ke wajah | menara perancah |
| 3 | 216-295 | 7.20-9.87 | 2.67s | WS->MS | eye | Pesaing berjas di papan tulis, kamera push-in pelan | lapangan siang |
| 4 | 307-477 | 10.23-15.93 | 5.70s | MS (parallax) | low-eye | Rel malam 'OPENING TOMORROW'; kereta merah turun; pekerja ambil palu | stasiun malam |
| 5 | 489-629 | 16.30-21.00 | 4.70s | WS->MS | low->eye (tilt-up ke loop & bulan) | Loop malam; pekerja di depan rel | taman malam |
| 6 | 630-661 | 21.00-22.07 | 1.07s | CU->MS | eye (push-in) | Pesaing dengan teleskop, tertawa | bukit malam |
| 7 | 671-858 | 22.37-28.63 | 6.27s | WS | low | Pekerja menyelinap & memutar loop jadi tinggi-kurus | taman malam |
| 8 | 859-946 | 28.63-31.57 | 2.93s | MS->WS | eye | Karpet merah pagi, pengunjung, balon | pintu masuk taman |
| 9 | 947-1020 | 31.57-34.03 | 2.47s | MS | eye | Pemilik taman & pekerja di kereta | stasiun |
| 10 | 1026-1053 | 34.20-35.13 | 0.93s | MS | eye | Pekerja naik ke kereta | stasiun |
| 11 | 1056-1227 | 35.20-40.93 | 5.73s | MS->POV | high/eye (kamera naik & lihat lintasan) | Pekerja di kereta 'UPSIDE-DOWNER', naik, melihat loop tinggi-kurus | atas lintasan |
| 12 | 1245-1326 | 41.50-44.23 | 2.73s | MS | eye-low | Mobil mint lewat tanda belokan | jalan raya |
| 13 | 1331-1379 | 44.37-46.00 | 1.63s | WS->MS | low | Mobil merah kebut 60 mph, terbalik | jalan perbukitan |
| 14 | 1391-1566 | 46.37-52.23 | 5.87s | WS->tracking | eye | Loop lingkaran dari kejauhan; lintasan; jejak cahaya kereta (hairpin) | padang rumput |
| 15 | 1575-1894 | 52.50-63.17 | 10.67s | WS->CU->tilt | low-up | Kereta memanjat loop kurus, menggelinding terbalik, tak jatuh; menara pesaing meledak; pekerja muncul di kereta (awan jamur) | loop/perancah, padang rumput |

**Statistik durasi shot** (n=15; dihitung dari frame awal sampai sebelum transisi berikutnya, transisi tidak dihitung): median 2.93s, rata-rata 4.00s, min 0.93s, maks 10.67s, shot <1 dtk: 1 (7%), shot <2 dtk: 3 (20%). Rata-rata paruh pertama 3.87s vs paruh kedua 4.12s. Jumlah transisi 14; panjang transisi median 10 f (min 1, maks 19); hard cut: 1.

**Ritme**: durasi per shot (dtk) berurutan 2,70 / 3,97 / 2,67 / 5,70 / 4,70 / 1,07 / 6,27 / 2,93 / 2,47 / 0,93 / 5,73 / 2,73 / 1,63 / 5,87 / 10,67. Shot TIDAK memendek monoton menuju klimaks: pola "panjang-pendek" per beat cerita; shot pendek (1,07 dtk f630-661 tawa pesaing; 0,93 dtk f1026-1053 naik ke kereta; 1,63 dtk f1331-1379 mobil terbalik) dipakai untuk aksi cepat (hard cut / quick dissolve), shot panjang untuk eksposisi dan reveal (6,27 dtk malam menyelinap, 5,87 dtk lintasan, 10,67 dtk loop + ledakan). Klimaks justru **melambat**: shot terakhir 10,67 dtk (35% shot terpanjang) dengan kamera mengikuti gerak kereta lalu diam saat ledakan.

## B. Kamera

Metode sama dengan video 07: Shi-Tomasi 300 titik, LK piramida, `estimateAffinePartial2D` RANSAC 2 px, pada 360x640. Karena latar 3D (taman, rel) berparalaks kuat, banyak segmen punya inl<0,6 dan angkanya perkiraan (diberi bintang).

### B1. Segmen gerak kamera (otomatis, diverifikasi visual)

Konvensi: zoom = faktor skala total segmen (>1 push-in, <1 pull-out); pan = % lebar layar total, + = kamera ke kanan; tilt = % tinggi layar total, + = kamera naik; roll = derajat total (+ = isi gambar berputar searah jarum jam di layar). Inl = rata-rata rasio inlier LK; **inl < 0,6 = gerak 3D berparalaks (crane/orbit/fly-through), angka similarity hanya perkiraan kasar**. Kecepatan puncak = nilai maks pada kurva yang dihaluskan 5 frame.

| frame | dtk | f | gerak | zoom total | pan % | tilt % | roll ° | puncak zoom x/dtk | puncak pan %/dtk | puncak roll °/dtk | inl | easing (fit) | puncak kecepatan di |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0-52 | 0.00-1.77 | 53 | pull-out | 0.26 | -22.6 | 23.9 | 4.5 | 11.34 | 60 | 10 | 0.60 | - | 57% durasi |
| 57-67 | 1.90-2.27 | 11 | pull-out | 0.98 | 0.4 | -0.0 | -0.3 | 1.39 | 3 | 2 | 0.87 | - | 27% durasi |
| 86-129 | 2.87-4.33 | 44 | diagonal kiri/naik | 2.53 | -99.4 | 58.3 | 5.1 | 3.44 | 187 | 27 | 0.31* | ease-in-out(smoothstep) | 52% durasi |
| 138-166 | 4.60-5.57 | 29 | diagonal kanan/turun | 1.34 | 38.2 | -27.7 | -1.4 | 1.67 | 72 | 7 | 0.55* | ease-in-out(smoothstep) | 55% durasi |
| 181-190 | 6.03-6.37 | 10 | tilt turun | 1.05 | 0.4 | -4.4 | 0.2 | 1.18 | 17 | 1 | 0.68 | linear | 40% durasi |
| 216-241 | 7.20-8.07 | 26 | push-in | 1.28 | -5.8 | -4.7 | -0.8 | 2.43 | 39 | 7 | 0.46* | ease-in(cubic) | 85% durasi |
| 352-377 | 11.73-12.60 | 26 | push-in | 1.20 | 7.2 | -3.7 | 1.6 | 1.30 | 12 | 3 | 0.90 | linear | 57% durasi |
| 385-453 | 12.83-15.13 | 69 | push-in | 2.59 | -44.5 | 25.6 | -6.7 | 2.06 | 33 | 7 | 0.78 | linear | 35% durasi |
| 489-546 | 16.30-18.23 | 58 | pull-out | 0.57 | -12.4 | 8.5 | 6.2 | 2.59 | 14 | 9 | 0.69 | - | 74% durasi |
| 550-606 | 18.33-20.23 | 57 | push-in | 3.86 | -0.3 | -16.6 | 0.4 | 2.75 | 13 | 1 | 0.72 | ease-in-out(smoothstep) | 19% durasi |
| 632-656 | 21.07-21.90 | 25 | pan kanan | 1.11 | 9.6 | 3.6 | -0.4 | 1.20 | 16 | 1 | 0.82 | linear | 44% durasi |
| 676-745 | 22.53-24.87 | 70 | tilt naik | 0.80 | -5.4 | 18.8 | -0.1 | 1.18 | 13 | 3 | 0.79 | linear | 54% durasi |
| 771-817 | 25.70-27.27 | 47 | push-in | 1.86 | 3.4 | -18.0 | -4.3 | 1.83 | 18 | 7 | 0.58* | ease-in-out(smoothstep) | 64% durasi |
| 826-856 | 27.53-28.57 | 31 | tilt turun | 1.01 | 0.5 | -22.5 | -0.4 | 1.10 | 33 | 1 | 0.76 | linear | 87% durasi |
| 865-917 | 28.83-30.60 | 53 | push-in | 1.71 | 0.4 | 5.8 | 0.1 | 1.49 | 8 | 1 | 0.84 | linear | 28% durasi |
| 969-995 | 32.30-33.20 | 27 | push-in | 1.55 | 11.1 | 4.9 | -3.0 | 2.12 | 20 | 5 | 0.79 | ease-in-out(smoothstep) | 44% durasi |
| 1032-1049 | 34.40-35.00 | 18 | pan kanan | 1.00 | 11.2 | -2.0 | 4.6 | 1.08 | 28 | 22 | 0.55* | ease-in-out(smoothstep) | 61% durasi |
| 1057-1159 | 35.23-38.67 | 103 | pan kanan | 1.41 | 239.3 | 12.8 | -36.6 | 3.47 | 351 | 73 | 0.67 | ease-out(cubic) | 34% durasi |
| 1180-1213 | 39.33-40.47 | 34 | pull-out | 0.70 | 0.0 | -15.0 | 0.1 | 2.50 | 53 | 2 | 0.85 | - | 79% durasi |
| 1219-1228 | 40.63-40.97 | 10 | tilt naik | 1.03 | -0.0 | 3.5 | 0.2 | 1.25 | 15 | 1 | 0.54* | linear | 70% durasi |
| 1289-1324 | 42.97-44.17 | 36 | push-in | 3.23 | 33.9 | 5.7 | 1.3 | 22.10 | 82 | 3 | 0.92 | ease-out(cubic) | 28% durasi |
| 1336-1381 | 44.53-46.07 | 46 | push-in | 2.43 | -4.2 | 6.0 | -2.0 | 4.40 | 113 | 12 | 0.58* | ease-in(cubic) | 91% durasi |
| 1390-1399 | 46.33-46.67 | 10 | push-in | 1.12 | 1.4 | -1.7 | -0.0 | 1.81 | 10 | 0 | 0.97 | ease-in-out(smoothstep) | 30% durasi |
| 1414-1520 | 47.13-50.70 | 107 | push-in | 2.38 | 46.8 | -21.5 | -27.1 | 1.92 | 32 | 20 | 0.73 | ease-in-out(quint) | 43% durasi |
| 1574-1658 | 52.47-55.30 | 85 | tilt naik | 1.46 | 8.8 | 82.2 | -4.5 | 1.48 | 50 | 4 | 0.57* | linear | 82% durasi |
| 1662-1676 | 55.40-55.90 | 15 | pull-out | 0.92 | 2.6 | 0.5 | 1.8 | 1.31 | 9 | 11 | 0.53* | - | 53% durasi |
| 1680-1871 | 56.00-62.40 | 192 | diagonal kanan/turun | 0.82 | 37.9 | -30.2 | 17.0 | 3.13 | 131 | 18 | 0.54* | ease-in-out(smoothstep) | 51% durasi |

(* = gerak 3D berparalaks; angka zoom/pan di baris ini bukan zoom optik murni.)

### B2. Statistik kamera

- Frame diam (di bawah ambang zoom <12%/dtk, pan/tilt <6%/dtk, roll <4°/dtk): **31.8%**; bergerak 68.2%. Frame valid untuk estimasi 92.8% (sisanya di dalam transisi dissolve).
- Push-in 37.5% frame, pull-out 14.2%, pan/tilt dominan 15.9%. Segmen gerak 27 buah, panjang median 36 f (1.2 dtk); masa diam antar gerak median 14 f (0,47 dtk); diam terpanjang 110 f (f242-351, menembus dissolve #3).
- Kecepatan puncak (persentil 95 / maks): zoom 2.53x/dtk / 22.1x/dtk; pan/tilt 78 / 351 % layar/dtk; roll 10.9 / 73 °/dtk (maks hampir pasti dari gerak 3D berparalaks).
- Roll: rata-rata |roll| 3.3°/dtk; roll bersih dalam satu gerakan tipikal 3-7° (maks tercatat lihat tabel B1); roll disengaja saat kamera orbit/dive, bukan goyang.
- Shake handheld: tidak ada. Simpangan frekuensi tinggi (high-pass 9 frame) pada frame diam median 0,55 px (720 px lebar; kisaran per shot 0,06-1,2 px, 2,8 px pada shot 5 karena gerak karakter dalam kamera diam) - praktis nol.

### B2b. Gerakan utama (frame, besar, bentuk)

| frame | gerak | angka | bentuk |
|---|---|---|---|
| 0-52 | pull-out + crane naik dari MS pekerja ke WS lintasan | zoom 0,26 (3,8x mundur) dalam 53 f; puncak 11,3x/dtk di f~30; tilt +24%, pan -23% | ease-in-out sangat tajam (kecepatan puncak di 58% durasi) |
| 86-129 | orbit/crane turun mengitari perancah (3D) | zoom 2,5x, pan -99%w (puncak 187%/dtk), tilt +58%, roll +5° (puncak 27°/dtk), inl 0,31 | smoothstep, puncak 52% durasi |
| 138-166 | dive + push-in ke pekerja | zoom 1,34x, pan +38%, tilt -28% | smoothstep |
| 216-241 | push-in lambat ke papan tulis; lalu **diam 110 f** (f242-351) | zoom ~1,1-1,3x dalam 26 f (inl 0,46: angka tidak andal; visual: push pelan, laju naik menjelang akhir) | ease-in |
| 385-453 | push-in + pan kiri ke pekerja di ujung rel (parallax) | zoom 2,59x, pan -44,5%w, tilt +25,6%, roll -6,7° dalam 69 f | linear dalam skala log (konstan ~1,5%/f) |
| 489-546 | pull-out + tilt naik + roll +6° ke loop berbulan | zoom 0,57, tilt +8,5% | puncak 74% durasi (mendarat lambat) |
| 550-606 | push-in 3,86x ke pekerja (CU) | 3,86x dalam 57 f; laju konstan ~2,5x/dtk selama 32 f lalu ease-out 17 f | smoothstep dalam skala log |
| 632-656 | pan kanan pelan di CU pesaing | +9,6%w dalam 25 f | linear |
| 676-745 | tilt naik 18,8% (0,80x) mengikuti loop yang meremas | 70 f | linear |
| 771-817 | push-in + roll -4° ke pesaing | zoom 1,86x dalam 47 f | smoothstep |
| 826-856 | tilt turun 22,5% | 31 f, puncak 87% durasi (makin cepat) | ease-in |
| 865-917 | push-in karpet merah | 1,71x dalam 53 f (konstan 1%/f) | linear (log) |
| 969-995 | push-in ke kereta | 1,55x dalam 27 f | smoothstep |
| 1057-1159 | **fly-over 3D**: dari dalam kereta naik hill, pan kanan, tilt/ roll | pan 239%w, roll -36,6° (puncak 73°/dtk), zoom 1,41 dalam 103 f (3,4 dtk), puncak pan 351%/dtk di f~1092 | ease-out kubik (puncak di 34% durasi) |
| 1180-1213 | pull-out 0,7x + tilt turun 15% (loop kurus di hill) | 34 f | puncak 79% durasi |
| 1289-1324 | **punch-in** mobil mint | zoom 3,23x dalam 36 f, tapi 85% terjadi dalam 18 f (f1292-1310): kumulatif f1292=1,05, f1295=1,26, f1298=1,69, f1301=2,31, f1304=2,90, f1307=3,19, f1310=3,20; puncak 22x/dtk | ease-out cepat (punch) lalu berhenti mati |
| 1336-1381 | push-in saat mobil merah terbang/terbalik | 2,43x dalam 46 f, tilt +6% | ease-in kubik, puncak 91% durasi |
| 1414-1520 | push-in + pan kanan + roll -27° ke loop & jejak kereta | 2,38x, pan +46,8%, tilt -21,5% dalam 107 f (3,6 dtk) | ease-in-out kuintik, puncak 43% durasi |
| 1574-1658 | tilt naik 82% mengikuti kereta menanjak hairpin | 85 f (2,8 dtk), 1,46x | linear, puncak 82% durasi |
| 1680-1871 | sapuan diagonal panjang mengikuti kereta terbalik, menuju menara | 192 f (6,4 dtk): pan +38%, tilt -30%, roll +17°, zoom 0,82; puncak pan 131%/dtk (f~1775-1800) | smoothstep; kamera berhenti diam di f1800-1830 sebelum ledakan |

Diam: f57-85 (29 f setelah crane), f242-351 (110 f), f454-488 (35 f), f918-968 (51 f), f996-1031 (36 f), f1229-1288 (60 f), f1521-1573 (53 f). Parallax latar-vs-karakter jelas pada f86-166, f385-453, f1057-1159 (inl<0,6); karakter dipertahankan di tengah layar oleh kamera (tracking) pada f1056-1159 dan f1680-1871 (kamera mengikuti kereta).

### B3. Rangkuman 1 detik (kurva penuh per frame ada di JSON: `camera_per_frame`)

| dtk | zoom x/dtk | pan %w/dtk | tilt %h/dtk | roll °/dtk | inl |
|---|---|---|---|---|---|
| 0-1 | 0.64 | -8.7 | 7.1 | 4.0 | 0.60 |
| 1-2 | 0.43 | -13.8 | 17.2 | 0.6 | 0.65 |
| 2-3 | 0.97 | -2.0 | 1.9 | 0.0 | 0.89 |
| 3-4 | 2.21 | -96.3 | 51.2 | 1.7 | 0.20 |
| 4-5 | 1.19 | 15.5 | -6.9 | 3.2 | 0.69 |
| 5-6 | 1.22 | 22.9 | -16.1 | -1.7 | 0.68 |
| 6-7 | 1.06 | 0.4 | -4.6 | 0.3 | 0.78 |
| 7-8 | 1.28 | -5.7 | -4.4 | -1.1 | 0.52 |
| 8-9 | 1.01 | -0.1 | -0.5 | 0.4 | 0.98 |
| 9-10 | 1.00 | -0.0 | 0.0 | 0.1 | 0.99 |
| 10-11 | 1.01 | -0.7 | -0.6 | -0.6 | 0.95 |
| 11-12 | 1.07 | 2.5 | -1.1 | 0.3 | 0.93 |
| 12-13 | 1.20 | 4.8 | -2.4 | 0.9 | 0.92 |
| 13-14 | 1.68 | -22.7 | 12.6 | -4.5 | 0.73 |
| 14-15 | 1.48 | -19.8 | 11.8 | -1.9 | 0.80 |
| 15-16 | 1.00 | 0.4 | 0.0 | 0.1 | 0.86 |
| 16-17 | 0.92 | -4.8 | 0.8 | 4.9 | 0.77 |
| 17-18 | 0.67 | -7.3 | 6.7 | 1.4 | 0.60 |
| 18-19 | 1.50 | -0.8 | -5.1 | -0.2 | 0.83 |
| 19-20 | 2.23 | 0.2 | -10.0 | 0.4 | 0.65 |
| 20-21 | 1.08 | -0.0 | -0.3 | 0.2 | 0.96 |
| 21-22 | 1.13 | 10.3 | 3.9 | -0.4 | 0.81 |
| 22-23 | 0.93 | -1.8 | 2.0 | 0.2 | 0.93 |
| 23-24 | 0.90 | -3.2 | 8.4 | 0.1 | 0.84 |
| 24-25 | 0.95 | -0.6 | 9.7 | -0.3 | 0.65 |
| 25-26 | 1.07 | 0.7 | -1.7 | -0.2 | 0.86 |
| 26-27 | 1.63 | 3.2 | -15.0 | -2.7 | 0.54 |
| 27-28 | 1.09 | -0.9 | -8.1 | -1.5 | 0.74 |
| 28-29 | 1.04 | 0.9 | -15.2 | -0.2 | 0.78 |
| 29-30 | 1.44 | 0.2 | 2.0 | 0.1 | 0.86 |
| 30-31 | 1.14 | 0.3 | 4.5 | 0.1 | 0.85 |
| 31-32 | 1.03 | -0.0 | 0.4 | 0.3 | 0.97 |
| 32-33 | 1.48 | 8.9 | 4.0 | -2.4 | 0.81 |
| 33-34 | 1.09 | 2.5 | 1.2 | -0.8 | 0.96 |
| 34-35 | 1.00 | 11.4 | -2.0 | 4.7 | 0.69 |
| 35-36 | 0.69 | 91.3 | 19.3 | -30.2 | 0.49 |
| 36-37 | 1.13 | 155.1 | 10.5 | -7.9 | 0.47 |
| 37-38 | 1.42 | -6.9 | -16.9 | 1.5 | 0.87 |
| 38-39 | 1.31 | -0.1 | -0.1 | 0.0 | 0.98 |
| 39-40 | 0.99 | -0.6 | -26.9 | -0.4 | 0.91 |
| 40-41 | 0.75 | 0.7 | 15.2 | 1.1 | 0.71 |
| 41-42 | 1.02 | 2.1 | 0.0 | -0.2 | 0.69 |
| 42-43 | 1.04 | 3.6 | 0.1 | -0.1 | 0.99 |
| 43-44 | 3.22 | 32.5 | 5.5 | 1.3 | 0.93 |
| 44-45 | 1.20 | 3.4 | -4.3 | -2.0 | 0.54 |
| 45-46 | 2.06 | -6.0 | 10.7 | -0.1 | 0.67 |
| 46-47 | 1.15 | 1.6 | -1.7 | 0.0 | 0.96 |
| 47-48 | 1.23 | 3.2 | 0.6 | -1.1 | 0.94 |
| 48-49 | 1.61 | 13.1 | 0.3 | -7.0 | 0.69 |
| 49-50 | 1.28 | 23.2 | -12.5 | -14.7 | 0.62 |
| 50-51 | 0.95 | 7.8 | -10.6 | -4.8 | 0.75 |
| 51-52 | 1.01 | -0.1 | -0.0 | -0.2 | 0.99 |
| 52-53 | 1.02 | -0.1 | 6.8 | -0.3 | 0.91 |
| 53-54 | 1.16 | 5.2 | 29.4 | -2.3 | 0.57 |
| 54-55 | 1.17 | 3.2 | 39.7 | -1.9 | 0.46 |
| 55-56 | 0.97 | 3.5 | 7.3 | 1.9 | 0.53 |
| 56-57 | 1.86 | -3.5 | 1.2 | 5.1 | 0.45 |
| 57-58 | 1.07 | -15.9 | 2.5 | 8.0 | 0.57 |
| 58-59 | 0.52 | -17.4 | -40.0 | 9.3 | 0.46 |
| 59-60 | 1.56 | 82.7 | -11.6 | 1.9 | 0.35 |
| 60-61 | 1.37 | 18.3 | 4.0 | -1.3 | 0.70 |
| 61-62 | 0.44 | -25.2 | 11.0 | -6.2 | 0.59 |
| 62-63 | 0.83 | 1.0 | 2.9 | 1.0 | 0.91 |
| 63-63 | 1.04 | 3.6 | -1.1 | 0.9 | 0.98 |

### B4. Fungsi easing yang bisa ditiru (t = 0..1 pada durasi gerak)

- **crane pembuka**: z(t)=1-0,74*smoothstep(t) (zoom 0,26 dalam 53 f), puncak kecepatan di t=0,58 (11x/dtk).
- **ease-in menuju adegan diam**: push-in pelan ~1,2x dalam 26 f (ease-in), lalu tahan 110 f (kamera diam benar-benar 0 px).
- **punch-in kejutan**: z(t) = 1+2,2*(1-(1-t)^3) hanya pada t<=0,5 (18 f), lalu tetap; kumulatif per 3 f: 1,05 / 1,26 / 1,69 / 2,31 / 2,90 / 3,19 / 3,20. Puncak 22x/dtk.
- **push-in log-linear**: z(t)=exp(ln(Z)*t), Z=1,71 (T=53 f) atau Z=2,59 (T=69 f); kecepatan konstan 1,0-1,5%/f.
- **push-in 3,86x**: laju ln konstan 0,03/f selama 32 f lalu ease-out 17 f (hampir smoothstep dalam skala log).
- **fly-over**: pan(t)=239%*easeOutCubic(t), T=103 f, roll(t)=-36,6°*t, zoom 1,41x; puncak kecepatan pan di t=0,34 (351%/dtk).
- **tilt mengikuti objek naik**: tilt(t)=82%*t (linear), T=85 f, zoom 1,46x.
- **kamera diam**: jitter 0,06-0,7 px (shake 0), tidak ada handheld.

## C. Aksi / animasi karakter

### C1. Adegan demi adegan (frame/detik)

Tokoh: bola putih bertopi merah (pekerja) dan pesaing berjas krem; wajah dengan mata titik/alis; mulut berubah bentuk (senyum lebar, datar, tertawa); tidak ada lip-sync.

1. **f0-80 (0-2,7 dtk)**: pekerja memukul rel dengan palu. **Anticipation**: f0-4 tangan mengangkat palu; f4-12 palu naik ke atas kepala (8 f, tahan); f12-16 ayun turun (4 f); f16-20 palu menyentuh rel, lutut menekuk dan tubuh membungkuk (squash ringan); f20-28 ia berdiri, kepala menoleh ke kamera sambil kamera menarik mundur. Palu menyentuh rel pada f~16, **kata "bent" muncul f8 -> antisipasi mendahului kata 8 f; benturan ~8 f setelah kata**. Alat mengayun sebagai secondary motion pada pergelangan. f40-44: garis lintasan loop "tergambar" dari kiri ke kanan dalam 5 f (wipe-on; "loop shape" f45).
2. **f87-205 (2,9-6,8 dtk)**: kamera mengitari perancah; kereta merah (f91-96) berayun di tali, pekerja kecil di panggung (f101-111) lalu turun ke platform; kereta terbalik menggantung di kiri (f121-145), pekerja berdiri berkacak pinggang. Push-in f138-166 ke wajah: **senyum lebar (f160-181, gigi terlihat)**, f185-197 senyum luruh jadi datar/setengah kelopak (ekspresi berubah dalam ~12 f), tangan menahan kotak kayu berlaci; saat "it cost him everything" (f165-181) bersamaan dengan senyum -> datar di f185-197 (**ekspresi menyusul kata ~5 f**). Dissolve f202-215.
3. **f216-295 (7,2-9,8 dtk)**: pesaing (kanan; papan tulis berpola loop di kiri) berdiri, kepala miring, seringai kecil (f240-295), diam sampai f295; kamera diam 54+ f. Ekspresi tahan sebagai pose "licik".
4. **f307-477 (10,2-15,9 dtk)**: malam; lintasan dengan banner "OPENING TOMORROW"; kereta merah bergulir turun lintasan (f345-405) dan **menggilas kaleng soda** (f375-405, kata "crushed" f375: **aksi bersamaan dengan kata**); pekerja kecil muncul di kejauhan (f405), mendekat; f435-465 kepalanya bergoyang/menoleh (kata "miss" f435), mengambil palu (f465 "grabs": **tangan meraih palu bersamaan dengan kata**), memegangnya (f480 "hammer"). Ekspresi: panik -> menyeringai.
5. **f489-629 (16,3-21 dtk)**: bulan putih besar; pekerja berpose berdiri tegak; kamera tilt naik dari spotlight tanah ke loop berbulan (f540-570), lalu push-in ke pekerja (f550-606); pekerja **mengangkat alis, mulut garis datar** pada "doing? Not really." (f585-615), pose tahan 24 f.
6. **f630-661 (21-22 dtk) hard cut**: pesaing di teleskop; kepala miring, mata menyipit, lalu tertawa lebar f644-662 (mulut terbuka, kepala terangguk 3-4 kali tiap 4-5 f): **mulai tertawa f644 = kata "laughs," (f644)**, tepat bersamaan.
7. **f671-858 (22,4-28,6 dtk)**: pekerja kecil di kiri menyelinap, memutar engkol (f690: "cranks"), loop menyempit dari lingkaran ke oval tinggi-kurus (f735-795, ~60 f; animasi bentuk, bukan potongan); f810-840 pesaing mengayunkan kedua tangan ke bawah seperti mematahkan ranting pada "snap ... twig" (f825-840, **bersamaan**), ekspresi senyum puas.
8. **f859-946 (28,6-31,5 dtk)**: pagi; karpet merah, tokoh-tokoh berbaris, balon merah naik (f900-945, secondary motion naik 3-4 px/f); konfeti statis.
9. **f947-1020 (31,6-34 dtk)**: pemilik (jas, tangan terangkat) dan pekerja di dekat kereta merah; f975-1000 kamera push 1,55x; pemilik mengangkat tangan (f990-1005), gerak kepala kecil pada keduanya.
10. **f1026-1053 (34,2-35,1 dtk)**: pekerja melompat naik ke kereta (f1026-1046), duduk (f1046), tersenyum tertutup (f1049-1053); aksi 28 f; kata "climbs" f1026 -> "into his" f1035: **aksi mendahului kata ~0-9 f**.
11. **f1056-1227 (35,2-40,9 dtk)**: dalam kereta, tersenyum memejam (f1070-1090), badan terguncang naik hill; kamera fly-over (pan 239%, roll -37° f1065-1093); langit putih silau (f1093-1110); f1110-1220 lihat loop tinggi-kurus di kejauhan, pekerja tidak lagi terlihat (POV), hanya kamera yang bergerak.
12. **f1245-1326 (41,5-44,2 dtk)**: jalan raya; mobil mint merayap (f1245-1300) lalu push-in 3,2x (f1289-1310) ke bumper dengan kilap lampu putih (f1320-1326: bintang pantulan di grill); tokoh putih terlihat di kursi pengemudi.
13. **f1331-1379 (44,4-46 dtk)**: mobil merah melaju 60 mph; debu (f1350: awan tebal 25% layar) ; f1356-1380 mobil terbang berputar dan hancur: serpihan hitam kecil (partikel) beterbangan.
14. **f1391-1566 (46,4-52,2 dtk)**: lintasan loop dari jauh; kereta melaju di rel dengan jejak cahaya emas di loop (f1485-1560, panjang jejak 20-30% layar); "crushed the dummy" f1530.
15. **f1575-1894 (52,5-63,1 dtk)**: kereta merah memanjat hairpin (f1574-1658), jejak cahaya oranye (f1665-1695); **kereta terbalik di puncak loop, pekerja terbalik di kereta, kepala menggantung** (f1710-1750, mengambang kebalikan gravitasi); f1750-1790 kereta turun tanpa jatuh ("without scratch"); f1795-1830 menara pesaing jauh; **f1832-1841 ledakan**: kilatan putih (frame f1841 >0,8 pada 32% piksel), bola api membesar f1835-1849, awan jamur f1857-1894 dengan cincin kejut putih (f1869-1881, perkiraan visual ~15% lebar); **pekerja muncul dari bawah-kiri (f1843-1860) memandang** dengan topi merah dan senyum puas (f1877+: mata setengah tertutup, ekspresi 'datar-bangga'). Ledakan dimulai ~5-8 f setelah kata "hits" (f1827): **aksi menyusul kata**.

**Hubungan aksi-narasi**: aksi emotif/benda terjadi **bersamaan** dengan kata (crushed f375, grabs f465, laughs f644, snap f825); anticipation fisik (palu f4-12) **mendahului** kata 4-12 f; ekspresi berubah **menyusul** frasa 4-8 f (it cost him everything); ledakan **menyusul** kata 5-8 f. Jeda narasi bertepatan dengan hold komedi (f606-629 pekerja diam 24 f, f242-351 pesaing diam).

**Gerak kontinu vs momen diam**: hampir tak pernah benar-benar diam (hanya 4% frame dengan residu <0,4%), tapi ada pose tahan 24-110 f dengan gerak idle kecil.

### C2. Gerak independen (setelah kompensasi kamera) per shot

Residu = persentase piksel yang berubah >0,08 luminans setelah frame sebelumnya diwarp dengan gerak kamera yang diestimasi (mengukur gerak karakter/benda + parallax 3D). "diam" = frame dengan residu <0,4% area.

| shot | residu median % area | p90 % | frame "diam" (<0,4%) | kamera diam % |
|---|---|---|---|---|
| 1 | 6.5 | 12.6 | 0% | 25% |
| 2 | 12.3 | 29.3 | 0% | 31% |
| 3 | 0.8 | 15.9 | 31% | 68% |
| 4 | 13.1 | 19.4 | 1% | 44% |
| 5 | 6.6 | 15.7 | 9% | 18% |
| 6 | 8.0 | 10.8 | 0% | 22% |
| 7 | 5.9 | 12.5 | 1% | 20% |
| 8 | 7.1 | 21.7 | 0% | 40% |
| 9 | 3.3 | 12.0 | 3% | 64% |
| 10 | 18.9 | 28.4 | 0% | 36% |
| 11 | 8.5 | 23.7 | 0% | 15% |
| 12 | 1.5 | 5.1 | 0% | 56% |
| 13 | 11.6 | 30.1 | 0% | 10% |
| 14 | 5.7 | 15.4 | 18% | 34% |
| 15 | 11.6 | 24.7 | 0% | 9% |

**Ringkas**: median residu seluruh video 8.1% area; hanya 4.1% frame (berbobot durasi shot) yang benar-benar tanpa gerak independen, dan shot yang 100% tidak pernah diam: 10 dari 15. Catatan: tokoh kecil (<5% tinggi layar) di shot lebar bisa bergerak di bawah ambang 0,4% area, jadi angka "diam" cenderung terlalu besar, bukan terlalu kecil, untuk adegan lebar. Artinya karakter hampir tidak pernah "beku": selalu ada gerak kecil (napas, kedip, miring kepala, ayun lengan) di atas pose tahan.

## D. Cahaya & warna

Cahaya dihitung dari luminans thumbnail 180x320 per frame; D1 = rata-rata per shot. Rujukan "fokus": shot malam 4,5,6,7 (satu sumber terang di tengah latar navy) vs siang 2,3,8,9,11-15.

### D1. Per shot

Luminans = 0,2126R+0,7152G+0,0722B (0-1), rata-rata semua frame shot. "Rasio sorot:latar" = rata-rata 10% piksel terterang / rata-rata 90% sisanya. "Luar:dalam" = rata-rata luminans piksel <=0,8 dibanding piksel >0,8 (hanya bila >0,5% area terang). "Sorot" = area di mana luminans yang diblur σ=6px > rata-rata+1σ.

| shot | L rata | p5 | p50 | p95 | >0,8 % | maks>0,8 % | >0,5 % | maks>0,5 % | sorot:latar | luar:dalam | sorot area % | sorot pusat (x,y) | vinyet (tengah:tepi) | R/B sorot | R/B bayangan |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.42 | 0.17 | 0.42 | 0.63 | 0.9 | 3 | 29 | 38 | 1.71 | 0.43 | 17 | [0.5, 0.51] | 1.37 | 0.86 | 1.02 |
| 2 | 0.48 | 0.18 | 0.45 | 0.87 | 10.3 | 20 | 41 | 48 | 1.99 | 0.48 | 17 | [0.53, 0.59] | 1.11 | 1.12 | 1.03 |
| 3 | 0.46 | 0.16 | 0.45 | 0.84 | 6.5 | 7 | 39 | 46 | 2.00 | 0.49 | 14 | [0.6, 0.52] | 1.19 | 1.05 | 0.23 |
| 4 | 0.28 | 0.04 | 0.23 | 0.67 | 2.7 | 7 | 16 | 31 | 3.13 | 0.29 | 15 | [0.55, 0.4] | 1.32 | 1.05 | 0.47 |
| 5 | 0.28 | 0.08 | 0.25 | 0.63 | 3.1 | 8 | 10 | 25 | 2.82 | 0.29 | 14 | [0.47, 0.61] | 1.43 | 1.05 | 0.29 |
| 6 | 0.30 | 0.12 | 0.25 | 0.73 | 4.1 | 5 | 13 | 14 | 2.86 | 0.31 | 15 | [0.46, 0.7] | 1.22 | 1.12 | 0.37 |
| 7 | 0.24 | 0.08 | 0.20 | 0.49 | 1.6 | 4 | 6 | 17 | 2.74 | 0.26 | 14 | [0.54, 0.55] | 1.30 | 0.86 | 0.31 |
| 8 | 0.41 | 0.16 | 0.35 | 0.79 | 4.7 | 7 | 31 | 41 | 2.26 | 0.42 | 19 | [0.37, 0.52] | 1.37 | 1.05 | 1.60 |
| 9 | 0.50 | 0.20 | 0.45 | 0.97 | 17.0 | 23 | 39 | 50 | 2.15 | 0.44 | 14 | [0.71, 0.68] | 1.20 | 1.01 | 0.97 |
| 10 | 0.33 | 0.10 | 0.31 | 0.66 | 2.0 | 2 | 19 | 23 | 2.42 | 0.35 | 19 | [0.37, 0.55] | 1.26 | 1.13 | 1.00 |
| 11 | 0.44 | 0.12 | 0.46 | 0.71 | 3.9 | 21 | 38 | 68 | 1.80 | 0.47 | 16 | [0.67, 0.26] | 1.01 | 1.02 | 1.03 |
| 12 | 0.45 | 0.27 | 0.44 | 0.71 | 3.6 | 7 | 26 | 38 | 1.78 | 0.48 | 14 | [0.41, 0.43] | 1.22 | 1.09 | 0.69 |
| 13 | 0.54 | 0.16 | 0.55 | 0.84 | 12.9 | 20 | 58 | 80 | 1.70 | 0.58 | 21 | [0.59, 0.17] | 0.77 | 0.94 | 1.08 |
| 14 | 0.53 | 0.33 | 0.51 | 0.84 | 6.5 | 8 | 53 | 59 | 1.73 | 0.56 | 17 | [0.47, 0.42] | 1.18 | 1.01 | 0.56 |
| 15 | 0.49 | 0.15 | 0.51 | 0.79 | 6.8 | 32 | 50 | 83 | 1.80 | 0.53 | 17 | [0.58, 0.33] | 1.09 | 0.92 | 1.14 |

### D2. Ringkasan seluruh video (semua frame)

- Luminans rata-rata frame: <0,25 = **13.0%**; 0,25-0,5 = **64.1%**; >0,5 = **22.9%** (rata-rata 0.41).
- Persentil rata-rata per frame: p5 0.16, p50 0.40, p95 0.73. Piksel >0,8: rata-rata 5.3% (maks satu frame 32%); piksel >0,5: rata-rata 33% (maks 83%).
- Rasio sorot:latar (top10%/sisa): rata-rata 2.16, median 1.97, frame dengan rasio >=3: 8%, >=4: 0%. Luar:dalam rata-rata 0.43. Area sorot rata-rata 16% layar. Vinyet tengah:tepi rata-rata 1.20.

**Pengamatan arah/warna**:
- **Malam (shot 4,5,6,7)**: sumber utama bulan putih-biru besar (diameter ~10-12% lebar, bloom lembut ~2x diameter), lampu hangat string-light, spotlight tanah putih-kuning, cincin loop beremisi putih-biru; bayangan lembut, arah dari bulan (atas, depan-samping). Luminans rata-rata 0,24-0,30, p5 0,04-0,12, p95 0,49-0,73, sorot:latar 2,7-3,1, luar:dalam 0,26-0,31 (artinya area luar sorot hanya sekitar 30% dari yang di dalam), vinyet tengah:tepi 1,22-1,43 (vinyet nyata), sorot area 14-15% layar di pusat (x 0,46-0,55, y 0,40-0,70). Kontras warna: R/B sorot 0,86-1,12 (putih-biru netral) vs bayangan 0,29-0,47 (navy pekat).
- **Siang (shot 2,3,8,9,11-15)**: matahari tinggi di sebelah kanan-belakang; bayangan keras bertepi tajam, panjang 1-2x tinggi benda (mobil f1340: bayangan melebar ke kiri-bawah; pekerja di rumput f216-295: bayangan di kanan bawah); langit gradasi biru jenuh dengan lens flare/silau putih di langit atas (f1090-1112: rata-rata 15% piksel >0,8, maks 21%); bloom ringan pada jejak cahaya dan awan putih. Rim light kuning pada kayu (f307-477 oranye hangat).
- **Efek cahaya**: jejak cahaya emas/oranye (f1485-1695, panjang 20-30% layar, lebar 2-3%), cincin kejut ledakan, bola api (bloom ~25% layar, f1835-1855), tidak ada berkas volumetrik/kabut kecuali kabut malam tipis di tanah (shot 7, bawah 30% layar lebih terang-ungu).
- **Grading**: saturasi HSV 0,48; biru jenuh, hijau kuning, merah kereta; bayangan siang kebiruan.

**Fokus vs menyebar**: shot malam punya sorot:latar 2,7-3,1, luar:dalam 0,26-0,31, rata-rata L 0,24-0,30 dan hanya 6-13% piksel >0,5 (shot 5-7) - yang paling dekat dengan "satu sumber dominan + sisa redup" dalam kedua video. Tetapi tidak ada frame dengan sorot:latar >=4 (0%); siang 1,7-2,3 (menyebar, 26-58% piksel >0,5). Rata-rata L seluruh video 0,41 (13% frame <0,25).

**Target ideal**: rata-rata L 0,15-0,28; p5 <=0,04; p95 0,75-0,90; piksel>0,8 3-8%; piksel>0,5 <=15-20%; sorot:latar >=4; luar:dalam <=0,2; sorot 8-12% layar; vinyet >=1,4; R/B sorot 1,0-1,5 vs bayangan 0,3-0,5; bloom 5-12% lebar layar.

## E. Efek & grafis

Ukuran subtitle diukur pada piksel putih bertepi gelap di pita y=862-944 (resolusi 720x1280): tinggi kotak teks median 36 px, lebar median 173 px (p10 95 px, p90 401 px). Perubahan teks terdeteksi 188 kali = 2.98 perubahan/dtk; selang median 10 f (0.33s), p10 3 f, p90 17 f (termasuk beberapa positif-palsu dari perubahan latar putih; angka = batas atas).

- **Subtitle**: sama dengan video 07: putih bold sans-geometris dengan tepi hitam 3-4 px, tengah horizontal, pusat y=70% tinggi (y~900/1280), tinggi kotak 36 px, 2-3 kata, ganti dalam 1 frame tanpa animasi, tanpa penekanan warna; lebih rapat: ~3,0 perubahan/dtk (selang median 10 f).
- **Teks/kartu judul**: tidak ada overlay; teks dunia: banner "GRAND OPENING"/"OPENING TOMORROW", plang "FIRST!" di kereta, tulisan "UPSIDE-DOWNER".
- **Partikel**: konfeti (f860-940), debu kuning-putih (f1350-1380, ~25% layar), serpihan hitam kecil mobil (f1360-1380), ledakan + awan jamur + cincin kejut (f1832-1894), jejak cahaya emas rel (f1485-1695).
- **Retakan**: tidak ada. **Flash putih**: f1832-1841 (ledakan) dan lens flare f1093-1110 - bukan transisi. **Getar**: tidak ada. **Motion blur**: tidak terlihat; frame tajam walau kamera 190-350%/dtk (render game tanpa blur kamera); hanya jejak cahaya yang di-"paint". **DOF**: tidak ada pada tokoh; jauh/dekat sama tajam. **Grain**: tidak ada. **Vinyet**: 1,0-1,4 (malam 1,3-1,4). **Grading**: kontras tinggi, hijau/biru jenuh, malam teal-navy.

## F. Resep (aturan berangka)

1. **Transisi**: 14 sambungan/63,2 dtk = 1 per 4,5 dtk; 78% dissolve 8-19 f (median 9,5 f; 0,32 dtk), 14% quick dissolve 4-5 f, 1 hard cut pada beat komedi. Jangan memakai flash putih untuk sambungan; flash hanya untuk ledakan.
2. **Hard cut**: hanya sesudah pose tahan datar 24 f dan jeda suara 20 f, ke shot pendek 1,07 dtk yang menjawab (hanya sekali, f630). Warna dasar sama dan bundar putih (bulan -> cincin) di tempat serupa.
3. **Quick dissolve 4-5 f** untuk aksi satu gerak (naik ke kereta, mobil ke mobil) dengan objek sama di bawah layar sebagai jangkar.
4. **Pembuka**: tokoh melakukan aksi dengan anticipation 12 f (angkat 4 f + tahan 8 f), pukul 4 f, squash ringan, sambil kamera pull-out 3,8x dalam 53 f (puncak 11x/dtk di f~30), lalu lintasan "tergambar" 5 f.
5. **Hold**: setelah push-in ease-in 26 f (~1,2x), tahan kamera diam sampai 110 f (3,7 dtk); gerak hanya ekspresi tokoh.
6. **Punch-in kejutan**: zoom 3,2x dalam 18 f (ease-out kubik, puncak 22x/dtk) lalu berhenti mati; pakai pada objek yang menjadi kata kunci.
7. **Push-in dramatis ke CU**: 3,9x dalam 57 f (laju ln konstan 0,03/f selama 32 f + ease-out 17 f); push biasa 1,5-1,7x dalam 27-53 f linear-log.
8. **Fly-over**: 103 f (3,4 dtk), pan 239%w, roll -37° (puncak 73°/dtk), easeOutCubic; sisanya kamera ikut tilt 82% pada 85 f saat objek naik.
9. **Roll**: 5-27° hanya saat orbit/fly-over/push panjang; kembali 0° saat diam; shake 0 (<0,7 px).
10. **Ritme**: shot median 2,9 dtk, 20% di bawah 2 dtk, satu 0,93 dtk; shot terakhir (klimaks) 10,7 dtk dengan kamera melambat + diam f1800-1830 sebelum ledakan.
11. **Ledakan**: 8 f setelah kata kunci; kilat putih (>0,8 pada 32% layar) 4-6 f, bola api membesar 14 f, awan jamur tahan 37 f; tokoh muncul dari pojok kiri-bawah 11 f setelah kilat dengan reaksi (topi) dan ekspresi 'bangga' f1877+.
12. **Subtitle**: 2-3 kata, putih tepi hitam, 36 px, pusat y=70%, ganti tanpa animasi, 3 per detik (10 f).
13. **Cahaya fokus malam**: 1 sumber putih-biru besar (bulan ~12% lebar) di pusat atas, sorot 14% area; rata-rata L 0,24-0,30, luar:dalam 0,26-0,31, vinyet 1,3-1,4; target lebih fokus: sorot:latar >=4, L 0,15-0,25.
14. **Sinkron**: anticipation 4-12 f mendahului kata; benda/aksi lucu bersamaan dengan kata (crushed, grabs, laughs, snap); ledakan 5-8 f menyusul kata; dissolve di tepi jeda suara (-10..+3 f) pada 4 dari 14 transisi.
15. **Variasi siang-malam**: malam (navy + sorot) untuk sabotase/ancaman, siang jenuh untuk pembukaan/kebenaran; transisi siang-malam dengan dissolve 10 f dan lampu hangat menjadi bulan.

