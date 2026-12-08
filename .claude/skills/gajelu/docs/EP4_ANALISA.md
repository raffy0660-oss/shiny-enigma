# Ep4 "Berburu Harta Karun": analisa (2 Des 2026)

Tahap ini HANYA analisa (belum ada scene). Sumber: Naskah Final (`ep4_bahan/e294d15e-...docx`), Master Cinematic Storyboard Revisi v2 (`ep4_bahan/fb32c19d-...docx`, dibaca seluruhnya), tiga VO: Part 1 Rizky 186,20 s, Part 2 Den 193,49 s, Part 3 Afri 192,21 s (total **571,9 s = 9 menit 31,9 detik**). Timing kata di `audio4/part{1,2,3}_words.json` (format sama dengan `audio3/ep3_words.json`, plus `part*_lines.json` = per baris naskah dengan pembicara, dan `part*_words_raw.json` = keluaran STT mentah).

## 0. Ringkasan satu layar

- **Format: 9:16, 1080x1920 (keputusan Irav).** Storyboard menulis 16:9; itu diabaikan. Semua shot di bawah sudah diadaptasi ke vertikal (lihat bagian 3).
- Isi VO: 3 part, 150 baris VO (P1 54, P2 48, P3 48), 6 tokoh bicara (Satria, Ucup, Reyhan, Adit, Budi, Mawar) + pemilik rumah (1 baris) + "Semua" (Cheese). Narasi Satria ±25% durasi; sisanya dialog.
- Tempo bicara 2,33-2,39 kata/detik (referensi Kacaurus 2,2, jadi pas). Jeda VO >= 0,5 s hanya 4 / 7 / 8 per part (1,3 / 2,2 / 2,5 per menit; Kacaurus 5,8 per menit): VO padat, tidak ada ruang napas buatan.
- Rencana: **71 shot** (P1 31, P2 20, P3 20 termasuk 3 "ekor" di luar VO), rata-rata 8 s per shot. Itu jauh lebih lambat dari Kacaurus (median 3 s, 17,5 shot/menit; rencana ini 7,4 shot/menit), sesuai permintaan storyboard (wide/medium panjang, sedikit cut). Konsekuensi: gerak kamera, blocking dan akting harus membawa tiap shot panjang (lihat risiko).
- **Belum ada:** model Mawar (blocker; tidak ada di `web/lo`), air terjun + kolam, beringin tua, rumpun bambu, saluran air tua, pipa besi, kotak logam, botol, peta, selang, foto lama, dua kertas petunjuk, jalur hutan/tanjakan, pemilik rumah (model). Detail di bagian 7.
- **Render:** ±24-30 jam (3 worker, 1080x1920) bila secepat ep3, realistis 31-50 jam karena daun/air/kabut. Lihat bagian 9.
- Keputusan Irav yang masih terbuka: bagian 11 (8 pertanyaan).

## 1. Metode timing dan batas kejujuran

- ElevenLabs Scribe dicoba untuk ketiga file: `POST api.elevenlabs.io/v1/speech-to-text` (model scribe_v1, kunci dummy lewat proxy) -> **HTTP 401 `quota_exceeded`: "This request exceeds your quota of 10000. You have 0 credits remaining, while 207 (P1) / 215 (P2) / 214 (P3) credits are required."** Jadi kuota habis (sama dengan catatan ep3: sound designer mendapat 401 yang sama).
- Cara lain yang dipakai: **faster-whisper `small` (CPU, int8, 1 thread, nice 19) bahasa Indonesia, word_timestamps**, lalu hasilnya dicocokkan ke naskah (alignment Needleman-Wunsch per kata, bukan menebak per jam naskah). Ejaan akhir = ejaan naskah; waktu = waktu VO. 426/435 (P1), 454/462 (P2), 435/448 (P3) kata naskah cocok langsung dengan kata hasil STT (98%); sisanya (di `part*_words.json` ditandai `"est": true`) diinterpolasi di antara kata tetangga.
- Pemeriksaan silang dengan energi suara (RMS 10 ms): onset ucapan setelah hening >= 0,3 s dibanding awal kata STT: median selisih 0,045 / 0,045 / 0,075 s (P1/P2/P3), p90 0,09 / 0,14 / 0,22 s. Akhir ucapan: median 0,06-0,12 s, p90 0,15-0,27 s. Jadi **awal kata akurat ±0,1 s; di sambungan antar baris yang tidak ada jedanya (mis. P1 29,70, P3 67,46) boleh meleset 0,3-0,5 s**. Whisper tidak bisa mengenali nama diri ("Rehan", "Ayrter Jun" = Reyhan, Air Terjun): ejaan dipakai dari naskah.
- Pembicara tiap baris diambil dari naskah. Naskah sendiri mengaku atribusi "disusun berdasarkan konteks". Cek silang: nada dasar (F0) per baris konsisten per tokoh di ketiga part: Adit 123-131 Hz, Budi 146-148, narasi Satria 138-143, Satria dialog 154-179, Reyhan 165-212, Ucup 250-264, Mawar 254-271, pemilik rumah 302 (1 baris). Ucup dan Mawar tidak bisa dibedakan lewat nada (sama-sama tinggi), jadi atribusi mereka tetap berdasar naskah. Ketiga part langsung berbicara di detik 0 (cocok dengan referensi: bicara mulai detik pertama).
- **Tidak bisa saya dengar**: semua keputusan telinga (intonasi, "Semua," di 190,0 s, "Cuk" vs "Cup") harus dicek manusia. Kalau kuota Scribe pulih, jalankan ulang Scribe dan bandingkan; format output sama.

## 2. Ringkasan cerita per part

**Part 1 "Penemuan Peta" (186,2 s).** Satria narator menemukan peta harta karun (naskah: di gudang tua Pak Ambah; storyboard: dari botol di dalam rumahnya). Ucup menyergap dengan pertanyaan, minta ikut; Satria mengajak Reyhan, Adit, Budi, Mawar ("tim paling nggak meyakinkan"). Adit memimpin ke timur, mereka nyasar ke depan rumah orang, tapi akhirnya tiba di beringin tua yang sama dengan gambar di peta. Tanda silang di akar, mereka menggali, Budi: "ada besi", Reyhan: "ternyata pipa". Berhenti, BERSAMBUNG.

**Part 2 "Mengikuti Petunjuk" (193,5 s).** Ujung pipa dibuka: kotak logam kecil berisi foto lama dan kertas "ikuti aliran yang tak pernah berhenti". Salah paham aliran musik/dana, disimpulkan aliran air. Menuju rumpun bambu, jalur sempit, Mawar mengeluh lumpur, Ucup teriak "ular" yang ternyata selang air. Mereka menemukan saluran air tua dengan simbol tiga gelombang, tulisan kedua "Saat air berhenti mengalir, carilah tempat asalnya", susur saluran sambil saling sindir dan capek. Berhenti, BERSAMBUNG.

**Part 3 "Harta Karun Sebenarnya" (192,2 s).** Ucup menemukan kertas tua kedua ("air inilah yang membuat kami bisa bertahan hidup..."). Reyhan kecewa, Adit dan Mawar menebak ada yang lebih besar; mereka terus menyusur, suara air makin deras, lalu air terjun tersembunyi dengan batu bersimbol tiga gelombang. "Mana emasnya?" -> harta karun sebenarnya adalah sumber air. Debat nama (Reyhan / Mawar / Gujale), sepakat Air Terjun Gujale, foto bersama, "Cheese!", shutter, freeze, foto grup, berakhir.

## 3. Aturan komposisi 9:16 untuk ep4 (menggantikan istilah 16:9 di storyboard)

Aturan Irav/buku pegangan: jangan terlalu dekat, area aman caption bawah, kamera pelan, tanpa whip/woosh.
1. **Enam karakter di satu frame vertikal**: tidak bisa berjajar menyamping (frame 9:16 hanya muat ±3 karakter berdampingan pada jarak medium). Susun **2 baris kedalaman atau diagonal**, kamera sedikit tinggi (25-35 derajat) untuk wide kelompok; foto akhir P3 = dua baris (depan/belakang) dengan Ucup di sebelah Satria dan Budi di tengah.
2. Frame vertikal cocok untuk: pohon beringin (tilt-up dari akar ke tajuk), rumpun bambu (batang vertikal), air terjun (air jatuh vertikal, kolam di bawah, kabut di tengah): usulkan **tilt-down/crane turun** untuk reveal P3 S4. Kurang cocok untuk "tracking jejer kelompok berjalan": pakai tracking dari belakang/depan (garis jalur ke kedalaman) bukan dari samping lebar.
3. Teks insert (peta, kertas, tulisan batu) = layar 2D vertikal penuh atau kartu melayang, huruf tajam (kanvas), tidak pecah di area aman.
4. Caption narasi putih tanpa label, dialog warna baju + pil nama kecil dengan jarak; semua di area aman bawah; tidak menutup wajah/aksi. Watermark "GajeLu" kiri atas.
5. Storyboard tidak menyebut 9:16; bagian "wide cinematic" air terjun otomatis lebih mudah (tinggi) tapi lebar kolam sempit: framing dipilih saat animatic.

## 4. Part 1: daftar scene dan shot (VO 186,20 s)

Kolom waktu: **t0-t1 = jendela pakai shot** (tanpa celah; potongan jatuh 0,06 s sebelum kata pertama), **Suara** = rentang kata nyata dari VO. Waktu dari Whisper (lihat bagian Metode), akurasi kata cocok ±0,1-0,2 s, di sambungan dua baris tanpa jeda ±0,3-0,5 s.

