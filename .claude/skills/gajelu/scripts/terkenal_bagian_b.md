
## 5. Daftar aset yang harus dibuat

Status: **SUDAH** = ada di repo dan dipakai episode lain; **SEBAGIAN** = ada tetapi perlu varian; **BELUM** = tidak ada. Rujukan dicek lewat `grep` di `web/*.js` (6 Des). Isi model Tripo `asset_random_XX`/`umkm_indonesia_XX` tidak bisa saya lihat dari teks, jadi saya tidak mengaku ada ember/kompor di sana: art director perlu mengkatalog dulu.

### 5.1 Karakter dan animasi baru
| No | Aset | Scene | Status | Keterangan |
|---|---|---|---|---|
| C1 | Satria | semua | SUDAH | `web/lo/satria.glb`, 20 ekspresi, pustaka 92 klip (`motions/mawar_motions.glb`) |
| C2 | Ucup | S13,S23,S27,S31,S35-38 | SUDAH | set ekspresi chibi (senang, ketawa, kaget, shock, lelah, ...), tanda efek Zz |
| C3 | Reyhan | S12-14,S21-23 | SUDAH | kepala TV; ekspresi lewat layar TV (bangga, sedih/canggung) |
| C4 | Adit | S15-16,S21,S24,S28-31 | SUDAH | kacamata; `pointAt` untuk presentasi |
| C5 | Budi | S12,S17-18,S21 | SUDAH | wajah plenger, smug/deadpan |
| C6 | Mawar | S19-21 + klip joget | SUDAH (belum dilihat di browser, catatan 2 Des) | `web/lo/mawar.glb` 140k segitiga, 14 ekspresi, `dance_01..06` ada. Klip joget harus terbaca "Mawar" dari BELAKANG: topi kucing, rambut panjang, rok gelap (S20 Satria mengenalinya dari video) |
| C7 | **Ibu Reyhan** | S23 | **BELUM** | tidak ada model. Opsi: pakai model yang ada (mis. `wati.glb`/`butuha.glb`) dengan warna baju lain, atau model baru (Q5). Hanya 1 baris penyebutan, dua penonton harus jelas "Ucup + satu ibu" |
| P1 | Pose rebahan Satria memegang HP (terlentang/miring, jempol scroll), transisi rebahan -> duduk -> berdiri | S01-S09,S32,S39 | **BELUM** | tidak ada klip rebah/bangun di pustaka; buat dengan IK (kasur sebagai tumpuan). Lengan chibi pendek: pakai `reachPalm` (lengan melar) untuk HP ke wajah |
| P2 | Menekan sakelar, duduk dan mengetik di laptop | S09 | SEBAGIAN | `walk`, `sit`, `reachPalm` ada; sakelar dan laptop belum |
| P3 | Ucup tertidur duduk (kepala miring, napas, Zz) | S31 | **BELUM** | ekspresi lelah ada; pose duduk tidur dibuat |
| P4 | Ucup tersangkut kabel, jatuh ke ember, basah/duduk di ember, berusaha bangun | S35-S38 | **BELUM** | klip `fall`/`dive` ada; IK kaki tersangkut + tubuh masuk ember + kolisi air belum |
| P5 | Adit membawa/menulis catatan sambil melirik HP | S15-16 | SEBAGIAN | `reachPalm`; prop catatan belum |
| P6 | Reyhan baca puisi (gestur dramatis), menunjuk wajah TV | S14,S22-23 | SEBAGIAN | `heart_pose`, `sing`, `cheer`, `arm()` ada |

