# 05 - The Job Nobody Wants in Japan

Sumber: 720x1280, 30 fps (1815 frame, 60,50 dtk), H.264, animasi 3D cel-shaded (tokoh stik berkepala bulat, kontur hitam tebal), kamera virtual 3D yang hampir tak pernah berhenti, subtitle satu kata. Narasi VO (bukan lip-sync) tentang "ruang pengasingan" perusahaan Jepang: karyawan tak bisa dipecat, sehingga dipindah ke ruang tanpa kerja.

Narasi (rekonstruksi dari subtitle): "It's impossible to get fired in Japan, but companies found something worse. Imagine your boss walks you to a tiny room with no computer and no work, just a clock ticking, a guy with his feet up scrolling his phone like vacation. Your new job, your boss says: nothing. Just sit until six and you're thinking, I'm paid for this. At first it's paradise. Then your coworkers staring when you walk past, the emails stop, your old desk already someone else's. Every Friday your boss pops his head in with a smile to ask: enjoying the new role? Still, the guy in the corner has this three years looks happier than anyone in the building ... Then one Monday you walk in and he's gone, his chair, his desk cleared, and nobody sees where he went. See, Japanese law makes it almost impossible to fire someone, so there's no law making someone miserable. So they take away your work, your friends and wait, because nobody can do nothing forever."


## A. SHOT & TRANSISI

### A1. Transisi (semua, per frame)

Deteksi: selisih histogram HSV (12x4x8) + selisih piksel rata-rata antar pasangan frame berurutan pada seluruh 1815 frame; semua kandidat diperiksa lewat strip frame. Panjang = jumlah frame dengan selisih histogram > 0,12 yang berurutan (akurasi ±1 f).

| # | frame | detik | panjang | jenis | apa yang membuatnya mulus |
|---|---|---|---|---|---|
| 1 | 72-77 | 2.40-2.57 | 6 f (0.20 s) | dissolve | Kabur (rack-focus) menutup shot 1 dan membuka shot 2: tombol merah FIRE tetap di posisi & ukuran sama (bawah-tengah) -> kecocokan benda; blur naik mulai f69. |
| 2 | 136-144 | 4.53-4.80 | 9 f (0.30 s) | dissolve | Dua karakter di tengah kedua sisi, kamera tetap push-in selama dissolve; wajah bulat bos -> dua kepala bulat. |
| 3 | 233-239 | 7.77-7.97 | 7 f (0.23 s) | dissolve | Pintu terbuka memperlihatkan ruang hijau; ruang hijau itu menjadi shot berikutnya (match 'lewat pintu', hijau bata + lantai biru sama). |
| 4 | 281-286 | 9.37-9.53 | 6 f (0.20 s) | dissolve | Baki bulat bersarang laba-laba biru -> jam dinding bulat berbingkai merah di pusat yang sama (match bentuk lingkaran). |
| 5 | 411-416 | 13.70-13.87 | 6 f (0.20 s) | dissolve | Figur berdiri vertikal di kanan -> bos berdiri vertikal di pintu; sumbu vertikal & warna biru-hijau sama. |
| 6 | 482-487 | 16.07-16.23 | 6 f (0.20 s) | dissolve | Kotak merah bos -> kubah rambut hitam karyawan di bawah layar (massa gelap bundar di bawah) lalu menjadi latar. |
| 7 | 522-527 | 17.40-17.57 | 6 f (0.20 s) | dissolve | Kubah rambut hitam di bawah -> tepi meja gelap melengkung di bawah (massa gelap bawah dipertahankan); garis kaki meja menyilang. |
| 8 | 575-579 | 19.17-19.30 | 5 f (0.17 s) | dissolve | HP di meja -> HP di tangan karyawan (layar biru gelap berukuran serupa di tengah): match benda. |
| 9 | 601-606 | 20.03-20.20 | 6 f (0.20 s) | dissolve | Wajah bundar close-up -> dua kepala bundar (kacamata hitam); petak sinar kuning di kiri hadir di kedua sisi: match warna & bentuk. |
| 10 | 640-648 | 21.33-21.60 | 9 f (0.30 s) | dissolve | Kamera tetap miring/push; kepala bundar & warna oranye-biru lanjut ke kantor putih; dissolve paling panjang kedua (9 f) karena latar berganti total. |
| 11 | 768-773 | 25.60-25.77 | 6 f (0.20 s) | zoom-through + flash putih | f758-767: push-in x1.93 + tilt-up ke ikon kotak surat di layar HP; layar putih memenuhi frame (f765-767 ~100% putih) lalu bingkai foto muncul dari putih dalam 6 f (f768-773). |
| 12 | 857-867 | 28.57-28.90 | 11 f (0.37 s) | dissolve + foreground-wipe (halaman kalender) | Kantor lebar -> kalender 'NOV FRI 11' di tengah; halaman kalender yang terbalik menutup layar di f864-875 dan f880-884 (wipe benda). |
| 13 | 998-1006 | 33.27-33.53 | 9 f (0.30 s) | dissolve | Wajah bos raksasa kanan -> wajah karyawan oranye kanan-atas; posisi wajah di sisi yang sama, petak sinar kuning masuk dari kanan. |
| 14 | 1091-1097 | 36.37-36.57 | 7 f (0.23 s) | dissolve | Petak sinar kuning di dinding -> jendela hangat kuning di gedung malam di posisi & hue yang sama (match warna-posisi); grade hijau->biru ungu. |
| 15 | 1184-1191 | 39.47-39.70 | 8 f (0.27 s) | dissolve | Jendela hangat di fasad malam (tengah) -> dua pria dengan minuman; kamera tetap turun/push. |
| 16 | 1274-1282 | 42.47-42.73 | 9 f (0.30 s) | dissolve | Dua pria close-up -> ruang kosong; pintu biru di kanan; lantai biru sama. |
| 17 | 1355-1360 | 45.17-45.33 | 6 f (0.20 s) | dissolve (match sudut) | Meja+kursi kosong dari sudut A -> meja+kursi sama dari sudut B (lebih dekat); kamera push-in kontinu, jam dinding merah di kiri atas sama. |
| 18 | 1425-1431 | 47.50-47.70 | 7 f (0.23 s) | dissolve | Meja kosong -> lorong kantor dengan dua orang tinggi (ungu & kuning) berdiri vertikal: kaki meja -> badan tinggi; bagian bawah gelap/biru -> lantai biru. |
| 19 | 1483-1492 | 49.43-49.73 | 10 f (0.33 s) | dissolve + pergeseran grade | Pintu CAREER DEVELOPMENT ROOM yang SAMA (posisi tanda sama) dari putih terang -> biru gelap-oranye dalam 10 f; mean L 0.70 -> 0.38. |