### P1 S1 THE MYSTERIOUS MAP (0,00-13,84 s)
- Lokasi: Interior rumah Satria (ruang tengah/TV)
- Cahaya/musik (storyboard): Hangat, agak redup, sinar matahari lewat celah jendela. Musik misterius.

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-01 | 0,00-3,36 | NARASI Satria (0,00-3,02) | Medium-wide interior: Satria memegang botol lama di rak/meja, Ucup sudah ada di dalam frame (duduk/bermain di sudut, tidak masuk tiba-tiba). Narasi: mulut Satria diam. | Slow push-in ke Satria (storyboard); 9:16: wide agak tinggi supaya Satria + Ucup + botol satu frame | Penasaran | A02,A03 |
| P1-02 | 3,36-5,98 | NARASI Satria (3,42-5,74) | Detail tangan Satria mengambil botol, memutar, membuka gabus perlahan. | Detail shot tangan (storyboard) | Penasaran, hati-hati | A03 |
| P1-03 | 5,98-14,04 | NARASI Satria (6,04-13,84) | Gulungan kertas keluar dari botol, dibentangkan di meja sampai peta terbuka penuh; TAHAN full-map reveal >= 3 s (kata 'gambar lokasi' 8,1 s, 'simbol aneh' 10,3 s -> kamera menyorot gambar beringin, tiga gelombang, tanda X). Jangan potong ke Ucup sebelum peta utuh. | Ikuti gulungan lalu overhead/top-down (storyboard); tahan; baru kembali ke reaksi Satria + Ucup | Takjub, tertarik | A04,A05 |

### P1 S2 UCUP DISCOVERS THE MAP (14,10-29,70 s)
- Lokasi: Interior rumah Satria
- Cahaya/musik (storyboard): Sama dengan S1

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-04 | 14,04-17,90 | Ucup, Satria (14,10-17,68) | Ucup mendekat dari belakang/samping Satria dan melongok peta (kata 'Ngagetin aja, lu!' = Satria kaget kecil karena Ucup tahu-tahu di belakangnya). | Medium two-shot (storyboard) | Kaget lucu, penasaran | A02,A04 |
| P1-05 | 17,90-23,42 | Ucup, Satria (17,96-23,20) | Ucup menunjuk peta ('gambar'); Satria menjelaskan: peta harta karun. | Two-shot; insert peta hanya saat info visual penting | Semangat | A04 |
| P1-06 | 23,42-29,70 | Ucup, Satria (23,48-29,70) | Ucup 'Harta karun?' makin antusias, Satria menunjuk lokasi 'sekitar Kampung Gajelu'. (Ada 'Aku ikut, aku ikut!' Ucup di 28,3-29,5 s yang tidak di naskah.) | Two-shot, push-in pelan ke Ucup lalu peta | Antusias | A04 |

### P1 S3 UCUP JOINS THE ADVENTURE (29,70-38,66 s)
- Lokasi: Interior rumah Satria
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-07 | 29,70-38,90 | Satria, Ucup (29,70-38,66) | Satria menguji Ucup (kuat jalan jauh?), Ucup membusungkan dada, Satria mengizinkan. Akhiri dengan Satria menatap peta / berpikir siapa yang diajak. JANGAN pindah ke gudang. | Medium two-shot kakak-adik, push-in lambat | Percaya diri, hangat | A02 |

### P1 S4 THE GROUP INVITATION (38,96-74,72 s)
- Lokasi: Lokasi tidak disebut storyboard/naskah (usul: halaman/teras rumah Satria) -> KEPUTUSAN IRAV
- Cahaya/musik (storyboard): Cahaya siang cerah, suasana petualangan. Musik ringan-menyenangkan.

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-08 | 38,90-45,20 | NARASI Satria (38,96-44,90) | Narasi: Satria sadar nyari sendirian ribet; kamera keluar rumah/ke teman-teman berkumpul (transisi tanpa whip: kamera menjelajah lewat pintu/jendela). Mulut Satria diam. | Dolly/tracking keluar rumah | Menimbang, lalu bersemangat | A06 |
| P1-09 | 45,20-54,76 | Satria, Reyhan (45,26-54,66) | Satria mengajak; Reyhan melompat semangat, membayangkan 'penderitaan berakhir'. | Medium group shot, Reyhan ekspresif | Semangat berlebihan | - |
| P1-10 | 54,76-60,70 | Adit (54,82-60,44) | Adit menyilang tangan/dagu terangkat, meragukan keaslian peta, ingin menganalisis. | Reaction shot (medium) | Sok pintar | - |
| P1-11 | 60,70-66,72 | Budi, NARASI Satria (60,76-66,32) | Budi polos langsung mikir pembagian harta (jeda kecil sebelum paham). Narasi 'Belum juga berangkat' 63,5 s: mulut diam, Satria geleng/menghela. | Group shot, reaction selektif | Polos, tulus | - |
| P1-12 | 66,72-75,12 | Satria, Mawar (66,78-74,72) | Satria 'jangan ada yang telat'; Mawar merapikan rambut/pakaian: 'jangan bikin penampilanku berantakan'. | Medium group; Mawar sedikit lebih menonjol di frame | Anggun, narsis | A01 |

### P1 S5 THE TREASURE HUNT TEAM (75,18-84,42 s)
- Lokasi: Lokasi kumpul (lanjutan S4) -> jalan kampung
- Cahaya/musik (storyboard): Siang cerah

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-13 | 75,12-80,34 | NARASI Satria (75,18-80,02) | Narasi: tampilkan 6 karakter dalam satu komposisi hidup, tiap orang aktivitas kecil sesuai watak (bukan berjajar). Mulut Satria diam. | Wide / medium-wide, orbit halus; 9:16 = susun 2 baris kedalaman | Lucu, 'tim nggak meyakinkan' | A01,A06 |
| P1-14 | 80,34-84,42 | Satria (80,40-84,42) | Satria mengecek semua siap, menunjuk peta: mulai dari lokasi pertama. | Medium | Semangat | A04 |

### P1 S6 ADIT'S CONFIDENT DIRECTION (84,42-109,38 s)
- Lokasi: Jalan kampung (Jl. Jagang Raya / gang)
- Cahaya/musik (storyboard): Siang cerah, natural

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-15 | 84,42-91,74 | Adit, Reyhan (84,42-91,46) | Adit di depan membaca peta, menunjuk arah timur (mata angin); Reyhan memuji 'kompas berjalan'. | Tracking samping atau depan-belakang, kelompok terbaca | Yakin, bangga | A04,A06 |
| P1-16 | 91,74-102,32 | Adit, Budi, Satria (91,80-101,96) | Adit makin pede; Budi 'tinggal tanya Adit aja'; Adit 'Betul sekali'; Satria memutuskan ikut Adit. | Tracking berlanjut, blocking bervariasi | Pede vs. polos | A06 |
| P1-17 | 102,32-109,62 | NARASI Satria (102,38-109,38) | Narasi: kelompok berjalan penuh keyakinan mengikuti Adit (komedi: arah makin aneh). Mulut Satria diam. | Tracking panjang / kamera naik sedikit | Percaya diri -> ironi | A06 |

### P1 S7 THE WRONG WAY (109,68-133,86 s)
- Lokasi: Depan rumah warga (tujuan nyasar)
- Cahaya/musik (storyboard): Siang cerah

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-18 | 109,62-115,14 | Reyhan, Adit (109,68-114,88) | Kelompok berhenti canggung di depan rumah orang; Reyhan heran, Adit tetap berusaha terlihat yakin ('jalur alternatif'). | Medium-wide, kelompok + rumah | Bingung, gengsi | A06,A07 |
| P1-19 | 115,14-117,70 | Pemilik Rumah (115,20-117,38) | Pemilik rumah menegur (suara). Tidak jadi karakter berulang, tidak ada dialog tambahan. Usul: sosok di pintu/pagar, sebagian badan. | OTS / medium dari sisi kelompok | Kaget | A27 |
| P1-20 | 117,70-124,52 | Satria, Reyhan (117,76-124,14) | Satria minta maaf; Reyhan keceplosan 'harta karun'; Satria menegur 'Reyhan!'. | Medium group, reaction pada Satria | Panik kecil, malu | - |
| P1-21 | 124,52-134,18 | Budi, Adit, Reyhan (124,58-133,86) | Budi 'emang rahasia?'; Adit membungkus kesalahan ('eksplorasi'); Reyhan 'nyasar'; Adit 'Gue tahu!' (gengsi). | Medium group, tahan reaksi untuk punchline | Komedi, gengsi | - |

### P1 S8 THE OLD BANYAN TREE (134,24-144,86 s)
- Lokasi: Pohon beringin tua (area tepi kampung/lahan kosong)
- Cahaya/musik (storyboard): Cahaya terpecah dedaunan, bayangan kompleks, sedikit misterius.

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-22 | 134,18-142,24 | NARASI Satria (134,24-142,12) | Narasi: setelah beberapa kali salah jalan, kelompok tiba di beringin. Establishing: skala pohon vs karakter, akar gantung, batang besar. Mulut Satria diam. | Wide establishing, tilt-up/dolly-in pelan | Takjub | A08,A15 |
| P1-23 | 142,24-145,04 | Satria (142,30-144,86) | Satria menyadari kecocokan: kamera dari pohon ke peta (insert gambar pertama di peta) lalu kembali ke kelompok. | Cut-in peta lalu kembali ke group | Yakin, senang | A04,A08 |

