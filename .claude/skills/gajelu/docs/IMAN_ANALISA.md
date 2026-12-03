# IMAN: "Tiga Unsur dalam Satu Cahaya" analisa storyboard (3 Des 2026)

Penulis: analis storyboard. Sumber (semua di `iman/bahan/`): naskah `e39b58f5-...docx`, storyboard `3eb40fbb-...docx` (13 scene), VO `1082a1db-...mp3` (Siti, **132,44 s**, satu suara untuk narasi dan semua tokoh). Keputusan Irav yang sudah ada: `docs/IMAN_KEPUTUSAN_IRAV.md`. Naskah, VO, dan storyboard adalah milik Irav; berkas ini hanya menerjemahkannya. Tidak ada kode scene, tidak ada render, `web/` tidak disentuh.

Berkas data VO (dibuat di tugas ini, format sama dengan `web/audio4/part1_*.json`):
- `iman/audio/vo_words.json` : `[mulai, selesai, kata]` 280 kata, ejaan naskah, waktu VO.
- `iman/audio/vo_lines.json` : 35 kalimat (id L01-L35, pembicara, teks, mulai, selesai, scene storyboard).
- `iman/audio/vo_spk.json` : `[mulai, selesai, PEMBICARA]` per kalimat, untuk lip-sync (NARASI = mulut diam).

## 0. Ringkasan satu layar

- **VO 132,44 s**, bicara terakhir selesai 132,10 s (sisa 0,34 s peluruhan suara). 35 kalimat, 280 kata, tempo 2,12 kata/s (K 2,2: pas). Waktu bicara per pembicara: NARASI 54,14 s, Rafi 18,54, Aqifu 14,20, Guru 11,30, Asadun 10,07, Erlangga 8,89, Arip 4,07.
- **Rencana: 57 shot di dalam VO + 1 ekor di luar VO** (teks penutup, saran 4,5 s). 25,8 shot/menit (K 21,9), median 2,06 s (K 2,63), p10 1,40 s, p90 3,78 s (K 1,17 / 4,50). Sedikit lebih rapat dari K karena storyboard Irav memuat insert maket/tangan per kata benda.
- **Timecode storyboard (±3 menit) hanya perkiraan; VO 132,44 s = 73,6 % dari 180 s.** Sebaran tidak seragam: S01 cuma 2,95 s (rencana 9 s), S10 4,1 s (11 s), S11 4,2 s (14 s); S04 justru 14,5 s (rencana 12 s). Tidak ada VO yang digeser; shot yang tidak muat digabung (lihat bagian 2).
- **VO hampir tanpa jeda napas:** jeda antar kalimat median 0,27 s, hanya 1 jeda >= 0,5 s (0,52 s, L08 ke L09), jeda sebelum kalimat penutup 0,39 s. K punya 5,8 jeda >= 0,5 s per menit dan jeda 1-3 s sebelum penutup (brief analis). Ini keputusan Irav (lihat pertanyaan 2).
- **GURU = model baru "Bu Tuha"** (`iman/raw/BuTuha/Bu Tuha.glb`, sudah disederhanakan ke `web/lo/butuha.glb`) menurut `docs/IMAN_KEPUTUSAN_IRAV.md` no. 5; usulan memakai `amba` DIBATALKAN oleh keputusan itu, jadi tidak saya tulis.
- **Temuan model:** kelima siswa + Bu Tuha di `web/lo/*.glb` (±140 rb segitiga) **tidak punya tulang (0 skin)**, bukan "rig Tripo" seperti di catatan tugas. Harus lewat jalur donor Satria (`loadChar(n,{donor:'satria',srcRotY:-PI/2})`, `fitSkeletonToBody`), artinya tangan kaku tanpa jari. Detail di bagian 7.
- **Belum ada sama sekali:** seluruh lingkungan sekolah (eksterior, halaman, genangan, kelas dan isinya) dan maket + properti kerja. Bagian 7b.

## 1. Cara kerja dan ukuran keberhasilan

- STT: ElevenLabs Scribe habis kuota, jadi **faster-whisper `small`** (CPU, int8, bahasa Indonesia, word timestamps, tanpa VAD) pada VO 16 kHz; dicocokkan ke naskah dengan Needleman-Wunsch per kata: **281/281 kata cocok** (267 persis, 14 beda ejaan saja, tidak ada kata tambahan atau hilang). Tag emosi `[ ]` tidak terdengar (tidak ada kata di luar naskah).
- Koreksi dengan energi suara (RMS 10 ms, 49 jeda < -50 dBFS dan >= 0,12 s): awal kata setelah jeda disnap ke naik di atas -38 dBFS, akhir kalimat ke turun di bawah -38 dBFS. Batas jujur: awal kata akurat sekitar +-0,1 s; di sambungan tanpa jeda (kata menempel) lebih longgar. Saya tidak bisa mendengar; cek telinga tetap perlu.
- Resep kamera: `docs/BRIEF_ANALIS/resep-kamera-ep4.md` + `docs/IMAN_KEPUTUSAN_IRAV.md` no. 6-8: potong 0,09 s sebelum kata pertama (K median 0,094 s), 1 kalimat sedapat mungkin 1 shot, close-up pembicara, insert pada kata benda, diam 0,6-1,0 s lalu push 4-6 %/s ke total 1,12-1,20 (preferensi Irav), tanpa whip/woosh, tanpa jolt/snap-zoom (storyboard: "hindari zoom digital yang tiba-tiba"; saya tidak memakai snap/jolt satu pun).
- **Angka yang diukur pada rencana ini (bukan perasaan):**

| Ukuran | K (resep) | Rencana iman |
|---|---|---|
| Shot per menit | 21,9 | 25,8 |
| Durasi shot median (p10 / p90) | 2,63 s (1,17 / 4,50) | 2,06 s (1,40 / 3,78) |
| Kalimat per shot | 0,98 | 0,61 (57 shot untuk 35 kalimat: kalimat panjang dipecah, insert per benda) |
| Potong 0-0,6 s sebelum awal kalimat | 74,5 % | 55 % (31/56); sisanya sengaja di tengah kalimat untuk insert benda/tangan |
| Potong sebelum kata berikut | median 0,094 s | median 0,09 s (p25 0,09, p75 0,09); 15 potongan di antara kata yang menempel dipasang di lembah energi, bukan di tengah kata |
| Energi suara tepat di titik potong | K: 3,4 % potong di tengah kata | 48 dari 56 potongan jatuh di jeda/senyap (< -40 dBFS, median -72 dBFS; bicara median -24 dBFS); 8 di sambungan kata menempel (lembah energi, paling keras -25 dBFS di 87,35) |
| Ukuran (bobot waktu) CU / medium / wide / OTS / insert | 21 / 29 / 25 / 6 / 19 % | 44 / 19 / 15 / 2 / 20 % (label saya sendiri: CU = close-up dan medium close-up; K = label manual, jadi hanya gambaran) |
| Kamera statis (zoom < 2,5 %) | 20,8 % | tidak diukur (belum ada render); rencana: shot <= 1,5 s dan reaksi memakai drift/diam |
| Tanpa whip, woosh, jolt, snap-zoom | - | 0 |

Dialog dominan, jadi porsi close-up (44 %) jauh di atas K (21 %). Wide hanya 15 % (K 25 %): kelas satu ruang, orientasi cukup dari S02, S08, S11, S13.

## 2. Peta 13 scene storyboard ke detik VO