### 5.2 Set dan lokasi
| No | Aset | Scene | Status | Keterangan |
|---|---|---|---|---|
| L1 | **Kamar Satria (banyak isi)** | S01-S10,S32-S34,S39 | **SEBAGIAN** | `buildBedroom()` (`web/gjrooms.js`): kamar 6,4x4,6 m, kasur kayu, lemari, nakas+lampu, jendela+tirai, karpet, jam, rak, lampu gantung hangat; TETAPI berisi akuarium khusus ep2 dan tidak ada meja/laptop/sakelar. Perlu: opsi `aquarium:false`; meja belajar+kursi (dasar `buildStudentDesk`/`buildChair` di `gjschool.js`); baju berserakan, bungkus snack, botol/gelas, charger+kabel, headset, bantal+guling, selimut kusut, sandal, rak komik, poster, kipas (`makeFan`), keranjang cucian, lampu meja. Tiga kondisi cahaya (lihat L8). Dinding keempat dibuang untuk kamera sisi kasur. Versi "makin berantakan" untuk S32 (sampah bertambah, tanpa teks timer) |
| L2 | **Sakelar lampu** (plat + tuas, klik animasi, frame-sinkron dengan lampu) | S09 | **BELUM** | `reachPalm` jari ke tuas; lampu on = fungsi waktu klik, bukan flag, supaya render paralel aman |
| L3 | **Laptop + software animasi** | S09-S11 | **BELUM** | model laptop (badan, layar berengsel, keyboard, bezel; logo kosong), layar = CanvasTexture UI software animasi: viewport grid + karakter voxel T-pose yang gagal (rig berantakan/ikon error), timeline kosong, ikon tanpa kata. Tidak ada teks baru |
| L4 | **Layar laptop = portal ke teras (seamless zoom)** | S10-S12 | **BELUM, paling berisiko** | render-target kedua dari kamera virtual yang POSE-nya = kamera akhir S12 (teras). Layar laptop 16:10 sedangkan frame 9:16: RTT dirender 16:10 dengan FOV vertikal sama dengan kamera S12 sehingga potongan tengah 9:16 identik dengan frame final. Tukar ke dunia nyata saat tinggi layar di frame = tinggi frame (bezel baru keluar), lalu teruskan laju zoom (d ln skala / dt) sebagai dolly kamera nyata. Pose tokoh dan cahaya pagi sama di RTT dan dunia nyata (fungsi t). Uji: selisih piksel frame sebelum/sesudah tukar harus setara selisih antar-frame biasa. Kamar dan teras satu graf adegan, berjauhan (pola ep2) atau dua pass |
| L5 | **HP modern dengan layar video** | S01-S08,S16,S33-S34,S39 | **BELUM** (ada HP ep3: `PHONE` di `_ep3_a.js`, bezel tebal, layar WA) | HP bezel tipis, sudut membulat, layar 9:16 `VideoTexture`/urutan PNG; beranda dengan ikon TakTok FIKTIF (bukan logo TikTok), animasi tekan, UI app minimal tanpa angka/teks; 3 klip (L6); jempol Satria menekan/menggeser (IK telapak ke layar); scroll cepat naik-turun (S06); layar pengaturan akun dengan tombol "Hapus akun" (teks itu disebut di VO); layar getar (<= 5 Hz) + layar menyala abstrak untuk S39 |
| L6a | **Klip 1: kotak-kotak** | S03 | **BELUM** | Irav menetapkan: video Kacaurus, sumber `ref_video/v/Referensi Detektif/*.mp4` (20 video) dan `ref_video/v2` (9). Belum ada yang dipilih. Butuh 7 s video + 3 s audio. Urutan PNG 24 fps -> `web/tv/` (pola `scripts/tv_frames.sh`) |
| L6b | **Klip 2: orang joget (Mawar dari belakang)** | S04 | **BELUM** | `mawar.glb` + `dance_0x` (ada), latar sederhana, kamera dari belakang, 8 s, render 540x960; musik joget (bukan suara bicara) untuk A2 |
| L6c | **Klip 3: kucing naik motor mini** | S05 | **BELUM** | `kucing.glb` (24 tulang) + `gjcat.js` ada, TETAPI tidak ada pose mengendarai; motor mini belum ada (opsi: skala `motor_adit.glb`/`vario.glb` ke ±0,35, atau model Tripo baru); jalan kampung ada; 7,3 s; SFX motor mini + meong untuk A3 |
| L7 | **Teras Satria (pagi)** | S11-S21 | SEBAGIAN | SUDAH: rumah hero `buildHeroHouse` (`gjhouse.js`), `dressTeras` (`gjep4props.js`: tikar, meja lesehan, teh, 3 dingklik, sangkar burung), lantai teras, pagar+gerbang. BELUM: preset cahaya PAGI lembut (repo default golden hour); blocking 6 tokoh; kamera luar di z < -15,2 tertutup pagar (jebakan ep2: kamera harus di teras) |
| L9 | **Lokasi puisi: kebun pisang** | S22-S23 | SEBAGIAN | SUDAH: `pohon_pisang.glb`, kit Blender pohon_pisang, rumput/semak. BELUM: komposisi lahan 3-5 pohon + titik Reyhan berdiri + 2 kursi plastik untuk Ucup/ibu (`plasticStool` ada, tidak diekspor), cahaya siang terarah, latar redup, ruang kosong yang disengaja |
| L10 | **Tempat tutorial mi** (dapur/teras) | S24-S27 | SEBAGIAN | Lokasi TIDAK disebut storyboard. Usulan: meja di teras (aset L7 sudah ada). `buildKitchen()` (`gjrooms.js`) punya kompor+rak tetapi satu set ep2. BELUM: kompor portable 1 tungku + tabung gas (tabung gas hanya prop jalan di `gjtripo.js`), panci (dandang hanya di gerobak `gjbakso.js`), mi mentah/masak/gosong (3 varian), bungkus mi, piring, sendok, asap hitam kecil (sprite uap di gjbakso bisa diadaptasi), api kecil di tepi kompor, HP+tripod perekam |
| L11 | **Tempat teori kerupuk** | S28-S31 | **BELUM** | papan tulis kelas ada di `gjschool.js` (kanvas, dalam ruang kelas). BELUM: papan investigasi berdiri (gambar kerupuk, panah, tanda tanya, benang merah, TANPA tulisan), kerupuk (bulat/udang putih; kerupuk gantung hanya di gerobak), tongkat penunjuk, lampu sorot/senter, dingklik untuk Ucup (ada), latar gelap. Lokasi tidak disebut: usul ruang tamu (`buildLiving`) atau teras malam |
| L12 | **Halaman malam + ember cucian + kabel** | S35-S38 | **BELUM** | rumah Satria+gerbang ada. BELUM: ember cucian BESAR (baskom ø ±0,7 m, air, busa, cucian), tali/tiang jemuran, kabel ekstensi panjang melintang (colokan, tegang saat tersangkut; fungsi t), percikan/cipratan air (spray `gjwaterfall.js` bisa diadaptasi), genangan, tanah/paving halaman, lampu teras, lampu HP biru di jendela kamar (opsional). Ucup basah (material lebih gelap + tetes) |
| L13 | **HP/kamera perekam di tripod + lampu REC** | S37-S38 (+S22,S25 bila dipakai) | SEBAGIAN | tripod+kamera foto ada tetapi inline di `ep4/p3_common.js` (TRIP), belum modul. BELUM: LED merah kedip (fisik, bukan overlay), bingkai POV tanpa teks, posisi (halaman, menghadap ember). Siapa yang menyalakannya tidak ada di naskah (Q4) |
| L14 | Properti kecil | S15-S16 dll | **BELUM** | catatan Adit (garis/simbol saja; `buildNote` ada tetapi bertulis "JL. GAJELU NO. 67", jangan dipakai), pena, HP Adit, kertas puisi Reyhan (`buildClueNote` tanpa teks), kopi/teh opsional |
| L8 | **Preset cahaya** | semua | SEBAGIAN | malam kamar (ambient biru jendela + HP), lampu nyala (hangat/netral, frame-sinkron sakelar), pagi teras lembut, siang lahan pisang, area masak terang, investigasi gelap+spot, malam halaman terbaca, pagi kamar (S39). Grading Kacaurus ada (`_post2.js`, TUNE ep4); JANGAN `look=k2` (butir 26). Kamar "gelap" tetap p1 >= 0,11 (tidak hitam mati) |