### P1 S9 THE SEARCH NEAR THE ROOTS (145,10-176,10 s)
- Lokasi: Akar beringin
- Cahaya/musik (storyboard): Sama, bayangan dedaunan

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-24 | 145,04-154,30 | Adit, Reyhan (145,10-151,64) | Adit menunjukkan tanda silang di dekat akar; Reyhan membayangkan emas batangan (+ 'Atau uang. Banyak uang.' 152-154 s, ekstra VO). | Medium group; area tanda silang = pusat aksi | Serakah lucu | A04,A08 |
| P1-25 | 154,30-162,94 | Mawar, Satria (154,36-162,50) | Mawar menjaga jarak dari tanah ('sepatu aku bisa rusak'); Satria: masa tunggu hartanya keluar sendiri. | Medium; Mawar terpisah di tepi frame | Jijik halus, sewot | A01,A09 |
| P1-26 | 162,94-166,30 | Ucup, Satria (163,00-166,30) | Ucup mengangkat sekop 'aku bantu gali'; Satria menyemangati; Satria + Ucup mulai menggali. | Medium, Ucup energik | Semangat | A09,A10 |
| P1-27 | 166,30-176,34 | Reyhan, Adit (166,30-176,10) | Reyhan percaya diri mengambil posisi; Adit bersiap demonstrasi teknik; Reyhan menantang 'Profesor'. | Medium group; Reyhan + Adit saling berhadapan | Pamer, gengsi | A10 |

### P1 S10 THE BURIED PIPE (176,40-185,96 s)
- Lokasi: Lubang galian di akar beringin
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P1-28 | 176,34-181,60 | NARASI Satria (176,40-181,44) | Narasi: menggali beberapa saat; benda terkubur muncul perlahan; kelompok membersihkan tanah. Mulut Satria diam. | Medium group, dolly-in pelan saat benda besi terlihat | Antusias lalu penasaran | A09,A10,A11 |
| P1-29 | 181,60-183,00 | Budi (181,66-182,78) | Budi melihat benda besi: detail permukaan pipa kotor berkarat (satu detail shot). JANGAN buka pipa. | Detail shot | Kaget | A11 |
| P1-30 | 183,00-185,96 | Reyhan (183,06-185,96) | Reyhan 'kirain emas, ternyata pipa' - tahan reaksi kelompok mengelilingi pipa. | Medium/wide, tahan untuk punchline | Kecewa lucu | A11 |
| P1-31 EKOR | 185,96-186,20 (+ekor di luar VO) | tidak ada suara | Setelah kata terakhir (185,96 s): musik menekan singkat, overlay hitam ~50% memudar, teks 'BERSAMBUNG...' fade-in + scale halus, tahan, akhir. VO hanya menyisakan 0,24 s -> ekor ini = durasi tambahan di luar VO (usul 3 s; keputusan Irav). | Komposisi tetap: kelompok mengelilingi pipa | - | A26 |

## 5. Part 2: daftar scene dan shot (VO 193,49 s)

Kolom waktu: **t0-t1 = jendela pakai shot** (tanpa celah; potongan jatuh 0,06 s sebelum kata pertama), **Suara** = rentang kata nyata dari VO. Waktu dari Whisper (lihat bagian Metode), akurasi kata cocok ±0,1-0,2 s, di sambungan dua baris tanpa jeda ±0,3-0,5 s.

### P2 S1 OPENING THE PIPE (0,00-6,96 s)
- Lokasi: Lubang galian beringin (lanjutan P1)
- Cahaya/musik (storyboard): Sama dengan akhir P1 (posisi, alat gali, tanah harus identik)

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-01 | 0,00-7,38 | Satria, Ucup (0,00-6,96) | Satria meminta semua melihat ujung pipa; Ucup 'Buka, Kak!'. Kelompok memeriksa ujung pipa. Jangan lompat lokasi. | Medium group; lanjutan komposisi akhir P1 | Penasaran, tegang | A11,A10 |

### P2 S2 THE METAL BOX, OLD PHOTO AND FIRST NOTE (7,44-20,60 s)
- Lokasi: Lubang galian beringin
- Cahaya/musik (storyboard): Hangat; sedikit menegangkan

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-02 | 7,38-20,82 | NARASI Satria (7,44-20,60) | Narasi: ujung pipa terbuka (usaha masuk akal: memutar/mengungkit, gesekan logam), kotak logam kecil keluar (INSERT), isi kotak: foto lama + secarik kertas (SATU detail shot). Tulisan persis: 'Tempat ini adalah awal dari segalanya. Ikuti aliran yang tak pernah berhenti.' (dibaca narasi 15,6-21,4 s). | Medium -> insert kotak -> detail foto + kertas -> medium two-shot | Antisipasi -> takjub | A11,A12,A13,A14 |

### P2 S3 WHAT DOES 'THE FLOW' MEAN? (20,88-39,06 s)
- Lokasi: Lubang galian beringin
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-03 | 20,82-34,52 | Reyhan, Adit, Budi (20,88-34,36) | Reyhan: aliran musik? aliran dana? Adit: aliran air. Budi: disuruh cari sungai? (Kotak/foto tetap di tangan/di tanah, akan dipakai lagi 39,4 s.) | Medium group, tahan timing komedi | Salah paham lucu | A12,A13,A14 |
| P2-04 | 34,52-39,30 | Adit (34,58-39,06) | Adit menjelaskan logis: hubungan foto dengan petunjuk harus dicari. | Medium Adit, dagu terangkat | Yakin | - |

### P2 S2 (lanjutan) FOTO LAMA (39,36-47,22 s)
- Lokasi: Lubang galian beringin
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-05 | 39,30-47,52 | Ucup, Satria (39,36-47,22) | Ucup bertanya orang-orang di foto siapa; Satria tidak tahu, 'sepertinya diambil di Kampung Gajelu zaman dulu'. TANPA identitas tambahan. | Two-shot lalu insert foto (siluet orang zaman dulu, tanpa wajah kenal) | Penasaran, bingung | A13 |

### P2 S4 THE ROUTE TO THE BAMBOO GROVE (47,58-59,08 s)
- Lokasi: Jalan tepi kampung -> rumpun bambu
- Cahaya/musik (storyboard): Teduh, lembap, cahaya menembus sela bambu

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-06 | 47,52-59,22 | NARASI Satria (47,58-59,08) | Narasi: peta menunjuk jalur ke rumpun bambu di pinggiran kampung; kelompok mulai bergerak (perjalanan menyambung, jangan tunjukkan saluran dulu). Rumpun bambu: batang beragam, daun bergerak, bayangan panjang, daun kering di tanah. | Tracking panjang -> establishing rumpun bambu | Antisipasi | A15,A16,A04 |

### P2 S5 THE 'MAKE OUR OWN RIVER' JOKE (59,28-72,08 s)
- Lokasi: Tepi rumpun bambu
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-07 | 59,22-64,20 | Reyhan, Adit (59,28-63,94) | Reyhan 'bikin sendiri aja'; Adit 'bukan cara kerja pencarian' (hanya gestur/tatapan, tidak benar-benar membangun sungai). | Medium group, berjalan | Santai vs. kesal | A16 |
| P2-08 | 64,20-72,48 | Budi, Reyhan (64,26-72,08) | Budi 'bikin harta karun sendiri juga'; Reyhan memuji 'otak lu menyala'. | Medium, reaction Budi lalu Reyhan | Polos bangga | - |

### P2 S6 THE NARROW PATH AND MAWAR'S COMPLAINT (72,54-81,68 s)
- Lokasi: Jalur sempit di rumpun bambu
- Cahaya/musik (storyboard): Teduh, lembap

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-09 | 72,48-81,76 | Mawar, Satria (72,54-81,68) | Jalur makin sempit, tanaman mendekat, tanah lembap; Mawar mengangkat rok/menjaga sepatu; Satria menenangkan 'kita belum jauh'. | Tracking dari belakang, ruang gerak menyempit | Mengeluh, sabar | A15,A16,A01 |

### P2 S7 THE SNAKE SCARE (81,82-103,26 s)
- Lokasi: Jalur bambu
- Cahaya/musik (storyboard): Teduh; kontras panik

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-10 | 81,76-89,56 | Ucup, Satria (81,82-89,56) | Ucup menunjuk 'ular!'; kelompok menegang, menahan gerak, mencari sumber (ekstra VO 'Hah! Mana! Mana ularnya!' 83-86 s); Satria 'jangan bergerak sembarangan'. | Medium-wide kepanikan serentak -> kamera mengikuti garis pandang ke benda hijau | Panik, tegang | A17,A16 |
| P2-11 | 89,56-103,48 | Reyhan, Ucup, Adit (89,56-103,26) | Reveal: INSERT singkat selang air hijau. Reyhan 'hampir meninggalkan dunia gara-gara selang'; Ucup 'mirip ular'; Adit menjelaskan secara ilmiah; Reyhan menyindir 'ahli selang'. TAHAN reaksi untuk punchline. Tidak boleh ada ular sungguhan. | Insert selang; tahan medium-wide; lalu reaction | Lega, malu, sindiran | A17 |