| Scene | Timecode storyboard | VO sebenarnya | Durasi VO | Rencana storyboard | Isi VO | Shot |
|---|---|---|---|---|---|---|
| S01 OPENING: suasana sekolah | 0:00-0:09 | 0,00-2,95 | 2,95 s | 9 s | L01 | 1-1 |
| S02 Maket yang rusak | 0:09-0:20 | 2,95-15,66 | 12,71 s | 11 s | L02, L03 | 2-6 |
| S03 Usulan untuk berbohong | 0:20-0:34 | 15,66-22,84 | 7,18 s | 14 s | L04, L05, L06, L07 | 7-10 |
| S04 Pentingnya kejujuran | 0:34-0:46 | 22,84-37,33 | 14,49 s | 12 s | L08, L09, L10, L11 | 11-16 |
| S05 Iman sebagai pondasi | 0:46-1:01 | 37,33-45,35 | 8,02 s | 15 s | L12, L13 | 17-19 |
| S06 Islam sebagai tiang | 1:01-1:17 | 45,35-59,47 | 14,12 s | 16 s | L14, L15, L16, L17 | 20-25 |
| S07 Perubahan sikap Erlangga | 1:17-1:29 | 59,47-69,40 | 9,93 s | 12 s | L18, L19, L20 | 26-30 |
| S08 Bekerja sama memperbaiki maket | 1:29-1:43 | 69,40-81,75 | 12,35 s | 14 s | L21, L22, L23 | 31-37 |
| S09 Penjelasan tentang ihsan | 1:43-2:02 | 81,75-94,62 | 12,87 s | 19 s | L24, L25, L26, L27 | 38-42 |
| S10 Maket selesai | 2:02-2:13 | 94,62-98,75 | 4,13 s | 11 s | L28 | 43-44 |
| S11 Menyerahkan maket kepada guru | 2:13-2:27 | 98,75-102,93 | 4,18 s | 14 s | L29 | 45-47 |
| S12 Pesan dari guru | 2:27-2:43 | 102,93-116,02 | 13,09 s | 16 s | L30, L31, L32 | 48-52 |
| S13 CLOSING: tiga unsur dalam satu cahaya | 2:43-3:00 | 116,02-132,44 | 16,42 s | 17 s | L33, L34, L35 | 53-57 |

Catatan pemetaan: batas scene memakai kata VO, bukan angka storyboard. Tiga kalimat narasi pindah scene dibanding teks storyboard karena isinya milik aksi berikutnya: "Saat bekerja, Rafi berkata," (80,83) diwakili aksi Rafi berhenti = **awal S09**; "Guru tersenyum." (103,02) = **awal S12** (storyboard S12 Shot 1); "Erlangga terdiam, ia akhirnya mengambil lem dan karton." (59,56) = **awal S07** (storyboard S07 Shot 1-2).

## 3. Perbedaan VO dan naskah (VO menang)

- **7 keterangan dialog tidak dibacakan VO** (mulut karakter yang berbicara memang tampil): "keluh Arip", "Erlangga mengusulkan", "Aqifu menggeleng", "Asadun kemudian berkata", "Rafi menambahkan", "tanya Arip", "jawab Aqifu". Antar-kalimat dialog hanya ada jeda 0,15-0,52 s, jadi memang tidak ada ruang untuk kalimat itu. Yang tetap dibacakan narator: "Erlangga terdiam,", "Saat bekerja, Rafi berkata,", "Guru tersenyum." (mulut tokoh DIAM selama ini).
- Naskah "Erlangga terdiam [..]. Ia akhirnya ..." dibaca bersambung ("Erlangga terdiam, ia akhirnya mengambil lem dan karton.") dalam satu napas, 59,56-62,96.
- "Sebentar lagi" (16,98) dikenali STT sebagai "Sebenernya" (probabilitas 0,60). Saya ikut naskah; **mohon dicek telinga**.
- Nama diucapkan: STT mengenali "Arif/Arib" dan "Akifu" (probabilitas 0,43-0,92). Teks di layar tetap ejaan naskah (Arip, Aqifu); ucapan sebenarnya perlu dicek telinga.
- Ejaan lain hanya salah dengar STT, bukan beda VO: pondasi, perilaku, wujud, salat, ikhlas, sekadar, bertekad.

## 4. Blocking, kontinuitas, dan keadaan maket

Asumsi blocking (belum ada di storyboard; aman dibalik oleh Irav): **semua siswa berdiri** mengelilingi meja utama (tangan bebas, kaki menapak, tanpa klip duduk). Kamera utama berada di belakang-kanan kelas; papan tulis di dinding depan (jauh dari kamera), **jendela di dinding kiri** (sesuai storyboard), meja guru di depan-kanan.

```
            papan tulis (depan)                       meja guru [GURU]
  jendela  .................................................  (muncul S11)
  (kiri,   Asadun  Rafi   Arip   Erlangga   Aqifu   <- sisi jauh meja, menghadap kamera,
  hujan)         \_____ meja utama + maket _____/             busur 3/4 ke tengah
                       (sisi dekat kamera dikosongkan)
  meja siswa lain + tas sekolah (belakang, di tepi frame)       KAMERA UTAMA (belakang-kanan)
```

- Urutan Asadun, Rafi, Arip, Erlangga, Aqifu dari kiri ke kanan = urutan nama di narasi 4,07-6,90 s, jadi satu truck ke kanan cukup untuk lima nama. Arip di sebelah Rafi (S06 Arip menoleh ke Rafi lalu Aqifu), Erlangga di sebelah Aqifu (S03-S04 Aqifu menoleh ke Erlangga).
- Garis 180 derajat: kamera tinggal di sisi dekat meja; hanya S13 (shot 55) melintas ke sisi kanan menghadap jendela, sebagai reveal terakhir.
- Tangan tidak boleh teleport antar shot: pegang benda di tangan yang sama sampai ada aksi yang menggantinya.

**Keadaan maket** (tidak berubah tanpa aksi yang terlihat; storyboard: "maket tidak berubah posisi tanpa interaksi"):

| Keadaan | Waktu VO | Isi |
|---|---|---|
| M0 rusak | 2,95-63,50 | pondasi, dinding, pintu, jendela, halaman mini, tiang kecil tegak; **atap patah dan terlepas** di meja bersama potongan karton (S02 shot 6 harus menampilkannya jelas) |
| M0 -> perbaikan mulai | 63,50-69,40 | Erlangga membuka lem, oles di atap (S07 shot 28-30) |
| M1 | 69,40-81,75 | S08: Rafi merekatkan bagian patah (72,9-74,4), Aqifu menata hiasan + pohon mini (75,0-76,4), Asadun memasang dinding/atap dan menahan atap (76,6-78,5); akhir S08 maket utuh tetapi lem basah |
| M1 -> M2 | 81,75-94,62 | S09: Asadun merapikan bagian kecil (86,0), Aqifu memasang hiasan (87,4), Erlangga mengelap sisa lem (89,0) |
| M2 selesai dengan bekas | 94,62-132,44 | rapi, atap terpasang, tiang tegak, pohon mini di halaman; **garis lem dan tambalan karton tetap terlihat** ("tidak sesempurna sebelumnya" 97,12); pindah ke meja guru di 100,3 dan tetap di sana sampai akhir |

Properti kerja: lem dan karton ada di meja utama sejak shot 2 (Erlangga mengambilnya di 61,5: letakkan di sisi kanan meja, dalam jangkauan Erlangga); gunting di sisi Arip (kiri-tengah) sejak awal; wadah sampah kecil di ujung meja kanan (untuk Erlangga, 78,5-80,1); tas sekolah di 3-4 meja lain di belakang, bukan di meja utama.

## 5. Daftar shot (waktu = detik VO; potong 0,09 s sebelum kata pertama)

Legenda kamera: push/dolly/tilt/truck mengikuti `web/gjcam.js` (mode `fov` untuk push pelan, `dolly` untuk pull-out), easing `sineInOut`, puncak <= 6 %/s untuk push, <= 25 %/s untuk tilt/pan. "Diam 0,8 s lalu push ke 1,15" = `push({t0:t0+0.8,t1,to:1.15,ease:EASE.asym(2,1.6)})`. Jarak kamera dari resep (FOV vertikal 35 derajat): ECU 0,55 m, CU 0,95 m, medium 1,6 m, wide 4 m; **semua diukur di format 9:16, jadi untuk 16:9 sudut vertikalnya tetap, hanya lebar bidang bertambah (cek di `gjcam_uji`, belum diuji)**. Kolom "Suara" = siapa yang terdengar; "mulut" = mulut siapa yang harus bergerak di dalam frame (selain itu semua mulut DIAM).

### S01 OPENING: suasana sekolah (storyboard 0:00-0:09; VO 0,00-2,95 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 1 | 0,00-2,95 | 2,95 | NARASI / semua mulut diam | HOOK: INSERT lalu WIDE (1 gerak, 2 fase) | Fase A 0,00-1,65: low angle genangan di halaman, riak tetes hujan, daun pohon bergoyang pelan; tilt-up membuka fasad gedung SMA (tepat di kata 'halaman' 1,74). Fase B 1,65-2,95: kamera maju ke satu jendela kelas kiri yang berlampu hangat, berhenti di kaca basah sebelum cut ke kelas. Tanpa karakter. | Gerak sejak frame 0, tanpa potong di dalamnya: A tilt-up (sekitar 11 % tinggi), B dolly-in 1,3 s (laju sekitar 8 %/s, sedikit di atas batas 6 %/s karena hanya 1,3 s tersisa; jangan dipercepat). Ini storyboard S01 Shot 1+2. | gedung SMA, halaman, genangan, pohon, hujan, langit mendung, jendela kelas dari luar |