### 5.3 Audio dan lain-lain
| No | Aset | Status | Keterangan |
|---|---|---|---|
| M1 | Audio klip A1/A2/A3 (3 s x3) | **BELUM** | A1 dari klip Kacaurus (cek isi: kemungkinan suara narator, Q1); A2 musik joget; A3 motor mini + meong |
| M2 | Musik (minimal deadpan, dorongan, optimis, komedi, puitis, tutorial, investigasi, lesu, emosional, naik, notifikasi) dan ambience (malam, kamar, pagi, siang, dapur) | SEBAGIAN | ada loop ElevenLabs 22 s + pustaka `sfx3/`, `sfx4/`; ElevenLabs kuota habis (401), jadi tidak bisa generate baru |
| M3 | SFX baru: sakelar klik, selimut, kompor gas + desis, kabel tersangkut, cipratan besar, dengkur, getar+notifikasi bertumpuk, pena | SEBAGIAN | beberapa mungkin ada di `sfx4/` (cek `credits.txt`); sisanya earshot/Openverse |
| M4 | Caption | SUDAH (pola) | font Oswald; waktu dari `vo_lines_video.json`; warna per tokoh: Mawar pink `#ff9ccf`, Ucup ungu `#b58cff` (butir 6 ep4), lainnya sesuai pakaian |
| M5 | Remotion 3 judul + BYUR! | BELUM | spek di bagian 4 |