### P2 S8 THE OLD WATER CHANNEL (103,54-128,94 s)
- Lokasi: Saluran air tua tertutup tanaman
- Cahaya/musik (storyboard): Teduh, lembap; cahaya lembut menembus sela bambu

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-12 | 103,48-114,06 | NARASI Satria, Satria (103,54-113,68) | Narasi: setelah kepanikan, saluran air tua ditemukan (batu tua, lumut, aliran tipis, tanaman liar); Satria: 'ada saluran air di sini'. | Wide reveal saluran, kamera maju pelan | Lega -> tertarik | A18 |
| P2-13 | 114,06-129,26 | Adit, Reyhan, Budi (114,12-128,94) | Adit menemukan simbol di batu: SAMA seperti peta; Reyhan 'tiga garis bergelombang'; Budi 'tanda ombak'; Adit 'simbol aliran air'; Reyhan memuji Adit. SATU detail ukiran tiga gelombang (desain sama dengan peta dan batu air terjun), lalu kembali ke group. | Detail ukiran -> group shot | Antusias, kagum, usil | A18,A19 |

### P2 S9 THE SECOND CLUE (129,32-158,76 s)
- Lokasi: Saluran air tua
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-14 | 129,26-135,92 | Adit (129,32-135,62) | Adit 'bisa diam sebentar, ada tulisan lagi'; tulisan tampil persis: 'Saat air berhenti mengalir, carilah tempat asalnya.' | Insert tulisan di batu lalu medium Adit | Fokus | A20 |
| P2-15 | 135,92-148,26 | Budi, Adit, Satria (135,98-148,08) | Budi bingung; Adit: ikuti saluran sampai sumbernya; Satria menyimpulkan. | Medium group | Berpikir | - |
| P2-16 | 148,26-159,00 | Budi, Satria (148,32-158,76) | Budi takut kehausan; Satria 'minum air'; Budi 'air yang mana?'; Satria 'yang nggak bikin sakit perut' (komedi, ekspresi jelas tapi petunjuk tetap terbaca). | Two-shot Satria-Budi, jeda sebelum punchline (jeda VO 0,58 s di 155,9 s) | Polos, usil | - |

### P2 S10 FOLLOWING THE CHANNEL (159,06-193,26 s)
- Lokasi: Susur saluran: jalur menanjak, vegetasi makin rapat
- Cahaya/musik (storyboard): Lembap, suara air makin terdengar

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P2-17 | 159,00-171,06 | NARASI Satria (159,06-170,86) | Narasi: mengikuti saluran lebih jauh; jalur makin sulit; saluran = leading line ke kedalaman frame; kontur menanjak. Mulut Satria diam. | Tracking panjang dari belakang, saluran di tengah frame | Lelah tapi yakin | A21,A18 |
| P2-18 | 171,06-187,54 | Satria, Reyhan, Adit (171,12-187,30) | Satria 'sedikit lagi'; Reyhan mengeluh kaki pensiun; Adit menyindir; Reyhan balas 'siapa yang bikin nyasar'; Adit 'kesalahan perhitungan' (gengsi). | Tracking dari samping/depan, berjalan | Lelah, saling sindir | A21 |
| P2-19 | 187,54-193,26 | Mawar, Budi (187,60-193,26) | Mawar menyela capek denger debat; Budi 'aku juga capek'. Berhenti di kelompok masih berjalan lelah. | Wide, saluran menuntun mata ke kedalaman | Capek | A21 |
| P2-20 EKOR | 193,26-193,49 (+ekor di luar VO) | tidak ada suara | Setelah kata terakhir (193,26 s): overlay hitam ~50% + 'BERSAMBUNG...' fade-in + scale halus, suara air dan musik membangun ekspektasi; tanpa dialog/adegan baru; air terjun JANGAN diperlihatkan. VO hanya menyisakan 0,23 s -> ekor tambahan di luar VO (usul 3 s; keputusan Irav). | Komposisi perjalanan kuat | - | A26 |

## 6. Part 3: daftar scene dan shot (VO 192,21 s)

Kolom waktu: **t0-t1 = jendela pakai shot** (tanpa celah; potongan jatuh 0,06 s sebelum kata pertama), **Suara** = rentang kata nyata dari VO. Waktu dari Whisper (lihat bagian Metode), akurasi kata cocok ±0,1-0,2 s, di sambungan dua baris tanpa jeda ±0,3-0,5 s.

### P3 S1 THE OLD PAPER BY THE CHANNEL (0,00-19,42 s)
- Lokasi: Tepi saluran dekat batu
- Cahaya/musik (storyboard): Lembap, sejuk; hutan lebih rapat

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-01 | 0,00-5,00 | Ucup, Satria (0,00-4,48) | Ucup memanggil 'Kak, tunggu! Ada kertas lagi!'; Satria 'Hah? Mana?'; Ucup menunjuk dekat batu. | Medium group, Ucup berlari kecil ke batu | Semangat | A21,A22 |
| P3-02 | 5,00-19,82 | NARASI Satria (5,06-19,42) | Narasi: secarik kertas tua hampir tertutup tanah (benda fisik tua, bukan magis). Teks persis: 'Jika suatu hari kalian menemukan tempat ini, ketahuilah bahwa air inilah yang membuat kami bisa bertahan hidup. Jangan biarkan tempat ini dilupakan.' (dibaca narasi 5,06-19,42 s, 14 s: butuh beberapa shot: gali tanah -> insert kertas -> teks -> reaksi). Tanpa penulis/Pak Amba. | Medium -> insert kertas -> detail teks -> reaction (panjang 14 s, atur 3-4 shot pelan) | Hening, khidmat | A22 |

### P3 S2 IS WATER THE TREASURE? (19,88-42,34 s)
- Lokasi: Tepi saluran
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-03 | 19,82-25,30 | Ucup, Reyhan (19,88-24,98) | Ucup 'jadi harta karunnya air?'; Reyhan kecewa 'jauh-jauh cuma buat air'. | Medium, Reyhan menjatuhkan bahu | Kecewa lucu | - |
| P3-04 | 25,30-36,70 | Adit, Mawar (25,36-36,34) | Adit: jangan simpulkan, mungkin ada yang lebih besar; Mawar: taman rahasia. | Medium group | Berpikir, optimis | - |
| P3-05 | 36,70-42,64 | Satria, Ucup (36,76-42,34) | Satria: ikuti aliran; Ucup 'kita pasti bisa'. | Two-shot Satria-Ucup, push-in pelan | Tekad hangat | - |

### P3 S3 THE SOUND OF THE WATERFALL (42,70-54,46 s)
- Lokasi: Susur saluran -> hutan -> mendekati air terjun
- Cahaya/musik (storyboard): Makin lembap, cahaya memantul dari depan, suara air makin kuat

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-06 | 42,64-54,86 | NARASI Satria (42,70-54,46) | Narasi: terus berjalan, suara air kecil lalu makin deras ('Sampai akhirnya...' 53,6 s). Tracking dari belakang kelompok; foreground daun/batang; tanda kelembapan, pantulan cahaya dari depan. JANGAN tampilkan seluruh air terjun sebelum 'Sampai akhirnya...'. Mulut Satria diam. | Tracking dari belakang; foreground daun | Antisipasi meningkat | A21,A23,A28 |

### P3 S4 THE WATERFALL REVEAL (54,92-58,14 s)
- Lokasi: Air terjun tersembunyi + kolam
- Cahaya/musik (storyboard): Cahaya alami, volumetric halus, kabut air, refleksi, warna kaya. Musik megah emosional.

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-07 | 54,86-58,14 | Ucup (54,92-58,14) | Sebagian air terjun terlihat dari balik pepohonan -> kamera melewati foreground -> membuka wide cinematic: air terjun, kolam, batu, vegetasi tropis, kabut, percikan, sinar matahari. Biarkan penonton menikmati; jangan langsung close-up wajah. 'Wow' (54,9 s) di titik reveal. | Dolly pelan melewati foreground -> wide; 9:16 = vertikal tinggi (air jatuh dari atas, kolam di bawah) kelebihan format | Kagum | A23,A28 |

### P3 S5 THE GROUP REACTS (58,14-76,16 s)
- Lokasi: Tepi kolam
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-08 | 58,14-67,46 | Satria, Reyhan, Adit (58,14-67,46) | Ucup kagum; Satria 'Itu air terjun'; Reyhan 'kita nemu air terjun'; Adit mengakui cantik. Reaksi lewat postur dan arah pandang dalam satu frame (bukan close-up satu per satu). | Medium-wide group, orbit halus | Kagum, gembira | A23 |
| P3-09 | 67,46-76,16 | Satria (67,46-76,16) | Satria menyadari saluran memang mengarah ke sini ('pantesan petanya...'). | Medium-wide, push-in pelan | Pencerahan | A23 |

### P3 S6 THE THREE-WAVE SYMBOL RETURNS (76,16-87,16 s)
- Lokasi: Batu bersimbol dekat air terjun
- Cahaya/musik (storyboard): Tanpa efek cahaya magis

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-10 | 76,16-87,26 | Ucup, Adit (76,16-87,16) | Ucup menunjuk batu; Adit membaca simbol tiga gelombang (identik dengan peta dan saluran). | Dari batu bersimbol -> pan ke air terjun (hubungan visual) | Takjub, yakin | A19,A24 |