### S02 Maket yang rusak (storyboard 0:09-0:20; VO 2,95-15,66 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 2 | 2,95-7,31 | 4,36 | NARASI / semua mulut diam | WIDE lalu TRUCK | Interior kelas dari belakang-kanan, lima siswa berdiri melingkar di sisi jauh meja utama (kiri ke kanan: Asadun, Rafi, Arip, Erlangga, Aqifu = urutan nama di narasi), jendela berhujan di kiri. Kamera diam pada 'Di dalam kelas', lalu truck pelan ke kanan; tiap nama disebut, tokoh itu mengangkat muka dari maket (Asadun 4,07; Rafi 4,90; Arip 5,66; Erlangga 6,22; Aqifu 6,90). Label nama 3D muncul di badan pada kata nama (keputusan Irav no. 4). Semua mulut diam. | Diam 0,8 s, truck 12 % layar dalam 3 s (ease-in-out), WIDE ke MS. Cut masuk 0,09 s sebelum 'Di'. | kelas lengkap (lihat bagian aset), 5 tokoh + label nama, maket rusak, lem/karton/gunting di meja |
| 3 | 7,31-8,90 | 1,59 | NARASI / semua mulut diam | MEDIUM group | 'masih berkumpul menyelesaikan': kelompok dari depan-kiri, tangan bergerak kecil (Arip memegang sisi maket, Rafi merapikan karton, Aqifu menata hiasan, Asadun menunjuk, Erlangga bersandar melihat). Tidak boleh diam seperti patung (catatan storyboard). | Statis lalu drift 1 %/s. | 5 tokoh, maket, karton |
| 4 | 8,90-11,72 | 2,82 | NARASI / semua mulut diam | INSERT maket | Kata 'maket' (8,96). Close-up maket utuh-sebagian di tengah meja: pondasi, dinding, pintu, jendela, halaman mini; atap sudah terlepas di sisi (lihat urutan keadaan maket). Berlangsung sampai 'Islam' (11,46): tidak ada kata benda lain, jadi tetap pada maket. | Push pelan 1 %/s (insert), tanpa gerak samping. | maket kondisi M0 (rusak), karton, meja |
| 5 | 11,72-13,14 | 1,42 | NARASI / semua mulut diam | MEDIUM group (reaksi) | 'Namun, sebagian maket mereka': Arip menunduk khawatir, Erlangga melihat atap yang terlepas, Asadun, Rafi, Aqifu ikut melihat (storyboard S02 Shot 2). | Statis, drift 1 %/s (reaksi, K: zoom <= 1,5 %/s). | 5 tokoh, maket M0 |
| 6 | 13,14-15,66 | 2,52 | NARASI / semua mulut diam | CLOSE-UP maket rusak | 'rusak setelah tidak sengaja tersenggol': atap patah tergeletak di meja bersama potongan karton, jejak sobekan. Di 'tersenggol' (14,80) satu potongan karton bergeser sedikit lalu diam (gerak benda saja, bukan kejadian baru). | Push 2-3 %/s, berhenti 0,13 s sebelum cut. | maket M0: atap patah, potongan karton |

### S03 Usulan untuk berbohong (storyboard 0:20-0:34; VO 15,66-22,84 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 7 | 15,66-16,89 | 1,23 | ARIP / mulut: ARIP | MEDIUM CLOSE-UP (3/4) | 'Bagaimana ini?' Arip menatap maket, alis turun, panik ringan, tangan menunjuk bagian rusak. Sudut 3/4 (bukan frontal). | Statis (shot hanya 1,2 s). | Arip, maket M0 |
| 8 | 16,89-18,77 | 1,88 | ARIP / mulut: ARIP | CLOSE-UP Arip | 'Sebentar lagi harus dikumpulkan.' Arip mengangkat muka dari maket ke teman-temannya, tangan masih di bagian rusak; napas pendek. | Diam 0,6 s lalu push ke 1,08. | Arip |
| 9 | 18,77-21,44 | 2,67 | ERLANGGA / mulut: ERLANGGA | MEDIUM CLOSE-UP (3/4) | 'Kita bilang saja maketnya rusak karena hujan.' Santai: bahu naik sedikit, satu tangan bergerak ringan, pandang bergantian ke Arip dan maket. | Diam 0,8 s lalu push ke 1,12. | Erlangga |
| 10 | 21,44-22,84 | 1,40 | ERLANGGA (di luar layar) / semua mulut diam | REAKSI CLOSE-UP Aqifu | 'Guru pasti percaya.' Aqifu menoleh pelan ke Erlangga, ekspresi tidak setuju. Suara Erlangga tetap jalan, mulut Aqifu diam (storyboard S03 Shot 3). | Drift 1 %/s. | Aqifu |

### S04 Pentingnya kejujuran (storyboard 0:34-0:46; VO 22,84-37,33 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 11 | 22,84-24,89 | 2,05 | AQIFU / mulut: AQIFU | MEDIUM SHOT (OTS Erlangga) | 'Tapi itu bukan kenyataannya.' Aqifu menggeleng sedikit, satu tangan terangkat ringan (penolakan), menatap Erlangga yang bahunya jadi foreground blur. | Statis, push ke 1,06 (shot 2 s). | Aqifu, Erlangga (foreground) |
| 12 | 24,89-26,49 | 1,60 | AQIFU (di luar layar) / semua mulut diam | CLOSE-UP Erlangga (reaksi) | 'Kita tidak seharusnya berbohong.' Suara Aqifu jatuh di wajah Erlangga: senyum santai memudar, ekspresi sedikit berubah tetapi belum sadar salah (storyboard S04 Shot 2). Mulut Erlangga diam. | Diam, drift 1 %/s. Perubahan ekspresi Erlangga mulai di jeda VO 0,52 s sebelumnya (24,68-24,98, masih di shot 11). | Erlangga |
| 13 | 26,49-29,64 | 3,15 | ASADUN / mulut: ASADUN | MEDIUM SHOT | 'Kita mungkin bisa menyembunyikan kesalahan dari guru,': Asadun mengangkat pandangan dari maket ke teman, tenang dan serius. Tangan menyentuh tepi meja. Wajah sedikit lebih hangat (catatan storyboard). | Diam 0,6 s, lalu push pelan. Potong di jeda koma 29,55-29,73. | Asadun |
| 14 | 29,64-31,50 | 1,86 | ASADUN / mulut: ASADUN | MEDIUM CLOSE-UP | 'tetapi tidak dari Allah.' Tangan Asadun menekan udara (gestur tegas, terukur) tepat di 'tidak' (30,18) dan 'Allah' (30,78). Tanpa simbol atau cahaya khusus. | Lanjut push ke 1,15 (laju 4-5 %/s). | Asadun |
| 15 | 31,50-33,55 | 2,05 | ASADUN / mulut: ASADUN | MEDIUM CLOSE-UP | 'Iman mengajarkan kita untuk yakin': Asadun memandang berkeliling, lalu ke kamera-kiri (teman). Gestur tangan terbuka. | Push berlanjut, selesai 0,13 s sebelum cut. | Asadun |
| 16 | 33,55-37,33 | 3,78 | ASADUN (di luar layar) / semua mulut diam | MEDIUM group (reaksi) | 'bahwa Allah selalu mengetahui segala sesuatu.' Teman mulai memperhatikan: Arip dan Rafi menoleh ke Asadun, Aqifu mengangguk kecil, Erlangga menunduk ke maket. Mulut semua diam. | Dolly pelan (lambat) 3 s, ease-in-out. | 5 tokoh |