**Ringkasan transisi**: 19 transisi dalam 60,5 dtk (1 per 3,2 dtk). 18 cross-dissolve (panjang median 7 f = 0,23 dtk; rata-rata 7,4 f; min 5 f; maks 11 f; 16 dari 18 <= 9 f), 1 zoom-through ke layar putih (f758-773). **Hard cut murni = 0.** Foreground-wipe benda (halaman kalender) 2x di dalam transisi f857-884. Hampir semuanya punya jangkar pencocokan (bentuk bulat: baki -> jam, kepala -> kepala; warna: petak sinar kuning -> jendela kuning; posisi benda tetap: tombol, HP, pintu). Titik tengah dissolve jatuh <= 1,5 f dari pergantian kata subtitle pada 12 dari 19 transisi (63%; acak dengan ~10 f per kata hanya ~30%). Kamera masih bergerak > 0,1 ln/dtk (±10%/dtk) di kedua sisi dissolve pada 11 dari 19 transisi (rata-rata 0,51 ln/dtk sebelum, 0,44 sesudah) -> dissolve ditumpuk di atas gerak kamera kontinu, bukan pada jeda.

### A2. Tabel shot (titik potong = tengah dissolve)

| no | frame | dur (s) | skala | sudut | subjek / lokasi | apa yang terjadi |
|---|---|---|---|---|---|---|
| 1 | 0-75 | 2.53 | ECU->CU | rendah (setinggi meja, mendongak ~10 derajat) | Karyawan biru di balik tombol merah besar 'FIRE EMPLOYEE'; ruang shoji/tatami | Rack-focus f0-6; palu hitam (cincin kuning) muncul dari kanan f3-8, tahan ±22 f (antisipasi), turun f30-34, mengenai tombol f35-36 -> percikan merah 3 f; karyawan terlontar ke atas bersama kursi f36-45 (stretch vertikal, tangan terangkat, overshoot lalu bergoyang f41-44), atap/langit-langit top-down f45-62, jatuh kembali f62-70. |
| 2 | 76-140 | 2.17 | CU->MS | rendah (mendongak ke bos) | Bos beruban berdasi merah, duduk di balik tombol; gulungan kaligrafi 誠 | Tilt-up dari tombol ke wajah f76-98; senyum mata tertutup -> gigi (f90-110); label 'STORAGE' di tangan bergoyang f120-136 (secondary motion). |
| 3 | 141-235 | 3.17 | WS->MS | eye sedikit high | Bos + karyawan (rompi biru) berjalan menembus kubikel kantor putih; pintu 'CAREER DEVELOPMENT ROOM' | Berjalan melewati lensa; kamera tracking kiri lalu push-in x1.63 ke pintu (f207-221); bos mendorong pintu terbuka f221-232 (pintu berayun ±12 f); keringat/uap kecil di atas kepala. |
| 4 | 236-283 | 1.60 | MS | high ±45 derajat | Meja kosong, baki 'TO DO', garis lakban kuning; ruang bata hijau, petak sinar kuning | Tidak ada karakter; pan-kanan 34% lebar + push x1.7 (f236-263) lalu push x1.19. |
| 5 | 284-413 | 4.33 | ECU->MS | eye -> high | Jam dinding; lalu pria (hijau-teal) kaki naik main HP; pria biru masuk dari kanan f375 | Jam tahan ±0,5 s (f284-300, jarum detik berjalan); pull-out x0.26 + tilt-bawah 122% lebar dalam 1,37 s (f290-330); pria bergerak kecil: kaki mengetuk, scroll jempol; pria biru masuk f375-410. |
| 6 | 414-484 | 2.37 | MS | eye | Bos membuka pintu sambil membawa kotak merah | Bos tertawa; push-in x1.10 + tilt-bawah; kotak dibuka f465-480 (tutup terbalik, pita kuning). |
| 7 | 485-524 | 1.33 | MS (over-shoulder) | high ±60 derajat | Dari belakang kepala karyawan (kubah rambut hitam di bawah) ke bos di ambang pintu; kalender 'MON 7' | Push-in x1.19; bos mundur ke pintu; kardus di kanan. |
| 8 | 525-577 | 1.77 | CU (top-down meja) | top-down ±80 derajat, lensa lebar | Permukaan meja kaca, lakban kuning, HP menampilkan '+$4,850' | Kamera meluncur & push-in x2.99 (f533-577, puncak f566) ke layar HP; kaki meja kaca hitam melengkung melintas (foreground). |
| 9 | 578-603 | 0.87 | CU | eye | Wajah karyawan menyeringai memegang HP | Mulut melebar (senyum 6 f), alis naik; kamera hampir diam (x1.06 dalam 0,87 s). |
| 10 | 604-644 | 1.37 | MS | top-down ±70 derajat | Dua pria berbaring berkacamata hitam di dalam sinar kuning (surga) | Roll -7 derajat selama 0,8 s (f609-640); petak sinar kuning menyorot kedua badan; gerak minim (pose tahan). |
| 11 | 645-767 | 4.10 | MS->CU->ECU | eye | Kantor terbuka: rekan menatap saat karyawan lewat (sudut pandang karyawan); HP 'Inbox (0)' | Push x1.48 (f645-676) + pan 9%; push x1.41 (f681-711); push x2.02 ke HP (f716-743); push x1.93 + tilt-up 46% lebar ke ikon kotak surat (f750-767). |
| 12 | 768-861 | 3.13 | MS->WS | eye | Bingkai foto keluarga di meja lama; pria berdasi hijau duduk, rekan lain lewat | Pull-out x0.15 (6,7x) + pan kiri 50% lebar dalam 1,5 s (f773-818, ease sinus), hold 1,3 s (f819-857); pria tersenyum menatap foto. |
| 13 | 862-1001 | 4.67 | ECU->MS->CU | eye | Kalender halaman-balik (NOV FRI 11 -> 18 -> 25), pintu, bos mengintip dengan senyum lebar | Halaman kalender terbalik 2x (f864-875, f880-884); whip-pan kanan 78% lebar dalam 1,3 s (f867-905, puncak f884 1,73 lebar/dtk); push-in x1.68 ke wajah bos (f906-954); hold. |
| 14 | 1002-1093 | 3.07 | MS | high ±50 derajat (sudut ruang) | Karyawan kaki naik di meja sudut; petak sinar kuning di dinding; jam merah | Push x1.59 (f1006-1050) + tilt-bawah; pull-out x0.39 (f1063-1093, ease sinus); karyawan santai tersenyum mata tertutup. |
| 15 | 1094-1187 | 3.13 | WS | eye/high | Fasad kaca gedung malam, jendela hangat kuning; kota senja di kanan | Pull-out x0.30 (f1099-1130, ease-out), hold 0,67 s (f1131-1150), push x1.38 (f1151-1187); kamera menuruni fasad. |
| 16 | 1188-1278 | 3.03 | MS->CU | eye | Dua pria kaki naik, minum jus bersedotan, bersulang | Hold 0,43 s lalu push x2.38 (f1201-1258, puncak f1233); tertawa; kepala mengangguk. |
| 17 | 1279-1357 | 2.63 | MS | high | Ruang kosong 'Senin 28': pria masuk, tubuh miring ke depan, menghilang ('gone') | Hold 1,1 s; pan-kanan 75% lebar + roll -21,5 derajat dalam 1,53 s (f1312-1357, ease sinus puncak 1,86 lebar/dtk) mengikuti pria berjalan membungkuk (langkah ±16 f). |
| 18 | 1358-1427 | 2.33 | MS | high ±45 derajat | Meja dan kursi kosong dengan cincin kopi | Push x1.70 + roll +7,3 derajat dalam 2,33 s, ease-out (puncak f1370 lalu melambat). |
| 19 | 1428-1487 | 2.00 | MS->CU | eye | Rekan tinggi (ungu, kuning) membelakangi; karyawan kecil di pintu 'Career Development Room' | Push x2.24 (f1428-1465); pull-out cepat x0.72 (f1474-1483) menjelang dissolve; pintu mendekat (f1479-1486). |
| 20 | 1488-1814 | 10.90 | MS->ECU->CU->MS->ECU | eye | Lorong biru bernuansa gelap: pintu, tombol alarm 'FIRE', lampu oranye; bos senyum 'to fire'; kotak sekring; ruang kerja kosong di balik jendela pintu | 10,9 dtk TANPA potongan: push x5.36 ke alarm (f1500-1546), pull-out x0.26 (f1547-1584) saat bos melangkah, pan kanan 17% (f1585-1610), push x1.28, pull-out x0.52 (f1646-1682), pan kiri 53% (f1703-1742), push x4.58 + tilt-up 44% ke jendela pintu (f1743-1804); bos membuka kotak sekring f1618-1624 (pintu berayun ±7 f). |