### P3 S7 THE REAL TREASURE (87,32-111,68 s)
- Lokasi: Tepi kolam
- Cahaya/musik (storyboard): Hangat; musik emosional

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-11 | 87,26-100,60 | Reyhan, NARASI Satria (87,32-100,36) | Reyhan 'mana emasnya?'; Satria narasi 'itu dia pertanyaan yang gue tunggu' (mulut diam) -> harta = sumber air, bukan material. | Medium; push-in pelan pada Satria saat narasi | Penuh makna | A23 |
| P3-12 | 100,60-111,68 | Ucup, Satria (100,66-111,68) | Ucup 'kita berhasil nemuin harta karun?'; Satria benar; 'kalau nggak bisa dibawa pulang, minimal kita foto'. | Two-shot Satria-Ucup, air terjun di belakang | Hangat | A23 |

### P3 S8 NAMING THE WATERFALL (111,68-167,54 s)
- Lokasi: Tepi kolam
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-13 | 111,68-124,34 | NARASI Satria (111,68-124,04) | Narasi: setelah perjalanan panjang & kekacauan, harta karun sebenarnya ditemukan; belum diputuskan: nama air terjun. Kamera menjauh/orbit menikmati air terjun. | Wide + slow orbit | Reflektif, hangat | A23 |
| P3-14 | 124,34-136,58 | Reyhan, Satria (124,40-136,20) | Reyhan mengusulkan 'Air Terjun Reyhan' bangga; Satria mempertanyakan; Reyhan 'paling berjasa'; Satria 'berjasa bikin nyasar'; Reyhan 'bagian dari petualangan'. | Medium group, kamera bergerak kecil; reaction selektif pada punchline | Pamer, komedi | - |
| P3-15 | 136,58-153,46 | Mawar, Adit, Reyhan (136,64-153,46) | Mawar 'Air Terjun Mawar'; Adit 'Air Terjun Gujale'; Reyhan 'keren juga, Dit'. | Medium group | Anggun, bangga, mengalah | A01 |
| P3-16 | 153,46-167,54 | Satria, Budi, Reyhan, Adit (153,46-167,54) | Satria setuju; Budi 'gampang diingat'; Reyhan 'nama gue udah bagus'; Adit 'bagus buat nama orang'; Satria: sepakat 'Air Terjun Gujale'. | Medium group, jangan seperti wawancara | Rukun, komedi | - |

### P3 S9 PREPARING THE GROUP PHOTO (167,54-184,92 s)
- Lokasi: Tepi kolam (pos foto)
- Cahaya/musik (storyboard): Sama

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-17 | 167,54-177,16 | Satria, Reyhan, Mawar, Adit (167,54-177,04) | Satria mengajak foto; Reyhan paling siap; Mawar cari posisi terbaik; Adit 'foto doang ribet'. | Medium-wide group; blocking terencana, semua pindah dengan animasi jalan/berputar | Antusias, ribet | A01 |
| P3-18 | 177,16-184,98 | Budi, Reyhan, Ucup (177,22-184,92) | Budi mau di tengah ('biar kelihatan semua orang'); Reyhan protes; Ucup mau sebelahan Satria; saling memberi ruang, geser, rapikan baju. | Medium-wide, kamera pelan mengikuti tata posisi | Hangat, lucu | - |

### P3 S10 THE FINAL PHOTO (185,04-191,26 s)
- Lokasi: Pos foto: air terjun di latar belakang
- Cahaya/musik (storyboard): Pencahayaan wajah baik; musik hangat

| No | t0-t1 (s) | Suara (siapa, rentang VO) | Isi gambar dan aksi | Kamera (storyboard + adaptasi 9:16) | Emosi | Aset |
|---|---|---|---|---|---|---|
| P3-19 | 184,98-191,26 | Satria, Semua (185,04-191,26) | Kamera diposisikan seperti kamera foto: 6 karakter jelas, seimbang, tidak ada kepala tertutup. Satria hitung 'Tiga, dua, satu' (189,0 s); ('Semua,' 190,0 s + 'Cheese!' 190,8-191,26 s). Tepat sesudahnya: shutter 'CEKRIK!', flash singkat, freeze, transisi ke foto grup (gambar diam), tahan beberapa detik, video berakhir. TANPA teks 'BERSAMBUNG...'. | Statis (posisi kamera foto), sedikit push-in sebelum hitungan; 9:16 = dua baris (depan jongkok/berdiri, belakang) | Bahagia, hangat | A25,A23 |
| P3-20 EKOR | 191,26-192,21 (+ekor di luar VO) | tidak ada suara | VO berakhir 192,21 s (0,95 s setelah 'Cheese!'); foto tahan di luar VO (usul 4 s; keputusan Irav). Tanpa dialog/credit/teks. | Foto diam | - | A25 |
## 7. Tokoh, lokasi, aset

### 7.1 Tokoh dan model (`web/lo/*.glb`)

| Tokoh | Peran di ep4 | Baris (P1/P2/P3) | Model | Status |
|---|---|---|---|---|
| Satria | narator + MC; narasi ±25% durasi (mulut diam saat narasi) | 23 / 14 / 16 (termasuk narasi 9 / 4 / 4) | `satria.glb` (rig Tripo, 6 klip + 92 klip Mawar + 20 ekspresi) | ADA |
| Ucup | adik Satria, polos, energik | 6 / 5 / 9 | `ucup.glb` (donor Satria, set ekspresi chibi) | ADA |
| Reyhan | komedi spontan | 9 / 9 / 10 | `reyhan.glb` (kepala TV; layar berekspresi; tanpa mata) | ADA |
| Adit | sok pintar, kacamata | 9 / 11 / 6 | `adit.glb` | ADA |
| Budi | polos, literal | 4 / 7 / 3 | `budi.glb` (muka plenger; `budi2.glb` T-pose tanpa ikan juga ada) | ADA |
| Mawar | narsis, anggun, jaga penampilan | 2 / 2 / 3 | **TIDAK ADA di `web/lo`**. Hanya `motions/mawar_motions.glb` (92 klip) dan `docs/ref/mawar_referensi.png`. Lima GLB mentah ("MAWAR (GEBETAN SATRIA) 1-5.glb", ±83 MB, ~2 juta segitiga) ada di Drive Irav dan tersisa di scratchpad sesi lama | **BELUM ada model siap pakai** |
| Pemilik rumah | 1 baris di P1 (115,2-117,4 s, suara F0 302 Hz, tinggi) | 1 / 0 / 0 | belum ada karakter | **KEPUTUSAN** (storyboard: dilarang tambah karakter baru dan dilarang jadi karakter berulang) |
| Semua | "Cheese!" P3 190,8 s | 0 / 0 / 1 | 6 tokoh di atas | - |
| Pak Amba/Ambah | hanya disebut (gudang) | - | `amba.glb` ada (dari ep3, tokoh sosok tidak bernyawa) | **JANGAN dimunculkan** (storyboard); sensitif karena ep3 |

Pekerjaan Mawar (bila dikerjakan seperti Budi/Ucup): sederhanakan (`dec.py`/gltfpack, target ±140 ribu segitiga), rig lewat donor Satria (`loadChar('mawar',{donor:'satria',srcRotY:-PI/2})`), ukur wajah dengan `facegrid.html` (mata mengantuk datar + blush + mulut kecil, poni panjang menutup alis), `ARM_FIX` sendi (lengan sweater lebar, mirip Ucup), `fitSkeletonToBody`, skala sekitar Wati/Ucup. Catatan: rambut panjang dan topi kucing menyatu dengan mesh (kaku), jadi "merapikan rambut" hanya bisa lewat IK tangan ke kepala, tidak ada rambut yang bergerak; di jalur sempit rambut bisa menembus bambu/selang (cek `qaScan`). Warna baju Mawar putih-krem dengan rok cokelat tua: caption dialog Mawar (warna baju) hampir sama dengan caption narasi putih -> editor perlu warna lain (usul pink telinga topi) atau Irav memilih.

Klip gerak yang sudah ada dan terpakai: `walk`, `idle`, `standing_relax`, `dig` (menggali), `lift_heavy`, `look_around`, `frightened`/`scared_01-02`/`afraid` (ular), `complain_01-02`, `agree`, `fold_arms`, `scratch`, `cheer`, `laugh_01-02`, `wave_goodbye`, `climb`, `heart_pose`, `defeat_02-03`, `wait`, `sit`; `point` tidak ada (IK `pointAt` di `_main5.js`). Untuk karakter tanpa rig (Budi, Ucup, Wati) tangan kaku: genggam sekop/pegangan harus lewat `placeInPalm`.

### 7.2 Lokasi: yang sudah ada di kampung