### S05 Iman sebagai pondasi (storyboard 0:46-1:01; VO 37,33-45,35 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 17 | 37,33-39,68 | 2,35 | RAFI / mulut: RAFI (awal shot) | MEDIUM CLOSE-UP lalu TILT-DOWN ke insert | 'Iman adalah pondasi yang menguatkan hati': Rafi memandang Asadun (sudut 3/4), tangan kanan bergerak ke maket. Di 'pondasi' (38,12) kamera tilt-down dari wajahnya ke dasar maket, telunjuk Rafi menunjuk pondasi. Mulut Rafi hanya tampak di 1 s pertama. | Diam 0,6 s, tilt-down 20 %/s selama 0,9 s (K: tilt 7 % dalam 1 s, puncak 20 %/s), lalu tahan di pondasi. | Rafi, maket (pondasi jelas), tangan menunjuk |
| 18 | 39,68-41,79 | 2,11 | RAFI / mulut: RAFI | CLOSE-UP (3/4) | 'dan menjadi dasar dalam bertindak.' Kembali ke wajah Rafi, tenang, tatap ke Asadun lalu ke teman-teman. | Diam 0,5 s lalu push ke 1,10. | Rafi |
| 19 | 41,79-45,35 | 3,56 | RAFI / mulut: RAFI | CLOSE-UP (hampir frontal) | 'Kalau pondasinya rapuh, perilaku kita juga mudah menyimpang.' Yakin dan tenang (storyboard S05 Shot 3). Di 'rapuh' (42,56) satu jari menggoyang pelan satu sisi pondasi di tepi frame (bukan bangunan raksasa). | Diam 0,8 s lalu push ke 1,15. | Rafi, pondasi maket |

### S06 Islam sebagai tiang (storyboard 1:01-1:17; VO 45,35-59,47 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 20 | 45,35-47,35 | 2,00 | ARIP / mulut: ARIP | MEDIUM CLOSE-UP | 'Lalu, bagaimana dengan Islam?' Arip memiringkan kepala, melihat Rafi (kiri) lalu Aqifu (kanan), penasaran. | Statis lalu push ke 1,06. | Arip |
| 21 | 47,35-49,67 | 2,32 | AQIFU / mulut: AQIFU | MEDIUM SHOT | 'Islam adalah wujud nyata dari iman.' Aqifu mengangkat tangan perlahan (telapak terbuka), tegas tetapi tidak menghakimi. | Statis 0,7 s lalu push ke 1,08. | Aqifu |
| 22 | 49,67-52,43 | 2,76 | AQIFU / mulut: AQIFU | MEDIUM CLOSE-UP | 'Melalui Islam, kita menjalankan perintah Allah,': gestur tangan mengikuti ucapan (tangan bergerak maju pada 'menjalankan' 51,00). | Diam 0,8 s lalu push ke 1,12. | Aqifu |
| 23 | 52,43-55,60 | 3,17 | AQIFU / mulut: AQIFU | CLOSE-UP (gestur hitung) | 'seperti salat, berpuasa, dan berkata jujur.' Tiga ketukan jari/hitungan tangan di 'salat' 52,92, 'berpuasa' 53,60, 'jujur' 54,98. Tanpa simbol ibadah; makna lewat gestur. | Lanjut push ke 1,18, laju 4-5 %/s. | Aqifu (tangan kaku-donor: lihat risiko) |
| 24 | 55,60-57,37 | 1,77 | AQIFU (di luar layar) / semua mulut diam | INSERT maket (TILT-UP) | 'Seperti tiang yang menopang bangunan,': kamera mulai di pondasi pada 'Seperti' lalu tilt-up ke tiang-tiang kecil pada 'tiang' (56,10). Tiang berdiri tegak (belum rusak), menopang atap-teras kecil. | Tilt-up 0,6 s (puncak 20 %/s), tahan di tiang. Menyambung dengan insert pondasi S05. | maket (tiang kecil, pondasi), meja |
| 25 | 57,37-59,47 | 2,10 | AQIFU / mulut: AQIFU | MEDIUM CLOSE-UP | 'Islam membimbing kehidupan kita.' Aqifu menyelesaikan penjelasan, menatap teman, anggukan kecil di 'kita' (59,0). | Push berlanjut ke 1,12. | Aqifu |

### S07 Perubahan sikap Erlangga (storyboard 1:17-1:29; VO 59,47-69,40 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 26 | 59,47-61,53 | 2,06 | NARASI / semua mulut diam | CLOSE-UP Erlangga (mulut diam) | 'Erlangga terdiam, ia akhirnya': Erlangga menunduk sebentar melihat maket, ekspresi serius, napas dalam. Narasi, jadi mulut diam; perubahan hanya di mata dan alis (storyboard: tindakan, bukan emosi berlebih). | Diam 0,8 s lalu push ke 1,10. | Erlangga |
| 27 | 61,53-63,15 | 1,62 | NARASI / semua mulut diam | INSERT tangan | 'mengambil lem dan karton.' Tangan Erlangga meraih botol lem pada 'lem' (62,04) dan menggeser lembar karton pada 'karton' (62,46); kedua barang sudah ada di meja sejak S02. | Push 1 %/s ke tangan, atau truck 10 % ke kanan (ikut tangan). | tangan Erlangga, lem, karton |
| 28 | 63,15-65,39 | 2,24 | ERLANGGA / mulut: ERLANGGA | MEDIUM CLOSE-UP | 'Baiklah, kita perbaiki bersama.' Erlangga memandang teman-temannya (bukan menunduk), lem sudah di tangan, mulai bergerak ke atap yang terlepas. | Diam 0,6 s, push ke 1,12. | Erlangga, lem, karton |
| 29 | 65,39-66,97 | 1,58 | ERLANGGA / mulut: ERLANGGA | CLOSE-UP | 'Lebih baik mengakui kesalahan': tulus, pandangan lurus, tidak dramatis. | Diam lalu push 1,08. | Erlangga |
| 30 | 66,97-69,40 | 2,43 | ERLANGGA / mulut: ERLANGGA (jika di frame) | MEDIUM group (reaksi) | 'daripada menutupinya dengan kebohongan.' Erlangga di tepi frame sambil mengoleskan lem; Asadun tersenyum kecil, Aqifu mengangguk ringan (storyboard S07 Shot 3). | Dolly lambat, mundur ke medium. | 5 tokoh, lem, atap |

### S08 Bekerja sama memperbaiki maket (storyboard 1:29-1:43; VO 69,40-81,75 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 31 | 69,40-70,91 | 1,51 | NARASI / semua mulut diam | WIDE group | 'Mereka pun bekerja sama.' Kelima tokoh mulai bergerak serentak (Arip mengambil gunting, Rafi membuka lem, dst.). Mulut diam. | Statis lalu dolly-in pelan. | 5 tokoh, gunting, lem, karton, maket M0 |
| 32 | 70,91-72,41 | 1,50 | NARASI / semua mulut diam | CLOSE-UP Arip + gunting | 'Arip memotong karton,': gunting memotong lembar karton, serpih jatuh. Bilah gunting bergerak nyata (4 gunting di 71,2 / 71,5 / 71,8 / 72,1). | Statis dengan drift 1 %/s. | Arip, gunting, karton (berpotongan) |
| 33 | 72,41-74,46 | 2,05 | NARASI / semua mulut diam | CLOSE-UP Rafi + lem | 'Rafi merekatkan bagian yang patah,': lem dioles di sisi patah, dua bagian ditekan menyatu dan ditahan 0,5 s. Ujung lem diarahkan tepat ke patahan. | Drift 1 %/s. | Rafi, lem, potongan maket |
| 34 | 74,46-76,63 | 2,17 | NARASI / semua mulut diam | MEDIUM CLOSE-UP Aqifu | 'Aqifu merapikan hiasan,': menata hiasan kecil, lalu menempatkan pohon mini di halaman maket (selesai di 'hiasan' 76,06). | Statis lalu push ke 1,05. | Aqifu, hiasan kecil, pohon mini |
| 35 | 76,63-78,52 | 1,89 | NARASI / semua mulut diam | MEDIUM CLOSE-UP Asadun | 'sementara Asadun menyusun kembali maket.' Asadun memasang kembali dinding/atap dan menahan atap dengan dua telapak sampai merekat. | Push ke 1,06. | Asadun, atap, maket M1 |
| 36 | 78,52-80,06 | 1,54 | NARASI / semua mulut diam | MEDIUM SHOT Erlangga | 'Erlangga membantu membersihkan meja.' Mengumpulkan sisa karton ke satu tumpukan lalu menyapukan tangan; potongan masuk ke wadah/tempat sampah kecil. | Drift 1 %/s. | Erlangga, sisa karton, wadah sampah kecil |
| 37 | 80,06-81,75 | 1,69 | NARASI / semua mulut diam | WIDE group | 'meja. Saat bekerja,': Erlangga masih menyapu meja di sisi frame; kelimanya bekerja bersamaan, maket mulai terlihat utuh (M1). Posisi sama dengan S02. | Dolly-in sangat pelan; menahan 1 s. | 5 tokoh, maket M1 |