**Statistik durasi shot**: n=20; rata-rata 3.02 s; median 2.58 s; min 0.87 s; maks 10.90 s; shot < 1 dtk = 5.0%; shot < 2 dtk = 25.0%. Rata-rata paruh pertama 2.15 s vs paruh kedua 3.90 s.

**Ritme**: shot TIDAK memendek menuju klimaks. Pola: pembuka cepat (2,5 / 2,2 s), lalu montase "surga" memadat pada shot 7-10 (1,33 / 1,77 / 0,87 / 1,37 s = f485-644, 5,3 dtk berisi 4 shot, tercepat), lalu stabil 2-4,7 s, dan ditutup shot tunggal 10,9 s (18% durasi) untuk punchline. Rata-rata paruh kedua (3,90 s) > paruh pertama (2,15 s). Shot terpendek 0,87 s (f578-603, wajah menyeringai). Tak ada shot < 0,8 s.

## B. KAMERA (per frame)

Kamera adalah kamera virtual 3D yang terus bergerak (dolly/push-in dominan) di semua shot; tidak ada handheld shake. Parallax kuat: benda foreground (HP, tepi meja, kaki meja, kepala penjaga) bergerak jauh lebih cepat daripada latar pada f525-577, f716-767, f773-818. Estimasi di bawah memakai gerak latar dominan; "zoom" = push/pull dolly + zoom.

### B1. Ringkasan

| besaran | nilai |
|---|---|
| diam (di bawah ambang: zoom <0,10 ln/dtk, pan/tilt <0,06 lebar/dtk, roll <6 derajat/dtk) | 11.6% frame |
| push-in | 42.3% |
| pull-out | 12.0% |
| pan kanan / kiri | 10.4% / 4.2% |
| tilt atas / bawah | 2.7% / 7.1% |
| roll | 1.4% |
| tak terukur (dalam dissolve/fitur tak cukup) | 8.3% |
| zoom |dz| median / persentil-95 | 0.285 / 1.546 ln per dtk (= x1.33 / x4.69 per dtk) |
| pan x |dx| median / p95 | 0.055 / 0.536 lebar layar per dtk (5.5% / 53.6%) |
| tilt y |dy| median / p95 | 0.041 / 0.445 lebar layar per dtk |
| roll |dr| median / p95 | 1.16 / 9.51 derajat per dtk |
| residu frekuensi tinggi (shake) RMS | 0.60% lebar (batas atas; mayoritas derau pelacakan, tidak ada getar periodik) |

**Temuan**: kamera diam hanya 11,6% frame (hold terpanjang 1,3 s, f819-857; sisanya 0,2-0,7 s). Push-in 42,3% vs pull-out 12,0% (rasio 3,5:1). Push-in (n=22, durasi >= 0,4 s): median 1,05 s, zoom total median x1,45, maks x5,36 (f1500-1546) dan x4,58 (f1743-1804), puncak kecepatan median 0,46 ln/dtk, maks 1,75 ln/dtk. Pull-out (n=6): median x0,35 (setara push x2,9) dalam 1,15 s dengan puncak 1,8-2,0 ln/dtk, jauh lebih cepat dari push -> pull-out dipakai sebagai "reveal" cepat. Pan (n=7): median 33% lebar dalam 1,3 s; terbesar whip-pan 78% lebar/1,3 s (f867-905) dan 75% lebar + roll 21,5 derajat/1,5 s (f1312-1357). Net zoom per shot (produk frame-ke-frame): shot 11 x14,8; shot 20 x5,5; shot 8 x3,0; shot 16 x2,5; shot 5 x0,20 (pull-out); shot 12 x0,15 (pull-out). Roll tipikal < 2 derajat/dtk (p95 9,5 derajat/dtk); roll hanya sebagai gerak pengikut karakter (-21,5 derajat pada f1312-1357, +7,3 derajat pada f1358-1427, -7 derajat pada f609-640). Frekuensi shake: tidak ada getaran periodik; hanya "punch" tunggal 1-3 f pada benturan f35-36 (zoom lompat x1,43 dalam 4 f, 5,4 ln/dtk). Zoom tercepat sesaat: 6,3 ln/dtk (f759-761). Frame dengan |zoom| > 1 ln/dtk: 225 (12%).