Sumber: `web/gajelu.js`, `gjtripo.js`, `gjhouse.js`, `gjrooms.js`, `gjbakso.js`, `tripo_env/*`, skill gajelu, `ANALISA_*`.
- **Jalan kampung** Jl. Jagang Raya + Gang Mawar/Melati, aspal tile 4 m, got, polisi tidur, tiang listrik, kabel, pos ronda: ADA (S6 jalan, S5).
- **Rumah warga**: rumah_kecil/rumah_tingkat_npc/rumah_pak_rt dkk (Tripo) + rumah hero prosedural (Satria dengan pintu/gerbang berengsel, Budi): ADA. Untuk "depan rumah orang" (P1 S7) cukup salah satu rumah umum + pagar; opsional hero rumah baru.
- **Interior rumah Satria**: `buildLiving()` (ruang TV: sofa, TV, kipas, jam, rak, toples, lampu gantung), kamar tidur, dapur: ADA. Kurang: meja kayu/meja lipat untuk membentang peta dan rak tempat botol (kecil).
- **Sungai + jembatan bambu + sawah** (item 20 di `gajelu.js`: sungai 140 x 5,5 m, jembatan bambu, petak sawah) di sisi selatan (z ≈ +36 m): ADA, tapi bukan saluran/air terjun dan tidak ada bambu tegak.
- **Gang Nyasar** (lorong spiral bertembok + papan "GANG NYASAR / masuk = keluar") dan **gudang tabung gas Pak Wowo**: ADA (nyasar cocok tema "salah jalan"; gudang Pak Wowo BUKAN gudang Pak Ambah, dan gudang tidak dibutuhkan bila Irav setuju P1 S1 di rumah).
- **Vegetasi**: pohon_gede, mangga 1-3, kelapa, pisang, semak (6 varian), rumput (11): ADA, bisa jadi hutan latar dan dressing. Bukan beringin.
- **Material tanah**: `M.dirt` (tekstur tanah), lawn: ADA.
- Efek: grading Kacaurus, GTAO, bokeh/DOF, bloom, cull.js, qaScan: ADA. Air: hanya plane statis (`rv`) tanpa gerak aliran; tidak ada kabut air/godray; partikel debu hanya sprite asap motor (ep1).
- Props ep3 reusable: kertas alamat + kartu insert 2D (`gjbakso.js`), UI teks canvas, `gjinteract.js` (bawa barang, `placeInPalm`, `reachPalm`), `gjfish.js` pola prop kecil.

### 7.3 Aset yang kurang (urut prioritas)

Kesulitan: 1 mudah, 2 sedang, 3 berat, 4 sangat berat. Sumber: **P** = prosedural three.js (kanvas/geometri), **T** = Tripo (Irav generate, lalu disederhanakan), **X** = tekstur.

| ID | Aset | Dipakai | Kesulitan | Usul sumber dan catatan |
|---|---|---|---|---|
| A01 | **Model Mawar** (sederhanakan, rig donor, wajah, sendi) | P1 S4-S5-S9, P2 S6 dst, P3 semua | 3 | Mentah sudah ada (Drive). Kerja art director + animator (wajah). **Blocker**: Mawar ada di hampir semua scene kelompok (P1 S4-S10, P2 S4-S10, P3 S2-S10) |
| A23 | **Air terjun + kolam + kabut air + percikan + batu + vegetasi tropis + sinar** ("environment terindah") | P3 S3-S10 (±130 s) | 4 | P: tebing batu (geometri displacement + tekstur lumut), air = bidang vertikal bersegmen dengan tekstur streak bergulir + normal map animasi, kolam = shader refleksi murah (cubemap, bukan SSR), kabut/percikan = sprite partikel, god-ray = kerucut aditif (bukan volumetric sungguhan). T: bila Irav bisa membuatkan tebing/batu air terjun dari Tripo, itu menghemat modeling. Paling berisiko di render llvmpipe |
| A08 | **Pohon beringin tua**: batang raksasa, akar gantung, tajuk lebat, akar menonjol di tanah (tempat tanda silang) | P1 S8-S10, P2 S1-S3 | 3 | T (paling cepat bagus) atau P (batang silinder bercabang + akar gantung tube + tajuk kartu daun). Skala harus jauh lebih besar dari `pohon_gede` |
| A16 | **Rumpun bambu** (batang beragam + ruas + daun bergerak + sinar tembus + daun kering) | P2 S4-S7 | 3 | P: InstancedMesh batang berruas + kartu daun beranimasi angin (vertex shader). Perlu cull untuk hemat render |
| A18 | **Saluran air tua**: batu tua, lumut, air tipis mengalir, tanaman liar menutupi, ±30 m memanjang jadi leading line | P2 S8-S10, P3 S1-S3 | 3 | P: balok batu bersegmen + lumut via tekstur kanvas + air tipis (bidang dengan tekstur bergulir) + semak (asset_semak ada) |
| A19 | **Simbol tiga garis bergelombang** satu desain identik di: peta, ukiran saluran, batu air terjun | P1 S1, P2 S8, P3 S6 | 1 | P: satu fungsi kanvas yang dipakai di tiga tempat (tajam). Wajib identik (storyboard) |
| A21 | **Jalur setapak/hutan/tanjakan**: tanah, akar, vegetasi makin rapat, kontur naik, saluran sebagai garis pemandu | P2 S10, P3 S1-S3 | 3 | P + X: terrain bergelombang, `M.dirt`, semak/rumput/pohon yang ada. Perlu area di luar denah kampung |
| A04+A05 | **Peta harta karun** (kertas tua dengan gambar lokasi: beringin, tiga gelombang, tanda X, rute) + animasi gulungan keluar botol lalu terbentang (overhead) | P1 S1-S9 (insert berulang) | 2 | P: kanvas tekstur peta 1 desain + mesh kertas melengkung yang dibuka lewat parameter (morph lilitan -> datar). Animasi membentang adalah bagian tersulit |
| A03 | **Botol kaca + gabus** (tembus pandang berisi gulungan) | P1 S1 | 2 | P: LatheGeometry + material transmisi sederhana (hindari transmission mahal; pakai opacity + env map) |
| A11 | **Pipa besi berkarat** (ujung bisa dibuka), tutup ujung | P1 S10, P2 S1-S3 | 2 | P: silinder + tekstur karat kanvas, tutup berengsel/dilepas |
| A12 | **Kotak logam kecil** (tua, kusam, berdebu), bisa dibuka | P2 S2-S3 | 2 | P |
| A09 | **Lubang galian + gundukan tanah** (bertambah dalam seiring menggali) + tanda silang | P1 S9-S10, P2 S1 | 2 | P: lubang dari cekungan + tumpukan tanah beranimasi skala per waktu. Harus konsisten antar P1-P2 |
| A10 | **Sekop/cangkul** (2-3 buah) | P1 S9-S10, P2 S1 | 1 | P: pegangan ke `R_Palm`/`L_Palm`; tangan Ucup/Budi/Wati kaku |
| A13 | **Foto lama** (sepia, orang-orang zaman dulu tanpa identitas, siluet) | P2 S2, S3 | 1 | P/X: kanvas; insert 2D + prop 3D kecil |
| A14, A22 | **Dua kertas petunjuk**: kertas 1 (di kotak logam), kertas 2 (setengah terkubur tanah, tulisan persis dari storyboard) | P2 S2, P3 S1 | 1 | P: kanvas tulisan tangan tajam (Irav: semua tulisan harus tajam dan benar). Teks persis dipakai dari storyboard |
| A20 | **Tulisan di saluran**: "Saat air berhenti mengalir, carilah tempat asalnya." | P2 S9 | 1 | P: ukiran kanvas di batu |
| A17 | **Selang air hijau** (mirip ular dari jauh) | P2 S7 | 2 | P: TubeGeometry meliuk + material hijau; reveal tanpa ular sungguhan |
| A24 | **Batu bersimbol dekat air terjun** | P3 S6 | 1 | P: batu + ukiran A19 |
| A27 | **Pemilik rumah** (model atau tanpa tampil) | P1 S7 | 1 bila pakai model lama | Reuse `wati.glb`/`wowo.glb`/`pakrt.glb` (bertentangan dengan "jangan tambah karakter baru"?) atau hanya suara + siluet di pintu: KEPUTUSAN Irav |
| A25 | **Foto grup akhir**: pose 6 orang, flash, bingkai/polaroid, UI shutter, freeze | P3 S10 | 2 | P: render frame terakhir ke kanvas (`ctx.drawImage` dari renderer) + bingkai + flash putih lembut + shutter SFX |
| A26 | **Overlay hitam 50% + "BERSAMBUNG..."** fade-in + scale | P1, P2 akhir | 1 | P: lapisan caption (`capover`) |
| A28 | **Efek dedaunan bergerak, debu di sinar, kabut tipis, burung/serangga (suara)** | P1 S8, P2 S4, P3 S3-S4 | 2 | P: sprite partikel + vertex wind |
| A02 | **Meja/rak di ruang tengah rumah Satria** untuk peta dan botol | P1 S1-S3 | 1 | P: box + tekstur kayu (ada `M.wood`) |
| - | **Gudang tua Pak Ambah** (disebut narasi, bukan lokasi di storyboard) | tidak dipakai bila Irav setuju | 2 | Tidak dibuat sampai Irav menjawab pertanyaan 1 |

Aset sudah ada (tidak perlu dibuat ulang): 5 dari 6 tokoh utama, jalan dan rumah warga, rumah Satria beserta interior, material tanah, vegetasi dasar, sungai dan jembatan bambu, pipeline render, caption/watermark, `gjinteract.js`.

## 8. Perbedaan VO vs naskah, dan hal janggal

### 8.1 VO berbeda dari naskah (VO jadi patokan)