### S09 Penjelasan tentang ihsan (storyboard 1:43-2:02; VO 81,75-94,62 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 38 | 81,75-86,00 | 4,25 | NARASI lalu RAFI / mulut: RAFI (mulai 82,79) | MEDIUM CLOSE-UP Rafi | 'Rafi berkata,' (narasi, mulut diam): Rafi berhenti dari pekerjaannya, menatap maket, lalu menoleh ke teman. Mulai 82,79 ia bicara: 'Jangan lupa ihsan.' lalu 'Ihsan berarti melakukan sesuatu'. Ramah, tulus, tangan menunjuk hasil kerja. | Diam 1 s (narasi), push ke 1,15 setelah ia bicara. | Rafi, maket M1 |
| 39 | 86,00-87,35 | 1,35 | RAFI (di luar layar) / semua mulut diam | INSERT tangan Asadun | 'dengan sebaik-baiknya': Asadun merapikan bagian kecil maket dengan teliti (ujung jari). | Drift 1 %/s. | Asadun (tangan), maket M1 |
| 40 | 87,35-89,01 | 1,66 | RAFI (di luar layar) / semua mulut diam | INSERT tangan Aqifu | 'dan ikhlas karena Allah,': Aqifu memasang hiasan kecil dengan hati-hati. | Drift 1 %/s. | Aqifu (tangan), hiasan |
| 41 | 89,01-90,66 | 1,65 | RAFI (di luar layar) / semua mulut diam | INSERT tangan Erlangga | 'bukan sekadar ingin dipuji.' Erlangga membersihkan sisa lem di tepi maket tanpa menoleh ke siapa pun (makna lewat tindakan). | Drift 1 %/s. | Erlangga (tangan), sisa lem, kain/tisu |
| 42 | 90,66-94,62 | 3,96 | RAFI / mulut: RAFI | CLOSE-UP Rafi | 'Kita berbuat baik karena sadar bahwa Allah selalu mengawasi.' Kembali ke Rafi, tulus, menyelesaikan kalimat; tidak ada simbol atau cahaya khusus (catatan storyboard). | Diam 0,6 s lalu push ke 1,15. | Rafi |

### S10 Maket selesai (storyboard 2:02-2:13; VO 94,62-98,75 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 43 | 94,62-96,98 | 2,36 | NARASI / semua mulut diam | CLOSE-UP maket selesai | 'Akhirnya, maket itu selesai, meskipun': maket M2 rapi, atap terpasang, tiang tegak, pohon mini di halaman; garis lem dan tambalan karton masih terlihat. Cahaya mulai lebih hangat. | Push 2 %/s. | maket M2 (selesai dengan bekas) |
| 44 | 96,98-98,75 | 1,77 | NARASI / semua mulut diam | DOLLY-OUT ke WIDE group | 'tidak sesempurna sebelumnya.' Dari bekas retakan di atap, kamera menjauh membuka lima tokoh: Arip tersenyum lega, Asadun mengangguk puas, Erlangga terlihat senang (storyboard S10 Shot 3 digabung). | Dolly-out lambat 1,7 s (storyboard: slow dolly-out). | 5 tokoh, maket M2 |

### S11 Menyerahkan maket kepada guru (storyboard 2:13-2:27; VO 98,75-102,93 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 45 | 98,75-99,89 | 1,14 | NARASI / semua mulut diam | WIDE bagian depan kelas | 'Mereka menyerahkannya': Guru berdiri dekat meja guru di depan (muncul pertama kali; label nama saat 'guru' 100,00). Kelima siswa berjalan dari meja utama sambil membawa maket (Asadun memegang alasnya). | Statis lalu dolly-in; kamera tidak mengikuti langkah (kaki: lihat risiko). | kelas depan, meja guru, Guru, 5 tokoh, maket M2 |
| 46 | 99,89-101,57 | 1,68 | NARASI / semua mulut diam | MEDIUM two-shot lalu PUSH ke Guru | 'guru, sekaligus menjelaskan': Asadun meletakkan maket di meja guru, tangan menjelaskan (mulut Asadun DIAM karena narasi). Kamera push dari two-shot ke MCU Guru yang melihat maket lalu para siswa (storyboard S11 Shot 2+3 digabung). | Push 4 %/s 1,7 s. | Asadun, Guru, meja guru, maket M2 |
| 47 | 101,57-102,93 | 1,36 | NARASI / semua mulut diam | MEDIUM shot lima siswa | 'kejadian sebenarnya.' Lima siswa berdiri berdampingan, sedikit gugup tetapi jujur (bahu tegak, pandangan ke guru). | Statis. | 5 tokoh |

### S12 Pesan dari guru (storyboard 2:27-2:43; VO 102,93-116,02 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 48 | 102,93-104,08 | 1,15 | NARASI / semua mulut diam | MEDIUM shot Guru | 'Guru tersenyum.' Guru melihat maket, tersenyum, satu tangan menunjuk maket dengan gestur sederhana. Mulut Guru diam. | Statis, push 1 %/s. | Guru (Bu Tuha), maket |
| 49 | 104,08-108,60 | 4,52 | GURU / mulut: GURU | MEDIUM CLOSE-UP Guru | 'Kalian telah belajar sesuatu yang lebih penting daripada membuat maket.' Hangat, bersahabat, bukan seperti pidato. Pandangan ke siswa, anggukan kecil per frasa. | Diam 0,8 s lalu push ke 1,15. | Guru |
| 50 | 108,60-110,43 | 1,83 | GURU / mulut: GURU | CLOSE-UP Guru | 'Iman menjadi pondasi,' Gestur tangan ke arah maket (pondasi). | Diam, drift 1 %/s. | Guru, maket |
| 51 | 110,43-112,97 | 2,54 | GURU (di luar layar) / semua mulut diam | REAKSI lima siswa | 'Islam menjadi pedoman dalam tindakan,' Asadun mengangguk pelan, Arip tersenyum, Erlangga terlihat memahami. Mulut diam. | Statis / dolly sangat lambat. | 5 tokoh |
| 52 | 112,97-116,02 | 3,05 | GURU / mulut: GURU | CLOSE-UP Guru | 'dan ihsan menyempurnakan setiap perbuatan.' Penutup nasihat, senyum hangat. | Diam 0,6 s lalu push ke 1,15. | Guru |

### S13 CLOSING: tiga unsur dalam satu cahaya (storyboard 2:43-3:00; VO 116,02-132,44 s)

| No | Mulai-selesai | Durasi | Suara / mulut | Jenis | Isi gambar dan aksi | Kamera | Aset |
|---|---|---|---|---|---|---|---|
| 53 | 116,02-119,51 | 3,49 | NARASI / semua mulut diam | WIDE group + guru | 'Kelima siswa itu memahami bahwa agama bukan hanya untuk': lima siswa berdiri bersama di depan meja yang berisi maket, Guru di dekat mereka, saling tersenyum. Hujan sudah lebih ringan di kaca. | Statis lalu dolly-in pelan 1,5 %/s. | kelas depan, 5 tokoh, Guru, maket M2 |
| 54 | 119,51-122,19 | 2,68 | NARASI / semua mulut diam | MEDIUM group | 'dipelajari, tetapi juga diterapkan.' Lima siswa tersenyum, saling menoleh. | Push ke 1,06. | 5 tokoh |
| 55 | 122,19-125,39 | 3,20 | NARASI / semua mulut diam | DOLLY-OUT wide + jendela | 'Iman menguatkan hati, Islam menuntun perilaku,' Kamera menjauh dari kelompok (kamera di sisi kanan menghadap jendela kiri), jendela terlihat di belakang mereka, hujan mereda, cahaya matahari lembut mulai masuk. | Dolly-out lambat 3,2 s (K: pull-out pelan -6 % dalam 1,9 s; di sini lebih panjang karena reveal). | kelas, jendela + hujan reda, langit mulai terang |
| 56 | 125,39-128,43 | 3,04 | NARASI / semua mulut diam | INSERT sinar di meja/maket | 'dan ihsan menjadikan setiap langkah lebih tulus.' Sinar matahari lembut jatuh melintasi meja dan sisi maket; tanpa glow atau partikel (aturan storyboard). | Drift 1 %/s, tahan. | jendela, sinar matahari (lembut), maket M2 |
| 57 | 128,43-132,44 | 4,01 | NARASI / semua mulut diam | FINAL close-up maket | 'Mereka bertekad menerapkannya setiap hari, di sekolah, dan rumah.' Kamera mendekat pelan ke maket yang terkena cahaya. Berhenti di kata terakhir 'rumah.' (132,10). VO berakhir 132,44. | Push pelan 1-2 %/s sampai akhir, ease-out di akhir. | maket M2, cahaya jendela |
| 58 | 132,44-136,94 | 4,50 | - / semua mulut diam | EKOR (di luar VO, ikut storyboard) | Setelah 'rumah.': teks 'IMAN • ISLAM • IHSAN' masuk (+0,3 s), lalu 'Tiga unsur yang membimbing kehidupan seorang Muslim.' (+1,5 s), tahan, fade ke hitam. Saran total ekor 4,5 s (132,44-136,9). Tidak ada dialog tambahan. | Kamera tahan pada maket; musik fade out. | kartu teks 2 baris, final maket |