### B2. Segmen gerak kamera (durasi >= 0,4 dtk; sisa = diam/kecil)

Konvensi: zoom_total = faktor skala akhir/awal (>1 push-in); pan x = total gerak kamera ke kanan (+) dalam % lebar; tilt = total kamera ke atas (+) dalam % lebar; roll = rotasi isi gambar (derajat, + = searah jarum jam). Puncak dalam satuan komponen per dtk (zoom: ln/dtk; pan/tilt: lebar/dtk; roll: derajat/dtk). Easing = templat kecepatan terbaik (RMSE profil kecepatan ternormalisasi).

| shot | frame | dur | gerak | zoom total | pan x % | tilt % | roll | puncak (f) | easing (galat) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 8-25 | 0.60 | push-in | x1.24 | 0.3 | 1.1 | 0.3 | 1.75 (f8) | ease-out kubik (v=3(1-t)^2) (0.20) |
| 1 | 48-75 | 0.93 | tilt-bawah | x1.12 | -3.6 | -47.7 | 1.4 | 3.97 (f67) | ease-in kubik (v=3t^2) (0.35) |
| 2 | 76-98 | 0.77 | tilt-atas | x0.64 | -0.0 | 56.1 | -3.9 | 1.87 (f85) | ease-in-out sinus (v=sin(pi t)) (0.26) |
| 2 | 99-115 | 0.57 | push-in | x1.21 | 3.9 | -1.5 | -0.4 | 0.47 (f107) | ease-in-out smoothstep (v=6t(1-t)) (0.07) |
| 2 | 120-136 | 0.57 | push-in | x1.17 | 1.5 | 0.1 | -0.1 | 0.34 (f130) | linear (konstan) (0.25) |
| 3 | 174-188 | 0.50 | pan-kiri | x0.98 | -11.2 | 0.7 | -0.9 | 0.49 (f188) | ease-in kuad (v=2t) (0.28) |
| 3 | 207-221 | 0.50 | push-in | x1.63 | -13.3 | 0.6 | 0.4 | 1.15 (f217) | linear (konstan) (0.11) |
| 4 | 236-263 | 0.93 | pan-kanan | x1.70 | 33.6 | -3.9 | -1.7 | 0.56 (f245) | ease-in-out smoothstep (v=6t(1-t)) (0.22) |
| 4 | 264-283 | 0.67 | push-in | x1.19 | 7.1 | 7.9 | 1.4 | 0.40 (f264) | ease-out kuad (v=2(1-t)) (0.21) |
| 5 | 290-330 | 1.37 | tilt-bawah | x0.26 | -7.4 | -121.7 | 0.3 | 1.39 (f309) | ease-in-out sinus (v=sin(pi t)) (0.08) |
| 5 | 331-352 | 0.73 | pull-out | x0.74 | 5.8 | -10.5 | 1.5 | 0.66 (f331) | ease-out kuad (v=2(1-t)) (0.12) |
| 5 | 353-401 | 1.63 | pan-kanan | x0.94 | 17.1 | 9.9 | 2.6 | 0.13 (f375) | linear (konstan) (0.19) |
| 5 | 402-413 | 0.40 | push-in | x1.04 | 1.4 | -0.1 | 0.3 | 0.15 (f406) | ease-in-out smoothstep (v=6t(1-t)) (0.31) |
| 6 | 414-440 | 0.90 | push-in | x1.10 | 0.8 | -1.7 | -0.1 | 0.16 (f440) | ease-in kuad (v=2t) (0.31) |
| 6 | 441-470 | 1.00 | tilt-bawah | x1.20 | -0.1 | -15.5 | -0.2 | 0.21 (f455) | ease-in-out smoothstep (v=6t(1-t)) (0.14) |
| 6 | 471-484 | 0.47 | diam | x1.02 | -0.1 | -0.2 | -0.1 | - | - |
| 7 | 485-524 | 1.33 | push-in | x1.19 | 0.6 | 3.1 | 0.2 | 0.18 (f505) | ease-in-out smoothstep (v=6t(1-t)) (0.18) |
| 8 | 533-577 | 1.50 | push-in | x2.99 | 0.2 | -5.7 | -0.4 | 1.24 (f566) | ease-in-out smoothstep (v=6t(1-t)) (0.24) |
| 9 | 589-603 | 0.50 | push-in | x1.06 | -0.2 | 0.7 | 0.1 | 0.18 (f592) | ease-in-out smoothstep (v=6t(1-t)) (0.27) |
| 10 | 624-640 | 0.57 | roll-ccw | x1.08 | 0.4 | -0.4 | -4.6 | 10.12 (f624) | linear (konstan) (0.17) |
| 11 | 645-676 | 1.07 | push-in | x1.48 | 9.1 | 5.9 | -3.7 | 0.57 (f664) | ease-in-out smoothstep (v=6t(1-t)) (0.21) |
| 11 | 681-711 | 1.03 | push-in | x1.41 | 13.2 | 3.9 | -5.4 | 0.46 (f691) | linear (konstan) (0.30) |
| 11 | 716-743 | 0.93 | push-in | x2.02 | 2.3 | -18.8 | -0.4 | 1.02 (f727) | linear (konstan) (0.25) |
| 12 | 773-818 | 1.53 | pull-out | x0.15 | -49.7 | 9.3 | 9.1 | 1.88 (f795) | ease-in-out smoothstep (v=6t(1-t)) (0.10) |
| 12 | 819-857 | 1.30 | diam | x0.99 | 0.6 | -0.1 | 0.2 | - | - |
| 13 | 867-905 | 1.30 | pan-kanan | x0.57 | 78.2 | -9.6 | -0.9 | 1.73 (f884) | ease-in-out sinus (v=sin(pi t)) (0.31) |
| 13 | 906-954 | 1.63 | push-in | x1.68 | -1.2 | 5.8 | -3.2 | 0.44 (f925) | ease-in-out smoothstep (v=6t(1-t)) (0.23) |
| 14 | 1006-1050 | 1.50 | push-in | x1.59 | -13.9 | -16.5 | 3.5 | 0.48 (f1041) | ease-in kuad (v=2t) (0.17) |
| 14 | 1051-1062 | 0.40 | tilt-bawah | x1.11 | -6.2 | -6.7 | 1.4 | 0.24 (f1051) | ease-out kuad (v=2(1-t)) (0.18) |
| 14 | 1063-1093 | 1.03 | pull-out | x0.39 | 9.8 | 11.7 | -2.0 | 1.77 (f1083) | ease-in-out sinus (v=sin(pi t)) (0.29) |
| 15 | 1099-1130 | 1.07 | pull-out | x0.30 | -14.0 | -8.4 | 0.2 | 2.00 (f1102) | ease-out kuad (v=2(1-t)) (0.16) |
| 15 | 1131-1150 | 0.67 | diam | x1.02 | 0.4 | -0.0 | -0.2 | - | - |
| 15 | 1151-1187 | 1.23 | push-in | x1.38 | 6.7 | 3.9 | 0.1 | 0.41 (f1184) | ease-in-out smoothstep (v=6t(1-t)) (0.25) |
| 16 | 1188-1200 | 0.43 | diam | x1.02 | -0.0 | 0.1 | 0.0 | - | - |
| 16 | 1201-1258 | 1.93 | push-in | x2.38 | 11.3 | -2.3 | -0.8 | 0.93 (f1233) | ease-in-out sinus (v=sin(pi t)) (0.22) |
| 16 | 1259-1274 | 0.53 | diam | x1.01 | -0.7 | 0.3 | 0.1 | - | - |
| 17 | 1279-1311 | 1.10 | diam | x1.03 | -1.3 | -0.3 | 0.2 | - | - |
| 17 | 1312-1357 | 1.53 | pan-kanan | x1.25 | 75.3 | -11.9 | -21.5 | 1.86 (f1336) | ease-in-out sinus (v=sin(pi t)) (0.40) |
| 18 | 1358-1427 | 2.33 | push-in | x1.70 | -6.0 | 1.7 | 7.3 | 0.38 (f1370) | ease-out kuad (v=2(1-t)) (0.28) |
| 19 | 1428-1465 | 1.27 | push-in | x2.24 | -3.5 | -1.7 | -0.1 | 0.97 (f1441) | ease-in-out smoothstep (v=6t(1-t)) (0.31) |
| 20 | 1500-1546 | 1.57 | push-in | x5.36 | 27.5 | -16.2 | 0.1 | 1.74 (f1516) | ease-in-out sinus (v=sin(pi t)) (0.21) |
| 20 | 1547-1584 | 1.27 | pull-out | x0.26 | 9.0 | 12.3 | 0.5 | 1.96 (f1568) | ease-in-out sinus (v=sin(pi t)) (0.07) |
| 20 | 1585-1610 | 0.87 | pan-kanan | x1.20 | 16.8 | 0.0 | -1.7 | 0.23 (f1603) | linear (konstan) (0.20) |
| 20 | 1611-1640 | 1.00 | push-in | x1.28 | 6.6 | -2.0 | -0.9 | 0.32 (f1616) | linear (konstan) (0.29) |
| 20 | 1646-1682 | 1.23 | pull-out | x0.52 | 19.0 | -6.0 | -1.0 | 0.89 (f1662) | ease-in-out sinus (v=sin(pi t)) (0.10) |
| 20 | 1690-1702 | 0.43 | diam | x1.01 | 0.7 | 0.2 | -0.0 | - | - |
| 20 | 1703-1742 | 1.33 | pan-kiri | x1.15 | -53.3 | -4.6 | 1.5 | 0.70 (f1728) | ease-in-out sinus (v=sin(pi t)) (0.18) |
| 20 | 1743-1804 | 2.07 | push-in | x4.58 | -42.3 | 44.4 | 7.1 | 1.43 (f1770) | ease-in-out sinus (v=sin(pi t)) (0.21) |