## 6. Konflik dan ketidakjelasan (storyboard vs naskah/VO/aturan)

| No | Temuan | Usul default (bila Irav diam) |
|---|---|---|
| K1 | **Letak jeda audio A.** Naskah menaruh jeda 3 s SEBELUM tiap kalimat video ("Gw rebahan, buka TakTok." lalu jeda audio kotak-kotak lalu "Video pertama..."). Storyboard menaruhnya di scene klip. Akibat: ibu jari menggeser di awal jeda, kata "Gw geser" baru terdengar 3,0 + 0,3 s kemudian. | Klip tampil sejak awal jeda (scene klip dimulai di jeda); swipe di awal jeda; tidak ada gambar tanpa klip |
| K2 | **Mawar di S12 vs S19.** Storyboard S12 minta Mawar ada di wide teras, dan layar laptop menampilkan teman-teman berkumpul; S19 + naskah: "Mawar datang paling akhir". | Mawar TIDAK ada di S12/layar laptop; baru masuk S19; S21 lengkap (Q2) |
| K3 | **Posisi beat.** Storyboard S08: beat "sebelum pertanyaan terakhir"; naskah: beat SESUDAH "kenapa gw nggak?". Storyboard S18: beat sesudah "Belum ada"; naskah: beat SESUDAH "Duitnya kapan cair?" (sebelum "Belum ada"). Storyboard juga minta jeda kecil di S14 (setelah "Aset nasional"), S20 (setelah "konsep"), S29 (sebelum "pesan") yang tidak ada di naskah. | Ikuti NASKAH (J2, J3). Beat kecil S08 sudah ada alami 0,23 s di "bisa..." (25,38-25,61). O1-O3 mati. J0 diusulkan untuk S12 (Q3) |
| K4 | **Cahaya.** Storyboard S22 "cahaya siang", S11 "pagi", repo default golden hour sore (butir 26: jangan k2). | Teras pagi lembut; lahan pisang siang ringan; sisanya default hangat keunguan |
| K5 | **Whoosh dan whip.** S11 minta "whoosh lembut", S35 "whip-pan atau cut cepat". Irav tidak suka whip + woosh; butir 21 melarang whip. | Nada naik lembut/room tone (bukan woosh); potong bersih di S35 |
| K6 | **Beban shot.** 59 shot / 155,94 s = 22,7/menit (52 wajib = 20,0/menit) dibanding butir 21 (<= 14/menit, median >= 4 s) dan Kacaurus 21,9. Penyebab: 39 scene + banyak INS. S25 hanya mendapat 2,2 s VO untuk "panci, mi, kompor, karakter" (dua shot cukup), S30 "montase" hanya 2,1 s, S32 "montase" 5,8 s. | Coret 7 shot opsional; S30/S32 = 2 shot saja; S25 = 2 shot |
| K7 | **"Seminggu berlalu".** Dua hal: (a) kalimat itu berdiri sendiri 1,2 s lalu langsung "Gw makin rebahan"; storyboard S32 minta "variasi waktu" + "montase beberapa shot" tanpa timer/teks; (b) VO "Mereka makin semangat, dan makin capek" vs storyboard "mulai tampak lelah" (ironi: gerak semangat, wajah lelah). Tidak ada jeda antara S31 dan S32 selain J5 (0,71 s) | 2 shot (rebahan, teman lelah); pergeseran cahaya halus di dalam shot; tanpa kalender/teks |
| K8 | **S35 vs S36.** Suara "Waaa—! Byur!" (126,57-128,60) berbunyi sebelum narasi "Ucup kesandung kabel. Jatuh ke ember cucian." (129,38-132,13). S35 minta potong ke sumber suara saat suara itu; S36 minta rangkaian sebab-akibat (kabel, kaki, ember) yang jelas dan "BYUR!" di benturan. Jatuh akan tampil dua kali. | S35: lihat sekilas (wide, Ucup menjerit, cipratan); S36: rincian kaki-kabel-ember dari sudut rendah (Q4) |
| K9 | **Hook 2 s.** Naskah "hook 2 detik" tetapi VO: "Gw pengen terkenal." selesai 1,23 s dan "Gw rebahan" mulai 1,63 s. | S01 = 1,53 s (potong 0,10 s sebelum "Gw rebahan") |
| K10 | **S12 dan S25 tanpa baris VO sendiri.** S12 hanya menumpang akhir "di teras." (0,86 s) dan S25 menumpang "Jadi kami bikin tutorial masak mi." | J0 untuk S12; S25 dimulai di "Jadi" (90,18) |
| K11 | **"Kamera" S37 tidak punya pemilik.** Naskah: "Dan kameranya masih nyala." tanpa menyebut siapa/di mana. Storyboard "kamera yang merekam", POV, indikator rekam. | HP/kamera tripod milik tim di halaman rumah Satria, menghadap ember (Q4) |
| K12 | **Teks.** Naskah "*(Bersambung)*" dan butir 23 (kartu judul awal episode) vs storyboard "tidak ada overlay lain, ending berhenti di 'berhenti.'". VO bilang "gue" untuk "Gw" dan ejaan caption naskah "Gw": hanya ejaan. | Tanpa kartu judul, tanpa "BERSAMBUNG"; caption ejaan naskah |
| K13 | **Dialog Satria.** "Belum ada." dan "Tunggu. Yang joget di video tadi... lu?" ditulis tanpa (N): dialog, mulut bergerak; baris lain Satria = narasi (mulut diam). 21 kalimat dialog total (Ucup 6, Reyhan 2, Adit 3, Budi 3, Satria 4, Mawar 3). | mulut bergerak hanya di 21 kalimat itu |
| K14 | **Overlay BYUR! vs VO.** "Byur!" sudah suara di VO (127,56); overlay opsional storyboard "saat benturan" S36 = 131,45 VO, bukan 127,56. | Jika dipakai, di 131,45 VO |