Nomor shot 1 sengaja satu shot dua fase: storyboard S01 Shot 1 (establishing) dan Shot 2 (mendekat ke jendela) hanya muat 2,95 s dalam satu kalimat narasi. Di film ini "Shot 1" storyboard tiap scene adalah shot nyata, bukan penjelasan cara membuat shot.

### Kemungkinan gabung bila ingin mendekati K (1 kalimat = 1 shot)
Shot 7+8 (Arip, 3,1 s, 2 kalimat pendek), 13+14 (Asadun, L10 utuh 5 s), 17+18 (Rafi, L12 utuh 4,3 s), 22+23 (Aqifu, L16 utuh 5,7 s); shot 38 sudah memuat 2 kalimat. Tiap gabungan membuat shot > 3 s dengan push; pilihan akhir milik produser/animator setelah animatic.

### Ending (ekor)
Aturan kantor: berhenti di kalimat terakhir lalu potong hitam, tanpa dialog tambahan, kecuali naskah bilang lain. **Storyboard S13 bilang lain** (teks "IMAN • ISLAM • IHSAN", lalu "Tiga unsur yang membimbing kehidupan seorang Muslim.", musik fade out, tahan beberapa detik, fade ke hitam). Saya tulis sebagai shot 58 di luar VO; VO tidak digeser. Tanpa dialog tambahan. Bila Irav memilih potong hitam langsung: potong di 132,44 (VO berakhir; bicara terakhir 132,10 s). Total film = intro Remotion + 132,44 s + ekor 4,5 s.

### Label nama (keputusan Irav no. 4)
Pertama kali muncul (lalu hilang ~2 s): Asadun 4,07 | Rafi 4,90 | Arip 5,66 | Erlangga 6,22 | Aqifu 6,90 (pada kata nama di narasi; di shot 2) | Guru 100,00 (kata "guru,"; tampil sejak 98,75 di shot 45). Hingga 3 label tampil bersamaan di 5,7-6,9 s: letakkan di badan, jangan menutup wajah.

### Sambungan antar-shot yang wajib dijaga (continuity posisi)

| Dari -> ke | Yang harus sama |
|---|---|
| 1 -> 2 | Jendela berlampu di sisi KIRI fasad menjadi jendela KIRI kelas; hujan di kaca sama deras. |
| 5 -> 6 -> 7 -> 9 | Atap patah tergeletak di sisi kanan-depan maket (dekat Erlangga); jari Arip menunjuk ke sisi itu; Erlangga menatap sisi yang sama. |
| 9 -> 10 -> 11 | Bahu Erlangga naik (akhir 9); Aqifu menoleh dari kanan ke kiri (10); OTS dari belakang Erlangga (11) dengan Aqifu menatap kiri-bawah kamera. |
| 12 -> 13 | Wajah Erlangga memudar (12); Asadun mengangkat pandangan dari maket (13), tangan di tepi meja (sama sisi). |
| 14 -> 15 | Tangan Asadun turun setelah 'Allah' (31,1) sebelum 'Iman' (31,59), bukan menggantung. |
| 16 -> 17 | Rafi menatap ke kiri (Asadun di kiri Rafi); Arip dan Rafi menoleh ke Asadun di shot 16 sudah searah. |
| 17 -> 18 -> 19 | Telunjuk Rafi di pondasi (17) turun ke sisi (18), lalu menyentuh sisi pondasi yang sama saat 'rapuh' (19). |
| 20 -> 21 | Arip menatap kiri (Rafi) lalu kanan (Aqifu); Aqifu di kanan Arip menjawab dengan tangan naik perlahan. |
| 23 -> 24 -> 25 | Hitungan jari Aqifu selesai di 54,98; shot 24 hanya maket (pondasi ke tiang); Aqifu kembali dengan tangan turun. |
| 25 -> 26 -> 27 | Aqifu mengangguk di 'kita' (58,98); Erlangga menunduk tanpa menatapnya (26); tangan kanan Erlangga turun ke meja lalu meraih lem (27). |
| 27 -> 28 -> 30 | Lem di tangan kanan Erlangga, karton di tangan kiri; tetap sama sampai 69,4. |
| 30 -> 31 -> 32 | Erlangga mengoles di tepi frame; gunting sudah di tangan Arip saat 31 mulai (kelima serentak bergerak). |
| 33 -> 38 | Lem di tangan Rafi dari 72,4; di 38 ia menurunkannya ke meja saat berhenti (81,75). |
| 35 -> 39 | Asadun masih menahan atap (35); di 39 ujung jarinya merapikan bagian kecil tanpa melepas atap. |
| 43 -> 44 -> 45 | Maket M2 di tengah meja (43); Asadun mengangkat alasnya (45) dan kelimanya berjalan ke kanan-depan ke meja guru. |
| 46 -> 47 -> 53 | Maket sudah di meja guru dan TETAP di sana sampai akhir; lima siswa berbaris di depan meja guru; S13 (53) mempertahankan susunan itu. |
| 52 -> 53 | Guru menyelesaikan nasihat; di 53 Guru berdiri dekat siswa, bukan di balik meja. |
| 55 -> 56 -> 57 | Sinar datang dari jendela KIRI di semua; tidak berpindah sisi. |

## 6. Pencahayaan (progresi) dan lip-sync

Kunci storyboard: awal natural agak dingin (mendung) -> konflik sedikit lebih kontras -> penjelasan natural, komposisi lebih hangat -> penyelesaian makin hangat -> ending matahari lembut menembus jendela. Tanpa glow, partikel, atau efek cahaya religius. Bayangan tidak pernah hitam (luar `#433A50`, dalam `#453111`, ANALISA_KACAURUS). Angka R-B dan kontras di bawah adalah **usulan** dari tabel target (K: +28,6 dan 119); belum ada ukuran referensi untuk adegan hujan, ukur dengan `scripts/ukur_cahaya.py` pada sampel pertama.

| Waktu VO | Shot | Suasana | Key / fill / praktis | R-B (usulan) | Kontras p95-p5 (usulan) |
|---|---|---|---|---|---|
| 0,00-2,95 | 1 | luar mendung | cahaya langit rata abu-biru lembut; satu jendela berlampu hangat sebagai aksen praktis | +5 | 110 |
| 2,95-15,66 | 2-6 | natural agak dingin | key dari jendela kiri abu-biru lembut, fill lavender, lampu langit-langit redup/mati | +8 | 115 |
| 15,66-26,49 | 7-12 | konflik | key + 10-15 %, fill - 15-20 %, bayangan sisi jauh dari jendela lebih jelas (tetap tidak hitam) | +8 | 130 |
| 26,49-59,47 | 13-25 | penjelasan | kembali natural; komposisi lebih hangat (+3 R-B), wajah Asadun sedikit lebih hangat (storyboard S04) | +12 | 120 |
| 59,47-81,75 | 26-37 | perubahan sikap + kerja | hangat bertahap; lampu kelas hangat menyala (praktis), kontras turun | +16 | 115 |
| 81,75-94,62 | 38-42 | ihsan | hangat nyaman | +20 | 115 |
| 94,62-98,75 | 43-44 | maket selesai | storyboard: "lighting mulai lebih hangat" | +24 | 115 |
| 98,75-116,02 | 45-52 | guru | hangat dan optimistis; hujan ringan di kaca | +26 | 115 |
| 116,02-122,19 | 53-54 | penutup | hangat, hujan mulai mereda | +28 | 115 |
| 122,19-128,43 | 55-56 | hujan mereda | **matahari lembut mulai menembus jendela** (sinar di lantai/meja, tepi lembut) | +32 | 120 |
| 128,43-132,44 + ekor | 57-58 | puncak hangat | sinar lembut di maket; tahan di ekor | +34 | 120 |