**Bentuk easing**: dari 41 segmen berdurasi >= 8 f: ease-in-out smoothstep (v=6t(1-t)) 12, ease-in-out sinus (v=sin(pi t)) 11 (total 56% simetris), linear 8, ease-out kuad (v=2(1-t)) 5, ease-in kuad 3, ease-out kubik 1, ease-in kubik 1. Resep fungsi: push biasa -> posisi skala s(t)=exp(ln(Z)*smoothstep(t/T)) dengan Z=1,4-2,4 dan T=1,0-1,9 s; push dramatis Z=4,5-5,4, T=1,6-2,1 s, sinus. Pull-out reveal -> ease-out kuad: v(t)=v0(1-t/T), v0=1,8-2,0 ln/dtk, Z=0,15-0,35, T=1,0-1,5 s. Whip-pan -> sinus, puncak 1,7-1,9 lebar/dtk, T=1,3-1,5 s.

## C. AKSI / ANIMASI KARAKTER

Tokoh: stik berkepala bulat besar, kaki/tangan karet; ekspresi di-swap (mata, mulut, alis) bukan morph halus. Tak ada lip-sync (VO). Kejadian per waktu (frame / detik):
- f0-6 (0-0,2 dtk): rack-focus buram -> tajam sambil push-in; tombol bercahaya.
- f3-34: palu hitam muncul f3-8, tahan ±22 f, jatuh 5 f (antisipasi panjang + hentakan cepat).
- f35-36 (1,17-1,20 dtk): benturan = onset kata 'fired' (f35); percikan merah 3 f; kamera tilt-up 45% lebar dalam 11 f.
- f36-45: karakter terlontar, peregangan vertikal ~1,3x pada f38, garis kecepatan; tangan terangkat overshoot f39-41, bergoyang f41-44.
- f62-70: jatuh kembali, kamera crane-down; f66-75 blur naik untuk dissolve.
- Tidak ada lip-sync mulut mengikuti kata (narasi VO; mulut karakter hanya berayun/membentuk senyum). Ekspresi berubah di setiap shot (datar -> cemas -> senyum lebar -> bosan), tiap perubahan ±6 f.
- Aksi mendahului/menyertai kata kunci di bagian awal (palu 0-1 f), menyusul 11-14 f pada 'Friday' (halaman kalender f872-875 vs kata f861), serentak (0-2 f) pada 'boss' (f880-884 vs f882).
- Gerak karakter kontinu sepanjang kalimat: hanya 1,8% frame dengan area residual (kamera-terkompensasi) < 0,5%; hold-pose total hanya pada shot malam (18%).