## 7. Pertanyaan untuk Irav (maks 5)

1. **Klip kotak-kotak (Kacaurus):** video mana di `ref_video` dan detik berapa (7 s)? Audio asli klip hampir pasti berisi suara narator Kacaurus (bukan hanya musik); pakai audio aslinya selama 3 s, atau diganti musik tanpa suara bicara? Dan boleh klip kreator lain tampil di film?
2. **Mawar di S12:** hilangkan dari wide teras dan dari layar laptop (S19 "datang paling akhir"), atau ia sudah ada dan "datang" artinya baru bergabung?
3. **Jeda:** ikuti naskah untuk posisi beat (S08 setelah pertanyaan, S18 sebelum "Belum ada")? Setuju tambah J0 0,625 s supaya wide teras S12 terbaca (dari 0,86 s jadi 1,49 s)? Beat kecil S14/S20/S29 tidak dipakai?
4. **S35-S36 dan "kamera":** setuju jatuhnya Ucup tampil dua kali (sekilas saat "Byur!", rinci saat narasi)? Dan "kamera yang masih nyala" = HP di tripod milik tim di halaman rumah Satria, menghadap ember?
5. **Ibu Reyhan:** tidak ada modelnya. Pakai model yang ada dengan baju lain (Bu Wati atau Bu Tuha) atau dibuat baru?