| Part | Detik VO | VO (terdengar menurut STT) | Naskah | Tindakan |
|---|---|---|---|---|
| 1 | 28,28-29,54 | Ucup "Aku ikut, aku ikut!" (di tengah kalimat Satria "...Kampung Gajelu, loh") | tidak ada (storyboard S3 hanya bilang Ucup minta ikut) | Caption ikut VO; visual Ucup melompat-lompat minta ikut |
| 1 | 151,96-154,06 | Reyhan "Atau uang. Banyak uang." | tidak ada | Caption ikut VO |
| 1 | 112,00-112,64 | kata "Reyhan," sebelum "Ini mungkin jalur alternatif" (diduga Adit memanggil Reyhan; tidak pasti, bisa salah dengar STT) | tidak ada | Perlu telinga manusia |
| 1 | 0,00 | VO langsung bicara di 0,00 s, ucapan pembuka bersambung tanpa jeda (jeda 3,02-3,42 s antar kalimat) | naskah [00:00] | sesuai |
| 2 | 83,02-86,40 | "Hah? Mana! Mana ularnya! Mana!" berulang (teriakan panik beberapa suara, sebelum "Tenang, jangan bergerak sembarangan!") | naskah hanya Satria "Mana ularnya? Tenang, jangan bergerak sembarangan!" lalu Ucup "Itu, yang hijau itu!" lalu Satria "Hah? Mana? Mana ularnya?" | Caption ikut VO; siapa yang panik perlu dicek telinga |
| 3 | 190,02-190,44 | "Semua," tepat sebelum "Cheese!" (190,82-191,26) | naskah hanya "[AKHIR] SEMUA: Cheese!" | Mungkin aba-aba; cek telinga |
| 3 | 105 | "Iya, Cuk." (Satria) | "Iya, Cup." | caption ikut VO ("Cuk" juga dipakai naskah di P2 42,18 s) |
| 3 | 190,82 | Terdengar "Cheese!" (storyboard ragu antara "cheers") | "Cheese!" | Caption "CHEESE!" ikut naskah+VO |
| 1,2,3 | berbagai | Beda kecil ("gue nunggu sesuatu" vs "gue punya sesuatu" = kemungkinan salah dengar STT; "nggak/gak", "lu/lo") | - | Tidak dianggap beda; ejaan naskah dipakai |
| 2,3 | - | Naskah Part 2 dan Part 3 memakai stempel waktu yang tidak berurutan (banyak baris berstempel sama mis. [00:20], [02:41] di P2, [00:00] di P3): stempel naskah TIDAK dipakai, semua waktu dari VO | - | - |

Jumlah VO tidak ada bagian naskah yang hilang: semua 150 baris naskah ditemukan di VO (alignment mencakup 98% kata). Tempo 2,34 / 2,39 / 2,33 kata/detik.

### 8.2 Janggal, bertabrakan, atau perlu keputusan

1. **Lokasi P1 S1: storyboard vs naskah/VO.** Storyboard: adegan di dalam rumah Satria dengan botol, "bukan gudang Pak Amba". VO narasi (0-3 s): "Gue nemu peta harta karun di gudang tua punya Pak Ambah." Aturan Irav: gambar mengikuti narasi kata per kata. Gambar rumah + botol saat narasi bilang "gudang" itu bertentangan secara literal. Aku ikuti storyboard (eksplisit melarang gudang), tanpa gudang, tapi mohon konfirmasi (pertanyaan 1). Ejaan: naskah/VO "Ambah", storyboard "Amba".
2. **"Ngagetin aja, lu!" (15,9 s) vs "Ucup sudah di rumah sejak awal, tidak muncul tiba-tiba"** (storyboard). Keduanya bisa dipenuhi bila Ucup sudah ada di frame sejak 0 s, tapi tidak diperhatikan Satria, lalu mendekat dari belakang saat Satria asyik dengan peta dan Satria kaget. Juga Ucup bilang "Kakak lagi gambar harta karun?" padahal Satria membuka peta dari botol: dipahami sebagai Ucup salah mengira peta itu gambar Satria.
3. **P1 S4 tanpa lokasi.** Naskah dan storyboard tidak menyebut di mana Reyhan, Adit, Budi, Mawar berada ketika Satria berkata "Oi, temen-temen!"; storyboard melarang layar ponsel/pesan tambahan. Usul: halaman/jalan depan rumah Satria (kamera keluar lewat pintu dari S3).
3b. **P2 S2 terputus oleh S3.** Urutan VO: kotak/foto/kertas (7,4-20,6) -> diskusi aliran (20,9-39,1, storyboard S3) -> Ucup bertanya foto (39,4-47,2, kembali ke S2). Foto dan kotak harus tetap terlihat di tangan/tanah sepanjang S3.
4. **Cahaya.** Storyboard: "cahaya siang cerah, warna natural" (awal perjalanan), air terjun "cahaya alami". Aturan Irav: golden hour sore hangat ala Kacaurus (dan matahari oranye lembut, bukan silau), kecuali Irav minta lain. Usul: matahari tinggi lembut hangat + grading Kacaurus, interior hangat redup, hutan teduh ungu-hijau (rim lavender), air terjun paling berwarna (bukan neon). Butuh konfirmasi (pertanyaan 3).
5. **Close-up dan cut.** Storyboard: sedikit close-up, wide/medium sebagai fondasi, sedikit cut. Referensi (Kacaurus) median shot 3 s, potongan mengikuti dialog bergantian. Rencana ini ±8 s per shot (7,4 shot/menit): lebih panjang dari referensi, tapi sesuai storyboard dan aturan Irav "kamera pelan, utamakan gerak kamera". Di dalam tiap shot panjang animator harus memberi pergantian pusat perhatian (kamera gerak, blocking, insert) supaya tidak terasa slideshow (storyboard sendiri melarang itu).
6. **Ending: storyboard memerintah** overlay hitam 50% + teks "BERSAMBUNG..." di P1 dan P2, dan foto grup tertahan di P3. Aturan lama Irav: "ending berhenti di kalimat terakhir lalu potong hitam", tapi storyboard eksplisit, jadi ikut storyboard. VO P1 selesai hanya 0,24 s setelah kata terakhir, P2 0,23 s, P3 0,95 s setelah "Cheese!": hold di layar adalah **durasi tambahan di luar VO**; durasi tidak disebut (pertanyaan 4). Jeda sebelum kalimat penutup juga hanya 0,54 s di P3 (189,5-190,0 s) dibanding 1-3 s di Kacaurus (jeda VO milik Irav; tidak digeser).
7. **Pemilik rumah** (P1 S7): storyboard melarang karakter baru dan pemilik rumah yang berulang; naskah punya satu baris tegur. Butuh kebijakan: pakai model lama atau hanya suara + sosok di balik pagar (pertanyaan 2).
8. **Mawar belum punya model** (lihat 7.1); aksi storyboard "merapikan rambut/pakaian" terbatas karena rambut dan topi satu mesh kaku.
9. **Warna caption Mawar ≈ putih** (baju putih-krem) bentrok dengan aturan "narasi putih": warna dialog Mawar perlu dipilih (pink topi) atau Irav memutuskan. Warna baju Ucup belum diukur (editor caption ukur dari tekstur). Tabel `COL` ep3 belum memuat UCUP, MAWAR, PEMILIK RUMAH.
10. **"Semua mengucapkan kata terakhir" dan "cheers":** storyboard minta memastikan pelafalan dari audio; STT mendengar "Cheese!" (190,82-191,26) setelah "Semua," (190,02-190,44) dan hitungan "Tiga, dua, satu" yang selesai 189,48 s. Shutter diletakkan setelah 191,26 s; butuh dicek manusia.
11. **Shot sulit atau hampir mustahil dengan pipeline sekarang:** (a) "air dengan simulasi, volumetric rays, kabut air, refleksi" (P3) = hanya bisa tiruan shader/sprite, bukan simulasi; (b) kertas keluar dari botol dan membentang (cloth/curl) = morph khusus; (c) tangan menggenggam sekop pada karakter tanpa rig (Ucup, Budi) = tangan satu blok kaku; (d) rambut/topi Mawar bergerak; (e) "daun bergerak, rumput bervariasi, debu partikel" di banyak shot = beban render; (f) "kamera mengikuti beberapa aksi dalam satu shot tracking" (jalan, berhenti, mengambil, bicara) = butuh pose + kamera terjadwal rapi (pola `poseAt` ep1).
12. **Aturan Irav vs storyboard lain:** "Tanpa gumam saat bicara" dan "mulut diam saat narasi" tidak bertabrakan; storyboard minta "suara langkah, kain, tanah" = SFX tanpa gumam, OK. Storyboard "musik dinamis" vs aturan sound (bed tipis -14 LUFS): ikuti brief sound designer. "Tidak sadis": tidak ada adegan sadis; ular tidak ditampilkan; Pak Amba tidak muncul (ep3 adalah tokoh sosok tidak bernyawa, jadi jangan menyentuhnya).
13. **Ejaan "Gujale"**: air terjun dinamai "Air Terjun Gujale" (naskah dan VO), kampungnya "Gajelu" (watermark GajeLu). Caption ikut VO ("GUJALE"); kemungkinan sengaja (plesetan), jangan dikoreksi.
14. **Naskah hanya memberi tahu gudang Pak Ambah; storyboard checklist "Periksa gudang Pak Amba"** (Phase 2) padahal Phase tidak memakainya: tidak dibuat (lihat 7.3).
15. Teks persis yang harus tampil (dari storyboard): petunjuk 1 "Tempat ini adalah awal dari segalanya. Ikuti aliran yang tak pernah berhenti."; petunjuk 2 "Saat air berhenti mengalir, carilah tempat asalnya."; kertas 2 "Jika suatu hari kalian menemukan tempat ini, ketahuilah bahwa air inilah yang membuat kami bisa bertahan hidup. Jangan biarkan tempat ini dilupakan."

## 9. Perkiraan beban kerja dan render

### 9.1 Render