**Kontinuitas gerak**: setelah kompensasi gerak kamera, hanya 1,8% frame dengan area bergerak < 0,5% layar (karakter praktis diam); selisih piksel mentah antar-frame < 0,006 hanya 5,7% frame (kamera + tokoh sekaligus hampir beku). Median area residu 5,0% layar. Artinya hampir selalu ada sesuatu bergerak (kamera atau tokoh); pose tahan hanya sesekali (shot 12 f819-857 1,3 s; shot malam 18% frame). Siklus langkah (estimasi visual, strip f150-208 & f1296-1330): ±16-20 f/langkah, kaki karet dengan lutut menekuk, badan bergoyang; massa kerumunan: 5-8 rekan berdiri/menoleh serempak ±12 f (f660-720). Squash/stretch: jelas pada lontaran f38 dan tubuh membungkuk pada f1320-1340; secondary motion: label STORAGE, jarum detik, uap/keringat. Hubungan dengan narasi: aksi puncak sinkron dengan kata kunci (palu = kata 'fired' dalam 0-1 f; kalender 25 = 'boss' dalam 0-2 f) tetapi shot berganti pada pergantian kata (63% dalam ±1,5 f).

## D. CAHAYA & WARNA

Luminans = Y' (Rec.601, 0-1, ruang gamma) pada resolusi 180x320. "Sorot" = 10% piksel terterang tiap frame; "luar" = 90% sisanya. Rasio sorot:latar = rata-rata sorot / rata-rata luar. R/B = rasio kanal merah terhadap biru (>1 hangat, <1 dingin) di sorot dan di luar. Vinyet = luminans sudut (4 pojok) / pusat.

| shot | dur | L rata | p5 / p50 / p95 | >0,8 % (maks) | >0,5 % (maks) | sorot:latar | luar/dalam | pusat sorot (x,y) | vinyet | R/B sorot vs luar | sat | catatan |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2.53 | 0.372 | 0.15 / 0.34 / 0.75 | 2.9 (6.9) | 21.0 (26.9) | 2.31 | 0.44 | 0.45, 0.46 | 0.64 | 1.19 vs 0.60 | 0.60 | Hangat merah-oranye (tombol bersinar, bloom ±8% layar) vs latar biru; sorot di benda (tombol). |
| 2 | 2.17 | 0.350 | 0.14 / 0.29 / 0.87 | 8.1 (13.4) | 19.1 (61.9) | 2.97 | 0.34 | 0.42, 0.34 | 0.69 | 1.28 vs 1.89 | 0.55 | Cahaya kayu hangat dari depan-samping; wajah bos paling terang; sorot paling kuat (rasio 2,97). |
| 3 | 3.17 | 0.689 | 0.24 / 0.78 / 0.96 | 45.5 (65.1) | 74.5 (89.6) | 1.48 | 0.68 | 0.57, 0.40 | 1.05 | 1.00 vs 0.75 | 0.27 | Kantor putih high-key, plafon panel; ambient datar. |
| 4 | 1.60 | 0.585 | 0.17 / 0.62 / 0.78 | 1.9 (7.4) | 82.4 (88.2) | 1.42 | 0.71 | 0.42, 0.54 | 0.94 | 1.28 vs 0.84 | 0.32 | Petak sinar kuning (jendela) di dinding hijau, ±15% layar; sisanya ambient hijau. |
| 5 | 4.33 | 0.578 | 0.18 / 0.59 / 0.79 | 5.6 (19.8) | 81.1 (89.8) | 1.46 | 0.68 | 0.53, 0.46 | 0.88 | 1.53 vs 0.99 | 0.38 |  |
| 6 | 2.37 | 0.542 | 0.14 / 0.55 / 0.89 | 20.4 (23.8) | 63.5 (69.5) | 1.76 | 0.57 | 0.40, 0.37 | 1.15 | 0.96 vs 0.72 | 0.39 |  |
| 7 | 1.33 | 0.543 | 0.11 / 0.58 / 0.80 | 4.9 (6.3) | 76.1 (77.2) | 1.58 | 0.63 | 0.49, 0.32 | 1.17 | 0.93 vs 0.79 | 0.31 |  |
| 8 | 1.77 | 0.593 | 0.29 / 0.61 / 0.77 | 1.1 (7.6) | 83.1 (90.1) | 1.36 | 0.74 | 0.48, 0.42 | 0.85 | 1.11 vs 0.76 | 0.33 |  |
| 9 | 0.87 | 0.541 | 0.15 / 0.60 / 0.90 | 13.6 (14.8) | 64.9 (65.9) | 1.81 | 0.55 | 0.57, 0.51 | 0.80 | 0.98 vs 0.88 | 0.32 |  |
| 10 | 1.37 | 0.575 | 0.23 / 0.58 / 0.81 | 6.1 (21.1) | 78.4 (80.1) | 1.50 | 0.67 | 0.44, 0.53 | 0.83 | 1.46 vs 0.71 | 0.38 |  |
| 11 | 4.10 | 0.681 | 0.19 / 0.78 / 0.98 | 51.4 (88.6) | 66.8 (96.4) | 1.59 | 0.64 | 0.51, 0.44 | 0.94 | 1.00 vs 0.75 | 0.27 |  |
| 12 | 3.13 | 0.639 | 0.23 / 0.70 / 0.98 | 44.5 (74.4) | 58.1 (90.6) | 1.63 | 0.61 | 0.53, 0.41 | 0.92 | 1.01 vs 0.84 | 0.34 |  |
| 13 | 4.67 | 0.589 | 0.19 / 0.65 / 0.88 | 22.4 (38.2) | 73.5 (83.9) | 1.58 | 0.63 | 0.46, 0.51 | 0.75 | 1.22 vs 1.33 | 0.41 |  |
| 14 | 3.07 | 0.529 | 0.17 / 0.55 / 0.69 | 0.4 (0.8) | 70.9 (76.8) | 1.39 | 0.72 | 0.49, 0.50 | 0.92 | 1.84 vs 1.61 | 0.44 |  |
| 15 | 3.13 | 0.279 | 0.10 / 0.24 / 0.58 | 1.3 (5.9) | 8.0 (24.7) | 2.53 | 0.40 | 0.50, 0.33 | 0.80 | 0.73 vs 0.24 | 0.76 | Satu-satunya shot malam: tegak biru-ungu dengan jendela hangat kuning sebagai sorot kecil; 18% frame hampir diam. |
| 16 | 3.03 | 0.493 | 0.16 / 0.53 / 0.76 | 4.0 (6.3) | 57.7 (70.4) | 1.67 | 0.61 | 0.36, 0.51 | 0.92 | 1.35 vs 0.88 | 0.36 |  |
| 17 | 2.63 | 0.538 | 0.26 / 0.55 / 0.74 | 1.7 (4.7) | 67.5 (78.6) | 1.46 | 0.68 | 0.56, 0.35 | 0.95 | 0.71 vs 0.54 | 0.46 |  |
| 18 | 2.33 | 0.447 | 0.12 / 0.47 / 0.72 | 0.3 (4.9) | 39.0 (58.2) | 1.75 | 0.57 | 0.48, 0.49 | 0.69 | 0.77 vs 0.49 | 0.50 |  |
| 19 | 2.00 | 0.703 | 0.28 / 0.78 / 0.95 | 44.2 (56.3) | 77.2 (95.0) | 1.44 | 0.70 | 0.64, 0.41 | 1.00 | 0.99 vs 0.74 | 0.27 |  |
| 20 | 10.90 | 0.382 | 0.10 / 0.36 / 0.74 | 3.2 (15.3) | 32.2 (72.6) | 2.28 | 0.45 | 0.53, 0.38 | 0.67 | 1.39 vs 0.55 | 0.55 | Gradasi biru dingin + lampu dinding oranye hangat (kontras warna 2,5x), sorot di bos/alarm; terendah p5 0,098. |