Karena storyboard minta tiap scene dapat dirender terpisah tanpa kehilangan continuity: **parameter cahaya = fungsi waktu VO global** (bukan nilai per berkas scene).

**Lip-sync (`iman/audio/vo_spk.json`):** mulut hanya bergerak pada jendela pembicara itu. Mulut DIAM selama 54,1 s narasi (termasuk "Erlangga terdiam,", "Saat bekerja, Rafi berkata,", "Guru tersenyum.", dan saat Asadun menjelaskan di S11). Reaksi (shot 10, 12, 16, 24, 51 dst.) memakai suara pembicara di luar layar: mulut penonton-tokoh diam. Gerak kepala per kata/suku kata dari `vo_words.json` untuk yang bicara.

## 7. Aset

### 7a. Karakter
| Tokoh | File | Status | Catatan |
|---|---|---|---|
| Asadun, Rafi, Arip, Erlangga, Aqifu | `web/lo/{asadun,rafi,arip,erlangga,aqifu}.glb` (mentah `iman/raw/<Nama>/*.glb`, 4,8 jt segitiga) | ADA, sudah disederhanakan (139.994-139.996 segitiga, 1 material) | **0 skin, 0 animasi** (dibaca dari JSON GLB): bukan rig Tripo. Lewat donor Satria; tangan kaku, jari tidak ada. Perlu ukur `FACES` (facegrid.html) untuk mata/mulut/lip-sync dan `ARM_FIX` per tokoh. Lebar x 0,28-0,34 dan z 0,86-0,94 menunjukkan T-pose menghadap +x (sama dengan Budi/Wati: `srcRotY:-PI/2`) |
| Guru | `web/lo/butuha.glb` (mentah `iman/raw/BuTuha/Bu Tuha.glb`) | ADA (keputusan Irav no. 5), 139.982 segitiga, 0 skin | Pakai ini. `amba` TIDAK dipakai. Label nama "Guru" vs "Bu Tuha" belum diputuskan (pertanyaan 3) |
| Seragam (dari atlas tekstur, bukan render) | - | Siswa: kemeja putih + bawahan abu-biru, lencana merah-putih dan emblem; Bu Tuha: seragam khaki/cokelat dengan lencana hijau | Jangan ganti pakaian di tengah cerita (aturan storyboard) |
| Gerakan | `web/motions/mawar_motions.glb` (92 klip) | ADA | Usul: `standing_relax`/`idle` (default semua), `agree` (angguk), `look_around`, `frustrated_01/02` atau `complain_01` (Arip S03), `fold_arms`, `walk` (S11). **Tidak ada klip** menunjuk, memotong, mengoles lem, merapikan: pakai IK (`armPalm`, `reachPalm`, `holdProp`, `pointAt`) |

### 7b. Yang belum ada (diminta produser ke art director / Irav)
| Kelompok | Aset | Dipakai di shot | Catatan |
|---|---|---|---|
| Eksterior (hanya shot 1, 2,95 s) | gedung sekolah SMA (1-2 lantai, deretan jendela kelas, satu jendela kiri berlampu hangat), halaman (paving/aspal), **genangan** dengan riak hujan, pohon (boleh pakai `pohon_gede`, `beringin`, `pohon_mangga_*` yang ada), hujan (garis tipis, "tidak terlalu dramatis"), langit mendung | 1 | Satu fasad cukup; tidak perlu seluruh sekolah. Aksen praktis: lampu jendela |
| Kelas: ruang | dinding, **lantai keramik** (ubin sederhana), plafon + lampu, **jendela kiri** dengan tetes hujan mengalir (kaca bening, di luar backplate langit/halaman samar), pintu | 2-57 | Ruang harus punya kedalaman: kamera belakang-kanan dan sisi kanan (shot 55) |
| Kelas: perabot | meja dan kursi siswa **kayu** (±8-10 set), meja utama besar di tengah (dua meja digabung), **meja guru** + kursi guru di depan, **tas sekolah** di 3-4 meja lain | 2-57 | Kayu sederhana, voxel; meja utama muat maket + 5 tokoh berdiri |
| Kelas: dinding | **papan tulis besar** di depan, **poster pendidikan** (2-3, tanpa simbol religius), **jam dinding**, **kalender sekolah** | 2, 45-57 | Tulisan harus tajam (kanvas, bukan tekstur Tripo; ada pelajaran ep1). Isi papan tulis: kosong/bekas kapur samar (usulan), bukan kalimat baru |
| **Maket (hero prop)** | pondasi, dinding, atap (patah di sisi satu), pintu, jendela, halaman mini (alas), **tiang kecil**, **pohon mini**, hiasan kecil; dibuat bagian terpisah dengan pivot masing-masing, 3 keadaan M0/M1/M2 (bagian 4) | 4, 6, 17, 19, 24, 27-30, 33-35, 39-44, 53-57 | Tinggi ±0,3-0,5 m di meja. Bagian patah harus bisa dilepas dan dilem balik; bekas lem/tambalan terlihat di M2 |
| Properti kerja | **lem** (botol kecil bertutup), **karton** (lembar + potongan + sisa), **gunting** (dua bilah berengsel agar benar-benar memotong), wadah sampah kecil, kain/tisu untuk mengelap lem | 27-41 | Gunting dan lem dipegang lewat `holdProp` (socket telapak). Tangan donor satu blok kaku, jadi bilah gunting digerakkan prosedural |
| Efek | tetes hujan mengalir di kaca, sinar matahari lembut berbayang jendela (tanpa glow), hujan luar (shot 1) | 1-57 | Murah dan deterministik (fungsi waktu) supaya render paralel aman |
| UI | label nama 3D di badan (keputusan Irav no. 4), caption (narasi putih tanpa label; dialog berwarna per tokoh), kartu teks ekor | 2, 45, 58 | Editor caption; warna per tokoh belum ditetapkan |

## 8. SFX, ambience, musik (detik VO)

Ambience: hujan luar + genangan + angin pohon 0,00-2,95 (jelas); di cut 2,95 hujan jadi teredam di balik kaca (transisi 0,3 s, tanpa woosh); dengung ruang kelas 2,95-132,44. Hujan mereda bertahap: 116,0 -3 dB, 122,2-128,4 turun ke tetes ringan (-12 dB), 128,4-132,4 hanya tetes talang halus; ekor hening hangat. Tanpa gumam saat tokoh bicara (aturan Irav); tanpa SFX simbol religius.

| Detik VO | Shot | SFX |
|---|---|---|
| 4,07 / 4,90 / 5,66 / 6,22 / 6,90 | 2 | gesek kain halus tiap tokoh mengangkat muka (opsional, -30 dB) |
| 7,3-8,9 | 3 | karton/maket disentuh (gesek kertas, ketuk kecil) |
| 14,85 | 6 | potongan karton bergeser dan berhenti (tok kecil) |
| 17,3 | 8 | ujung jari Arip menyentuh meja/atap patah (tap) |
| 19,6 | 9 | gesek kain bahu Erlangga naik |
| 23,3 | 11 | gesek kain tangan Aqifu terangkat |
| 30,2 / 30,8 | 14 | gesek kain tangan Asadun menekan (tanpa benturan) |
| 38,2 | 17 | telunjuk Rafi menyentuh pondasi (ketuk karton) |
| 42,6 | 19 | jari menggoyang pondasi (derak karton kecil) |
| 56,1 | 24 | jari menyentuh tiang (tok) |
| 61,6-62,0 / 62,5-62,9 | 27 | botol lem diangkat (plastik); karton digeser (gesek kertas) |
| 63,5 / 64,3-65,0 / 67-69 | 28-30 | tutup lem dibuka (klik kecil); oles lem (basah lembut) |
| 69,5-70,4 | 31 | langkah rapat ke meja di lantai keramik (3-4 tapak, tidak serempak), gesek kain |
| 71,2 / 71,5 / 71,8 / 72,1 | 32 | gunting memotong karton (4 snip); 72,2 serpih jatuh |
| 72,9 / 73,6 / 73,9 | 33 | lem dioles; dua bagian ditekan menempel |
| 75,1 / 75,6 / 76,0 | 34 | hiasan kecil ditata (tik); pohon mini ditancapkan (tok halus) |
| 77,1 / 77,6 / 78,0 | 35 | bagian rumah dipasang (tok karton); atap ditahan (gesek) |
| 78,8-80,1 | 36-37 | sisa karton dikumpulkan (gemerisik), tangan menyapu meja, sisa masuk wadah 80,2 |
| 81,9 | 38 | alat diletakkan (klik halus), Rafi berhenti |
| 86,5 / 87,9 / 89,2-90,4 | 39-41 | sentuhan jari Asadun di maket (tik); hiasan Aqifu (tik); Erlangga mengusap lem (gesek kain) |
| 98,9-100,2 | 45 | langkah lima siswa mendekat meja guru (lantai keramik, tidak serempak) |
| 100,3 | 46 | maket diletakkan di meja guru (tok halus) |
| 122,2-128,4 | 55-56 | tetes talang pelan, hujan mereda |