Dasar: ep3 = 96,6 s x 24 fps = 2.316 frame, ±4-5 jam, 3 worker, 1080x1920 -> ±21 detik per frame per worker (4,5 jam x 3 x 3600 / 2316; angka ini sudah termasuk GTAO, bokeh, bayangan dan load mesin ±8-10).
Ep4: 571,9 s + ekor (≈3 + 3 + 4 s) ≈ **582 s = ±13.970 frame** (6,03x ep3). Frame ekor (BERSAMBUNG, foto akhir) bisa memakai ulang satu frame (nol biaya render), jadi ±13.730 frame dirender.

| Skenario | Per frame per worker | Total (3 worker) | Per part (3 worker) |
|---|---|---|---|
| Sama dengan ep3 (rendah) | 21 s | **±24 jam** (4 jam x 6,03) | 7,7 / 8,0 / 8,0 jam |
| Sama dengan ep3 (tinggi) | 21 s | **±30 jam** (5 jam x 6,03) | 9,6 / 10,0 / 10,0 jam |
| Realistis (daun, air, kabut, DOF lebih berat, +30% sampai +60%) | 27-34 s | **±31-50 jam** | P1 ±10-15, P2 ±10-16, P3 ±12-20 jam (air terjun terberat) |
| 720x1280 (piksel 0,44x; biaya per frame ±0,5-0,6x) untuk draf/animatic | 10-13 s | ±12-18 jam (angka dasar ep3) | ±4-6 jam per part |

Catatan: batas 3 worker (RAM 16 GB, 4 core); render resume ada (`render_ep2_final.sh` style) dan `cull.js` bantu 5-13%. Selama render, tidak ada browser lain (aturan kantor), jadi QA frame per scene harus dilakukan sebelum render atau antar-batch. Tidak bisa dipercepat dengan menambah worker.
Saran penghematan: (1) animatic 720x1280 dulu untuk cek timing; (2) shot yang kamera dan karakter statis lama (hold) = render 1 frame lalu duplikasi hanya jika benar-benar statis (jarang, karena mikro-gerak kepala wajib); (3) matikan GTAO di shot hutan lebat; (4) render per part dan per scene (storyboard Phase 5 juga minta per scene).

### 9.2 Beban kerja (relatif, bukan jam; belum ada data kecepatan staf)

Ukuran poin: 1 = hal kecil, 2 = sedang, 3 = berat, 4 = sangat berat.

| Paket | Isi | Poin | Pemilik | Bisa paralel? |
|---|---|---|---|---|
| Model Mawar | A01 | 3 | art director | ya (mulai segera) |
| Air terjun | A23 + A24 + A28 | 4 + 1 + 2 | art director (+sinematografer untuk cahaya) | ya, tapi perlu iterasi terbanyak: mulai sedini mungkin |
| Beringin + galian | A08, A09, A10, A11 | 3 + 2 + 1 + 2 | art director | ya |
| Bambu + saluran | A16, A18, A17, A19-A21 | 3 + 3 + 2 + 1 + 3 | art director | ya |
| Props kecil + 2D | A03-A05, A12-A14, A20, A22, A25, A26, A02 | ±14 | art director/editor caption | ya |
| Scene Part 1 (10 scene, 31 shot) | `web/ep4/p1s01..p1s10.js` | 2 x 10 = 20 | animator | setelah A01-A11 |
| Scene Part 2 (10 scene, 20 shot) | `p2s01..p2s10.js` | 2 x 10 = 20 (ular, jalur sempit lebih berat) | animator | setelah A16-A21 |
| Scene Part 3 (10 scene, 20 shot) | `p3s01..p3s10.js` | 2 x 10 = 20 (foto akhir 3) | animator | paling akhir |
| Kerangka ep4 | `_ep4_a/b/z.js`, caption dari `part*_lines.json`, `build_ep4.sh` per part | 3 | animator + editor caption | pertama |
| Cahaya per lokasi (5 preset) | interior, siang kampung, beringin, bambu/saluran, air terjun | 5 | sinematografer | paralel dengan scene |
| Suara | ambience 5 lokasi, SFX: botol, kertas, pipa, kotak logam, tanah, langkah, air makin kuat, burung/serangga, shutter; musik 6 busur | 6 | sound designer | setelah timeline tetap |
| Caption | tabel `SPK/COL/NOCAP` 3 part, "BERSAMBUNG...", insert teks | 2 | editor caption | paralel |
| QA + render + mux | 3 part | 4 + render 31-50 jam | QA, operator render | berurutan |

Usul pembagian: **Part 1 dulu** (asetnya paling dekat: rumah Satria, jalan, props kecil; butuh Mawar, beringin, pipa), lalu **Part 2** (bambu, saluran), lalu **Part 3** (air terjun). Air terjun dikerjakan paralel sejak awal karena risiko tertinggi. Render dimulai per part begitu scene part itu lolos QA (jangan menunggu ketiganya), karena render ep3 masih berjalan dan total render panjang.

## 10. Risiko

1. Air terjun tidak mencapai "visual terbaik film" dengan shader/sprite di llvmpipe; waktu render P3 bisa 12-20 jam.
2. Total render 31-50 jam, berbagi mesin dengan pekerjaan lain; satu crash tanpa resume bisa mahal.
3. Mawar belum ada; bila terlambat, P1 dari ±45 s (S4) dan hampir seluruh P2/P3 tertahan.
4. Enam karakter + hutan/bambu/rumput padat: beban GPU/CPU render dan potensi karakter menembus bambu/selang/satu sama lain (`qaScan` wajib per scene).
5. Timing dari Whisper, bukan Scribe: ±0,3-0,5 s di sambungan tanpa jeda dan pembicara dari naskah; mulut harus diam saat narasi sehingga kesalahan penanda narasi/dialog langsung terlihat. Mitigasi: jalankan ulang Scribe bila kuota pulih; cek ±0,5 s di titik pergantian narasi/dialog.
5b. 71 shot rata-rata 8 s: bila animator memotong lebih sering karena merasa monoton, akan melanggar storyboard; bila tidak, bisa terasa lambat dibanding referensi.
6. Peta/simbol/teks harus identik di banyak tempat (continuity): satu sumber kanvas/konstanta.
7. Ekor di luar VO (BERSAMBUNG, foto) membuat total durasi video melebihi VO; butuh keputusan durasi.
8. P3 reaksi "tidak seperti wawancara" untuk 6 karakter dalam 9:16 sulit; blocking diagonal dan kamera tinggi perlu uji di animatic.

## 11. Pertanyaan untuk Irav (satu daftar pendek)

1. **Gudang vs rumah (P1 S1)**: narasi 0-3 s bilang peta ditemukan "di gudang tua Pak Ambah", storyboard menyuruh adegan di rumah Satria dengan botol. Setuju tampil di rumah dengan botol, tanpa gambar gudang? (Dan ejaan: "Ambah" VO atau "Amba"?)
2. **Pemilik rumah (P1 S7, 1 baris)**: pakai model yang sudah ada (mis. Bu Wati / Pak Wowo / Pak RT), atau hanya suara dengan siluet di pintu/pagar?
3. **Cahaya**: storyboard minta siang natural; aturan kita sore hangat ala Kacaurus. Pakai matahari tinggi lembut hangat + grading Kacaurus (usul), atau siang netral?
4. **Berapa detik** layar "BERSAMBUNG..." di akhir P1 dan P2, dan foto grup di akhir P3 ditahan setelah VO selesai (usul 3 s, 3 s, 4 s)?
5. **Telinga manusia, 3 titik**: P3 190,0 s ada kata "Semua," sebelum "Cheese!" (aba-aba?), P3 105 s "Iya, Cuk" vs naskah "Iya, Cup", dan P1 112 s apakah ada "Reyhan," sebelum "Ini mungkin jalur alternatif".
6. **Lokasi ajakan teman (P1 S4)**: setuju di halaman/jalan depan rumah Satria?
7. **Model Mawar**: pakai file mentah di Drive (sederhanakan lalu rig) dan warna caption Mawar (baju putih-krem; usul pink topi)?
8. **Air terjun/beringin**: Irav bisa buat model Tripo (tebing+air terjun+kolam; pohon beringin dengan akar gantung)? Kalau tidak, kami buat prosedural (hasil lebih sederhana).

(Format 9:16 sudah diputuskan Irav; tidak lagi menjadi pertanyaan.)

## 12. Ukuran yang dipakai dan perbandingan dengan referensi (bukan perasaan)

| Ukuran | Referensi Kacaurus | Ep3 | Ep4 (VO, rencana) |
|---|---|---|---|
| Tempo bicara (kata/detik) | 2,2 | 2,4 | 2,34 / 2,39 / 2,33 (P1/P2/P3) |
| Jeda VO >= 0,5 s per menit | 5,8 | 0 | 1,3 / 2,2 / 2,5 |
| Jeda terpanjang | median 1,5 s | 0,34 s | 0,76 s (P3 55,3 s) |
| Bicara mulai detik 0 | 32/33 video | ya | ya (3/3 part) |
| Jeda >= 0,8 s sebelum kalimat penutup | 14/19 | tidak | tidak (0,54 s di P3) |
| Shot per menit (rencana) | 17,5 | - | 10,0 / 6,2 / 6,2 (rata-rata 7,4) |
| Durasi video | median 150 s (76-538) | 96,6 s | 186 / 193 / 192 s per part, total 572 s |

Kesimpulan: tempo cocok dengan Kacaurus; yang menyimpang adalah jeda napas (VO sangat rapat) dan ritme shot (rencana storyboard jauh lebih lambat dari referensi). Dua-duanya milik Irav (VO dan storyboard), jadi hanya dilaporkan.