### D1. Ringkasan seluruh frame

| besaran | nilai |
|---|---|
| frame dengan L rata < 0,25 / 0,25-0,5 / > 0,5 | 0.0% / 36.6% / 63.4% |
| L rata-rata / median / simpangan baku antar frame | 0.516 / 0.543 / 0.128 |
| persentil rata-rata p5 / p50 / p95 | 0.168 / 0.535 / 0.810 (p95/p5 = 5.8) |
| luas piksel > 0,8 : rata-rata / maks satu frame | 14.4% / 88.6% |
| luas piksel > 0,5 : rata-rata / maks satu frame | 55.6% / 96.4% |
| rasio sorot:latar rata-rata / median | 1.82 / 1.62 |
| luminans luar sorot / dalam sorot | 0.58 |
| vinyet (sudut/pusat) | 0.85 |
| saturasi HSV rata-rata | 0.434 |

**Penilaian: cahaya video ini BUKAN fokus-tunggal, melainkan high-key menyebar.** 63,4% frame L rata > 0,5; 0% < 0,25; area > 0,5 rata-rata 55,6% layar; sorot:latar hanya 1,82 (frame dengan rasio >= 3: 3,0%; >= 2: 26,1%); luar/dalam 0,58 (daerah di luar 10% terterang masih 58% seterang sorot). Vinyet ringan: sudut 0,85x pusat (hanya 23% frame < 0,7). Titik terang selalu di tengah (pusat sorot median x=0,49; 81% frame di dalam kotak tengah 40%x40%) tetapi bukan "kerucut".

Fokus visual dibuat oleh: (1) hierarki warna & saturasi (tokoh kontur hitam di atas blok warna datar; sat rata-rata 0,43), (2) benda sorot berwarna panas di tengah (tombol merah f0-75, petak sinar kuning f236-1093, jendela hangat f1094-1187, lampu oranye f1488-1814), (3) push-in sehingga subjek memenuhi 40-60% tinggi layar, (4) kontras hangat-dingin pada shot 1 (R/B sorot 1,19 vs luar 0,60), shot 5 (1,53 vs 0,99), shot 20 (1,39 vs 0,55 = 2,5x), (5) pergeseran grade antar-adegan (hijau -> biru -> putih -> biru-ungu).

Jenis cahaya: arah depan/atas ambient (plafon panel) di kantor; petak sinar matahari kuning berbentuk jajar genjang di dinding hijau (±15-25% layar, tepi keras, dari samping-atas); malam: biru tua + jendela hangat sebagai sorot kecil (±3% layar); lampu dinding oranye dengan bloom + ambient biru (shot 20); tanpa kabut volumetrik. Bayangan jatuh pendek, keras-bercel (garis hitam + blok bayangan), tanpa bayangan panjang. Bloom: halo tombol merah f0-35 (radius ±12% lebar), lampu oranye f1500-1800 (±10% lebar).

**Bandingkan dengan target "satu sumber dominan + sisa redup"**: target L rata 0,18-0,28, sorot:latar >= 4-6, luas > 0,5 <= 12%, luar/dalam <= 0,25, vinyet <= 0,5. Video referensi: L 0,52, rasio 1,8, luas > 0,5 55,6%, luar/dalam 0,58, vinyet 0,85 -> kira-kira 2x terlalu terang di luar sorot dan 2-3x terlalu rata. Shot yang paling mendekati: shot 2 (rasio 2,97, L 0,35), shot 15 malam (L 0,28, rasio 2,53, sat 0,76), shot 1 (L 0,37, rasio 2,31), shot 20 (L 0,38, p5 0,098) -> hanya 24% frame L < 0,4 dan 3% frame rasio >= 3. Untuk fokus sebenarnya: turunkan eksposur ambient ke x0,5, tahan satu sorot (kerucut/petak) 8-15% layar dengan luminans 0,75-0,9 di subjek.

## E. EFEK & GRAFIS

**Subtitle** (diukur dari mask teks putih berkontur hitam, seluruh frame): 180 pergantian teks, 2.98 kata-blok/dtk; durasi blok median 9.5 f (0.32 s), rata-rata 10.1 f, persentil 10/90 = 4 / 16 f.