Musik (usulan dari catatan storyboard): 0,5 lembut ambient masuk | 15,66-26,5 sedikit tegang | 26,5-59,5 hangat menginspirasi (penjelasan) | 59,5 lebih hangat (penyelesaian) | 69,4-81,75 sedikit lebih aktif (montage kerja) | 81,75-94,6 tenang hangat | 98,75 hangat optimistis | 116 emosional | 128,43 puncak hangat | 132,44 fade out di ekor. VO 18-20 dB di atas bed (K), master -14 LUFS, puncak <= -2 dBTP. Tidak bisa saya dengar: daftar detik di atas perlu dicek headphone.

## 9. Risiko

1. **VO tanpa jeda napas.** Jeda >= 0,5 s hanya 1; penutup tanpa jeda. Aksi dan ekspresi harus dibawa potongan dan gestur, bukan jeda. Pilihan (pertanyaan 2): minta rekam ulang dengan jeda, tapi itu menggeser semua waktu di tabel ini.
2. **Tangan donor kaku tanpa jari** pada 6 model baru. Gunting memotong (shot 32), oles lem (27, 28, 33), menata hiasan (34), hitungan jari Aqifu (23) adalah momen berisiko; solusi: gunting dua bilah prosedural lewat socket telapak, gestur hitung pakai gerak lengan/ketukan telapak, bukan jari. Aturan Irav: "tangan memegang benda benar".
3. **Wajah dan lip-sync enam model baru** belum diukur (`FACES`), padahal 44 % waktu adalah close-up dan Irav minta mulut jelas (no. 9). Ukur dulu di `facegrid.html` sebelum menyusun kamera.
4. **Dialog panjang:** L16 5,7 s, L26 6,3 s, L32 7,1 s. Sudah dipecah (shot 22/23, 38-42, 50-52) dengan gestur dan insert; tanpa itu melewati p90 K 4,5 s.
5. **Jalan S11** (98,84-100,3, ±3 m): kaki meluncur 17-23 cm/s di ep4. Pakai wide jarak pendek, kamera tidak dekat kaki.
6. **Maket tiga keadaan** dengan bagian terlepas dan tertempel: aset paling rumit, tampil di hampir semua shot setelah 2,95 s (kolom Aset); perlu satu rig sederhana (pivot per bagian) dari awal.
7. **Kamera 16:9 belum diuji:** resep kamera diukur dari 9:16. `gjcam.js` dan jarak ECU/CU/medium/wide perlu dicek di 1920x1080 (kepala jadi lebih kecil terhadap lebar).
8. **Shot 55** (kamera di sisi kanan menghadap jendela) dan **shot 1** (dolly ke jendela): jendela dilihat dari kedua sisi, backplate luar/dalam harus konsisten; kamera tidak boleh menembus kaca (shot 1 berhenti di kaca lalu cut).
9. **Timing STT +-0,1 s**; kata ambigu ("Sebentar", nama Arip/Aqifu) perlu telinga manusia. Tidak ada render atau suara yang saya dengar.
10. **Shot sangat pendek** (shot 45 1,14 s, 48 1,15 s, 7 1,23 s) di sekitar p10 K (1,17 s): tidak ada ruang; dilindungi dengan tidak menggerakkan kamera.
11. **Label nama** hingga tiga sekaligus di 5,7-6,9 s: pastikan tidak menutup wajah di shot 2 yang masih wide.

## 10. Pertanyaan untuk Irav (maks 3)

1. Ekor: storyboard S13 minta teks "IMAN • ISLAM • IHSAN" + "Tiga unsur yang membimbing kehidupan seorang Muslim." lalu fade hitam. Setuju tambah ekor 4,5 s setelah VO (132,44-136,9) tanpa menggeser VO, atau potong hitam langsung di 132,44?
2. VO hampir tanpa jeda napas (terpanjang 0,52 s; sebelum "Mereka bertekad..." 0,39 s). Biarkan, atau minta Siti rekam ulang dengan jeda (mis. 0,8 s sebelum "Iman menjadi pondasi" 108,7 dan 1-2 s sebelum kalimat penutup)? Rekaman ulang menggeser semua waktu di dokumen ini.
3. Label nama guru di layar: "BU TUHA" atau "GURU PAI" (naskah hanya menulis "Guru")? Dan para siswa berdiri semua (asumsi saya) atau duduk di meja?


## 11. Jeda VO (animator, 3 Des 2026) dan peta waktu video

Keputusan Irav no. 10: VO tetap utuh (tidak dipotong, tidak dipercepat), jeda hening disisipkan di batas kalimat. Dipakai **5 jeda, total 5,0 s** (batas 3-5 tempat, 0,5-1,5 s; 1,0 + 1,2 + 1,0 + 0,8 + 1,0). Ambience/musik tetap berjalan di jeda (tim suara). Kode: `JEDA` di `web/_iman_b.js`; `window.JEDA`, `window.V(tVO)`, `window.voT(tVideo)` tersedia di halaman.

| No | Pos VO asli (s) | Panjang | Jeda di waktu video (mulai - selesai) | Alasan visual | Shot yang menahan |
|---|---|---|---|---|---|
| J1 | 26,49 (antara L09 dan L10) | 1,0 | 26,49 - 27,49 | senyum Erlangga memudar, ia belum sadar salah (storyboard S04 shot 2) | shot 12 (CU Erlangga) diperpanjang |
| J2 | 59,47 (antara L17 dan L18) | 1,2 | 60,47 - 61,67 | semua hening, Erlangga terdiam lalu memutuskan | shot 26 mulai di awal jeda |
| J3 | 94,62 (antara L27 dan L28) | 1,0 | 96,82 - 97,82 | maket selesai, kamera tahan di hasil, cahaya menghangat | shot 43 mulai di awal jeda |
| J4 | 108,60 (antara L31 dan L32) | 0,8 | 111,80 - 112,60 | Bu Tuha menatap maket sebelum "Iman menjadi pondasi" | shot 50 mulai di awal jeda |
| J5 | 128,43 (antara L34 dan L35) | 1,0 | 132,43 - 133,43 | sinar matahari di maket sebelum kalimat penutup | shot 56 diperpanjang |

Peta: `t_video = t_vo + jumlah panjang jeda dengan pos <= t_vo` (kata yang mulai tepat di pos jeda diputar SETELAH jeda; untuk bagian sebelum jeda berlaku jeda sebelumnya saja). Mulai ulang VO di video: 27,49 / 61,67 / 97,82 / 112,60 / 133,43 (= pos VO + total jeda sampai dan termasuk jeda itu). Kalimat penutup 128,52-132,10 -> video 133,52-137,10; VO berakhir 132,44 -> video 137,44. Ekor teks 4,5 s: 137,44-141,94 ("IMAN . ISLAM . IHSAN" +0,3 s, kalimat +1,5 s, fade hitam 0,8 s terakhir). **Durasi film (tanpa intro 15,5 s) = 141,94 s = 3406 frame @24 fps.** Audio/caption/lip-sync memakai `voT(t)`: selama jeda mulut diam dan caption mati. Berkas data VO tetap `iman/audio/*.json` (waktu VO), salinan untuk halaman: `web/audio_iman/`.