## 8. Risiko

1. **Audio klip (A1-A3) = 9 s dari 156 s.** Klip 1 dari kreator lain: suara narator, hak pakai, level audio beda (set -23 LUFS lalu leveler); dua klip lain buatan sendiri. Selama VO audio klip diredam, jangan hilang tiba-tiba.
2. **Seamless zoom (L4)** paling mungkin gagal: aspek 16:10 vs 9:16, laju zoom harus sama sebelum/sesudah tukar, dua pass render, tokoh sama di dua tempat. Tanpa fallback (fade/cut dilarang). Perlu uji selisih piksel sebelum scene lain dikerjakan.
3. **Sinkron cue sensitif pada waktu kata.** Waktu kata di dalam kalimat +-0,15-0,2 s (STT dipetakan linear). Yang paling sensitif: klik sakelar (28,15), "kabel" (130,28), cipratan "ember" (131,41), "Byur!" (127,56), tombol hapus. Minta analis video menempelkan cue dari energi audio setelah render, atau jalankan Scribe bila kuota pulih. Waktu batas kalimat (dipakai potongan) +-0,05 s dan sudah diverifikasi di hening: 82/84 akhir, 81/84 awal.
4. **Beban shot** (K6) melanggar butir 21; 24 fps rawan judder pada push-in kecil (<0,5 px/frame): pakai diam atau gerak >= 0,5 px/frame. Potongan harus tepat 0,10 s sebelum kata; scene S03-S07 satu gerak kamera 29 s yang berisi tiga klip: harus mulus.
5. **Adegan malam gelap:** "kamar dominan gelap" tetapi referensi: titik tergelap tidak pernah hitam (p1 0,11-0,25); perlu ukur p1 dan kecerahan (target 130) di S01-S08/S33-S34 setelah render.
6. **Tangan chibi pendek:** jempol Satria ke layar HP rebahan, ke sakelar, ke tombol hapus akun: lengan melar (`reachPalm`) wajib; tangan donor kaku.
7. **Ucup + ember + kabel:** kolisi air/ember, kabel menegang, cipratan: semua harus fungsi t (render paralel). Bahaya "tembus" benda (qaScan).
8. **Layar HP:** tulisan hanya yang disebut ("Hapus akun"); tanpa angka views, notifikasi, timer; ikon TakTok fiktif. REC LED fisik boleh (bukan overlay); bingkai POV bertulis REC/timecode TIDAK boleh tanpa persetujuan.
9. **VO akhir:** kata terakhir selesai 141,48 s, file 141,64 s; potong hitam tepat di 155,94 s (frame 3743); ekor hening <= 0,4 s opsional. Tidak ada dialog tambahan.
10. **Aksen karakter:** Ucup dan Mawar sama-sama ±280 Hz; label caption (pink Mawar, ungu Ucup) harus benar supaya tidak tertukar.

## 9. Cara memakai peta di kode (untuk animator/editor)
`peta_waktu.json` berisi `jeda` (pos, len, tipe), `scenes`, `shots`, `cues`, `overlay`. Fungsi: `V(t) = t + sum(len untuk jeda dengan pos <= t)`; awal scene A = pos jeda (tanpa panjang jeda itu). Kebalikan (video -> VO): kurangi panjang jeda yang sudah lewat; di dalam jeda, mulut diam dan caption mati. `vo_lines_video.json` memuat waktu video + nomor frame setiap kalimat untuk caption dan mulut. Skrip semua deterministik: `python3 -I scripts/terkenal_peta.py` lalu `terkenal_doc.py`.