- **Posisi/ukuran subtitle**: tengah-horizontal (x=50%), baris tunggal pada y ≈ 70,4% tinggi (atas teks y=883 px, dasar y=920 px dari 1280; tinggi huruf besar ≈ 37 px = 2,9% tinggi, ukuran font ≈ 56 px); lebar blok median 141 px (20% lebar), persentil 90 = 308 px (43%), maks 557 px (77%). Jumlah kata: 1 kata saja (≤130 px) 46%, 2-3 kata 54% (sering frasa pendek: 'the whole thing', 'your old desk', 'your coworkers'); 11% blok >= 300 px.
- **Font/gaya**: sans-serif geometris tebal (mirip Montserrat ExtraBold/Black), putih murni, kontur hitam ≈ 4-5 px + bayangan jatuh tipis, tanpa latar kotak. Tidak ada kata berwarna/penekanan ukuran (semua putih, ukuran tetap).
- **Animasi muncul**: tidak ada; pergantian blok = ganti keras 1 frame (IoU teks sebelum ~0,98 -> 0,05 pada frame ganti; setelah ganti IoU >= 0,9 -> tidak ada pop/skala). Teks selalu tampil (tak ada frame tanpa teks).
- **Kartu judul/teks**: tidak ada kartu judul; teks diegetik: tanda 'CAREER DEVELOPMENT ROOM' (f219-232, f1470-1814), kalender NOV FRI 11/18/25 (f862-884), layar HP '+$4,850' & 'Inbox (0)', 'TO DO', 'FIRE EMPLOYEE', kaligrafi 誠.
- **Partikel**: percikan merah kecil saat benturan f36-38 (3 f); keringat di dahi bos (f210-225), tanda merah kecil di atas kepala (f1740-1755); debu kecil; tanpa kertas terbang, retakan, atau serpihan.
- **Flash**: layar HP putih f765-767 (3 f 100% putih) sebagai flash putih menjembatani zoom-through; tak ada flash lain.
- **Goyang kamera**: tidak ada shake periodik; 1 punch (f35-36).
- **Color grading**: cel-shaded jenuh (sat 0,43), blok warna berbeda per adegan: biru-oranye (f0-140), putih+biru terang (kantor), hijau bata (ruang pengasingan), ungu-biru malam (f1094-1190), akhir biru gelap + oranye (f1488-1814). Tak ada grain; kompresi bersih.
- **DOF/blur**: blur latar disengaja saat rack-focus f0-6, f66-75, f76-84 (buram -> tajam dalam 6-8 f).
- **Motion blur**: hampir tak ada; kekuatan Laplacian median turun dari ±1500 (kamera <0,5 ln/dtk) ke 992 (1,5-3 ln/dtk) dan 553 (>3 ln/dtk) -> jejak blur hanya pada zoom tercepat, 1-3 f (±30-60% penurunan ketajaman) pada puncak push.

## F. RESEP (aturan berangka)

1. Transisi antar-lokasi = cross-dissolve 6-9 f (median 7 f, 0,23 dtk), TANPA hard cut; titik tengah dissolve di batas kata subtitle (±1,5 f); kamera terus bergerak di kedua sisi (rata-rata 0,45-0,5 ln/dtk).
2. Setiap dissolve butuh satu jangkar kecocokan: bentuk bulat -> bulat (baki -> jam), benda di posisi/ukuran yang sama (tombol, pintu, HP), atau warna & posisi yang sama (petak sinar kuning -> jendela kuning); atau massa gelap di bawah layar yang dipertahankan.
3. Median durasi shot 2,6 s (rentang 0,9-4,7 s); satu shot panjang 10-11 s hanya untuk monolog/punchline akhir dan memuat 7-8 gerakan kamera tanpa potong.
4. Kamera tidak pernah menganggur: 42% frame push-in, 12% pull-out, hanya 12% diam (hold <= 1,3 s). Push biasa: x1,4-1,6 dalam 1,0 s, smoothstep atau sinus; push dramatis: x2-x5,4 dalam 1,3-2,1 s, puncak 1,0-1,7 ln/dtk di tengah gerak.
5. Reveal = pull-out cepat + tilt: dari ECU benda (jam) ke karakter dengan zoom x0,26 dan tilt-bawah 120% lebar dalam 1,4 s, ease-out kuad, puncak 1,4-2,0 ln/dtk (f290-330, f773-818).
6. Whip-pan: 75-78% lebar dalam 1,3-1,5 s, profil sinus, puncak 1,7-1,9 lebar/dtk, sertai roll 20 derajat searah gerak karakter bila mengikuti tokoh.
7. Benturan di kata kunci: onset kata = frame benturan (±1 f); setelahnya tilt-up 45% lebar dalam 11 f (sinus), percikan 3 f, stretch vertikal 1,3x pada karakter di frame pertama pasca-benturan, tangan overshoot 3 f lalu bergoyang 4 f.
8. Antisipasi panjang sebelum hentakan cepat: palu tahan ±22 f lalu jatuh 5 f (rasio 4,4:1) - hentakan terasa kuat tanpa shake kamera.
9. Rack-focus pembuka: mulai buram (blur ±8 px) lalu tajam dalam 6 f sambil push-in; ulangi blur 6-8 f sebelum dissolve ke adegan berikut.
10. Zoom-through sebagai transisi: push x1,9 + tilt-up 46% lebar menembus ikon di layar sampai layar 100% putih 3 f, lalu buka bingkai berikutnya dari putih dalam 6 f.
11. Halaman/benda besar sebagai foreground-wipe: kalender membalik 2x, tiap halaman menutup layar 8-10 f dan melempar waktu (11 -> 18 -> 25 dalam 0,8 s).
12. Cahaya: ambient high-key (L rata 0,52; 63% frame > 0,5) dengan SATU sorot berwarna panas di tengah (petak sinar kuning 15-25% layar, sorot jendela, tombol merah); untuk fokus lebih ketat gunakan target kita: L 0,2-0,3, sorot:latar >= 4, sudut 0,5x pusat (referensi hanya 1,8 dan 0,85).
13. Pergeseran suasana lewat grade, bukan cahaya baru: putih terang L 0,70 -> biru gelap-oranye L 0,38 dalam 10 f saat dissolve pada objek yang sama (f1483-1492), R/B sorot 1,39 vs luar 0,55.
14. Subtitle: satu kata (46%) atau maks 3 kata, 3,0 blok/dtk (median 9,5 f), putih + kontur hitam 4-5 px, font tebal 56 px, tengah x=50%, y=70% tinggi, ganti keras 1 f tanpa animasi atau warna penekanan; teks ada di setiap frame.
15. Karakter selalu bergerak (hanya 1,8% frame benar-benar diam): ganti ekspresi tiap 6-10 f dan beri secondary motion (label bergoyang, jarum jam) saat pose ditahan.

---
Catatan metode: kamera diestimasi dari LK optical-flow (<=300 fitur, 180x320) + RANSAC similarity per pasangan frame; "zoom" mencakup dolly 3D (adegan 3D bukan zoom optik), parallax latar vs karakter membuat estimasi memakai gerak dominan (latar). Frame dalam dissolve dibuang. Data kurva per frame ada di JSON: `05-the-job-nobody-wants-in-japan.json`.
