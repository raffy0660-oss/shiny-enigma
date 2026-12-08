# Analisa Storyboard "Misi Jadi Terkenal" Ep1 "Dua Penonton"

Penulis-storyboard (analis), 6 Des 2026. 9:16 1080x1920, 24 fps. Bahan: `terkenal/bahan/storyboard.txt` (39 scene, bagian A-E, hasil docx Irav), `docs/NASKAH_FINAL_v2_DIALOG.md` (EP 1), VO `3be2a9ac-*.mp3` (suara Rehan). Narasi, VO, dan storyboard milik Irav: dokumen ini hanya menerjemahkan. Tidak ada dialog baru, tidak ada kode scene.

Berkas data: `terkenal/audio/vo_words.json` (315 kata), `vo_lines.json` (85 kalimat + pembicara), `vo_spk.json`, `vo_gaps.json`, `vo_lines_video.json` (waktu video tiap kalimat untuk caption), `peta_waktu.json` (jeda, scene, shot, cue, overlay), `stt_raw.json`. Skrip: `scripts/terkenal_stt.py`, `terkenal_align.py`, `terkenal_refine.py`, `terkenal_peta.py`, `terkenal_doc.py`.

## 1. Ringkasan

**Isi VO (diperiksa, bukan ditebak):** satu file mono 44,1 kHz, 141,64 s, SATU model suara ("Rehan"). VO memuat SEMUA 47 baris EP1 (narasi Satria + dialog Ucup, Reyhan, Adit, Budi, Satria, Mawar), bukan hanya narator: 315 kata naskah, 313 cocok langsung dengan STT (99,4 %), dua sisanya diinterpolasi ("nggak?" di "kenapa gw nggak?", STT menulis "engga"; "Ya" di "Ya udah.", STT satu kata "Yaudah"), tidak ada kata tambahan atau hilang. Dialog dibawakan suara yang sama dengan nada berbeda: F0 median narasi 138 Hz (64 kalimat), Ucup 284 Hz (6), Mawar 276 Hz (3), Reyhan 160 Hz (2), Adit 145 Hz (3), Budi 164 Hz (3), Satria-dialog 181 Hz (4). Jadi karakter terdengar berbeda tetapi bukan enam aktor; Ucup dan Mawar nyaris satu oktaf di atas narator, jangan sampai tertukar di caption.

**Jeda di VO: tidak ada jeda 3 s dan tidak ada jeda beat.** Celah antar-kalimat median 0,23 s; hanya dua yang >= 0,5 s: 7,22-7,89 s (0,67 s, setelah "Sejuta penonton.") dan 137,39-138,83 s (1,44 s, sebelum "Paginya,"; tidak ada tanda di naskah). Hening digital VO = -85 dB, jadi batas kalimat dapat diukur dari energi. Ada derau non-ucapan 0,73 s di 128,65-129,38 s (cipratan/napas, flatness 0,77, tanpa F0) di antara "Byur!" dan "Ucup kesandung kabel": kata "Ucup" baru mulai 129,38 s, bukan 129,04 s seperti kata STT. Tempo 2,22 kata/s (Kacaurus 2,2). Ekor VO setelah kata terakhir hanya 0,16 s.

**Akurasi waktu:** STT faster-whisper small CPU (Scribe kuota habis, tidak dicoba), kata diselaraskan ke naskah (Needleman-Wunsch). Batas kalimat ditempelkan ke celah hening energi 10 ms (selisih terhadap STT: awal kalimat median 0,05 s, p90 0,34 s, maks 0,81 s; akhir median 0,11 s, maks 0,62 s, jadi STT saja tidak cukup; 2 dari 84 batas tetap memakai STT karena tidak ada celah). Cek: akhir kalimat jatuh di hening pada 82/84, awal kalimat pada 81/84. Waktu kata di dalam kalimat dipetakan linear: akurat +-0,15-0,2 s; yang perlu telinga: "Aku jadi penonton pertama"/"Aset nasional" (46-50 s) dan 126,5-129,4 s.

**Peta waktu:** VO 141,48 s (kata terakhir selesai) + 10 jeda sisipan = **14,46 s** (3 jeda audio A x 3,0 s = 9,0 s; 7 jeda beat J = 5,46 s) -> **durasi video 155,94 s = 3743 frame** (+ ekor hitam hening <= 0,4 s opsional). Tempo jeda beat: 7 jeda / 2,6 menit = 2,7 per menit (aturan Irav 24: 2-3/menit), 0,63-0,79 s (J6 1,17 s di 94 % durasi, beat terpanjang). Tanpa J0 usulan: 6 jeda.

**Struktur 39 scene -> 59 shot** (52 wajib + 7 reaksi opsional). Dua penggabungan penting: S03-S07 satu gerak kamera menerus (layar HP lalu menjauh ke medium) dan S11-S12 satu gerak seamless. Tidak ada "Shot 1" penjelasan di storyboard ini; nomor shot mulai 1 = detik 0.

**Yang perlu keputusan:** 5 pertanyaan di bagian 7. Aset kurang paling berat: laptop + layar portal ke teras, HP dengan 3 klip video (satu dari video Kacaurus), kamar Satria penuh isi, ibu Reyhan, halaman malam + ember + kabel, HP/kamera REC.

## 2. Peta waktu VO -> timeline

Rumus: `t_video = t_vo + jumlah panjang jeda dengan pos <= t_vo`. Jeda A milik scene SESUDAH-nya (klip HP sudah main saat jeda mulai). Jeda J milik scene SEBELUM-nya (gambar ditahan, lalu potong ke scene berikut tepat setelah jeda). Posisi jeda = titik tengah celah hening VO. VO tidak dipercepat/dipotong; ambience/musik tetap jalan di jeda. Semua panjang jeda kelipatan 1/24 s.

| ID | Tipe | Pos VO asli (s) | Panjang (s) | Celah alami VO | Hening total | Video mulai-selesai | VO lanjut di video | Naskah/alasan |
|---|---|---|---|---|---|---|---|---|
| A1 | A | 3,600 | 3,000 (72 f) | 0,28 | - | 3,60 - 6,60 | 6,60 | (jeda 3 detik: audio video kotak-kotak terdengar): audio video kotak-kotak (klip Kacaurus) terdengar penuh; layar HP menampilkan klip sejak awal jeda |
| A2 | A | 7,555 | 3,000 (72 f) | 0,67 | - | 10,55 - 13,55 | 13,55 | (jeda 3 detik: audio video joget): ibu jari menggeser, klip joget (Mawar dari belakang) mulai dan terdengar penuh |
| A3 | A | 12,515 | 3,000 (72 f) | 0,39 | - | 18,52 - 21,52 | 21,52 | (jeda 3 detik: audio video kucing): geser lagi, klip kucing naik motor mini mulai dan terdengar penuh |
| J1 | J | 19,750 | 0,708 (17 f) | 0,30 | 1,01 | 28,75 - 29,46 | 29,46 | (jeda beat) setelah "bisa viral?": "Gw heran. Kenapa video kayak gini bisa viral?" lalu scroll berhenti, Satria menatap layar; musik menipis (storyboard S06) |
| J2 | J | 26,590 | 0,792 (19 f) | 0,30 | 1,09 | 36,30 - 37,09 | 37,09 | (jeda beat) setelah "kenapa gw nggak?": setelah "kenapa gw nggak?": push sangat pelan ditahan (storyboard S08 minta beat; lihat konflik K3) |
| J0 | J | 39,420 | 0,625 (15 f) | 0,26 | 0,89 | 49,92 - 50,55 | 50,55 | (tidak ada di naskah): USULAN storyboard S12: wide shot teras harus menetap (tanpa ini cuma 0,8 s). Tidak ada di naskah; boleh dicoret (lihat Q3) |
| J3 | J | 62,305 | 0,708 (17 f) | 0,21 | 0,92 | 73,43 - 74,14 | 74,14 | (jeda beat) setelah "Duitnya kapan cair?": setelah "Duitnya kapan cair?": framing Budi ditahan, deadpan (storyboard S17 "tahan cukup lama") |
| J4 | J | 87,030 | 0,750 (18 f) | 0,24 | 0,99 | 98,86 - 99,61 | 99,61 | (jeda beat) setelah "Ucup sama ibunya Reyhan.": setelah "Ucup sama ibunya Reyhan.": hening canggung, musik puitis berhenti (storyboard S23) |
| J5 | J | 111,490 | 0,708 (17 f) | 0,48 | 1,19 | 124,07 - 124,78 | 124,78 | (jeda beat) setelah "Bahkan Ucup ketiduran.": setelah "Bahkan Ucup ketiduran.": Ucup tidur, presentasi Adit memudar, lalu pindah ke "Seminggu berlalu" |
| J6 | J | 134,110 | 1,167 (28 f) | 0,34 | 1,51 | 147,40 - 148,57 | 148,57 | (jeda beat) setelah "Dan kameranya masih nyala.": setelah "Dan kameranya masih nyala.": lampu REC ditahan; beat terpanjang (1,17 s, di 94 % durasi VO) |

Total 14,458 s (347 frame). Durasi video 155,938 s. Jeda opsional (TIDAK dihitung; hanya bila Irav setuju): O1 pos 49,94 +0,5 s setelah pengulangan "Aset nasional." (storyboard S14); O2 pos 76,03 +0,6 s setelah "Itu konsep." (storyboard S20); O3 pos 102,77 +0,4 s sebelum "Itu pesan." (storyboard S29, "jeda kecil sebelum pesan"). Bila ketiganya dipakai: 9 jeda beat = 3,5/menit, di atas aturan 2-3/menit, jadi default MATI.

Klip HP (kebutuhan durasi): kotak-kotak 6,96 s (jeda 3,0 + narasi 3,96), joget 7,96 s, kucing 7,27 s (dihitung dari awal jeda sampai gambar pindah). Audio klip hanya penuh selama jeda; selama VO diredam.

### 2a. Tabel scene (39)

Pembicara: N = narasi Satria (mulut diam, caption putih tanpa label); nama = dialog (mulut bergerak, caption berwarna). Waktu VO = detik di file mp3; waktu video = timeline 24 fps dengan jeda. Potongan jatuh 0,10 s sebelum kata pertama kalimat (median Kacaurus 0,094 s); S03-S05 dan S11/S12 tanpa potong.

| No | VO mulai-selesai | Video mulai-selesai (durasi) | Pembicara | Teks VO | Aksi | Kamera | Pencahayaan | Properti |
|---|---|---|---|---|---|---|---|---|
| S01 Satria rebahan | 0,00-1,53 | 0,00-1,53 (1,53) | N (mulut diam) | Gw pengen terkenal. | Rebahan malam, menatap HP; tubuh santai hampir tidak bergerak; datar, sedikit bosan. Mulut diam (narasi). | MCU dari sisi kasur, push pelan 4-5 %/s ke wajah mulai frame 0 (hook, 1,5 s). | Kamar gelap; ambient biru dingin dari jendela; key = cahaya HP terarah di wajah; rim biru-lavender. | Kamar Satria, kasur+bantal+selimut, HP (layar menyala), jendela malam |
| S02 Membuka TakTok | 1,53-3,60 | 1,53-3,60 (2,07) | N | Gw rebahan, buka TakTok. | Mengangkat HP sedikit, ibu jari jelas menekan ikon TakTok. | OTS (bahu blur) atau CU layar, push 3 %/s; tidak kembali ke wajah. | Cahaya layar memantul di jari+wajah; biru jendela tetap ambient. | HP dengan layar beranda + ikon TakTok (fiktif) + animasi buka app |
| S03 Video kotak-kotak | 3,60-7,55 | 3,60-10,55 (6,96) | N | Video pertama: animasi kotak-kotak. Sejuta penonton. | Layar HP memutar klip kotak-kotak; Satria memperhatikan (mulut diam). Klip sudah jalan sejak awal jeda A1. | CU layar HP, TAHAN, drift <= 2 %/s; tanpa rack focus/potong ke wajah. (S03-S07 satu gerak kamera menerus). | Layar jadi titik terang; pantulan di mata Satria di tepi frame. | HP + klip 1 (video Kacaurus kotak-kotak, 7 s, dengan audio untuk A1) |
| S04 Video joget | 7,55-12,52 | 10,55-18,52 (7,96) | N | Gw geser. Orang joget. Masuk FYP. Dua juta penonton. | Ibu jari menggeser (terlihat di bingkai yang sama); klip joget (Mawar dari belakang) utuh lewat layar. Tanpa angka view. | Sama: CU layar HP, tanpa potong ke wajah; swipe di dalam komposisi. | Cahaya HP dominan di foreground. | HP + klip 2 (Mawar joget dari belakang, 8 s) |
| S05 Kucing naik motor mini | 12,52-16,79 | 18,52-25,79 (7,27) | N | Gw geser lagi. Kucing naik motor mini. Tiga juta. | Geser lagi; kucing naik motor mini; beri waktu agar absurd terbaca. | CU layar HP, push-in sedikit (<= 3 %/s) pada klip kucing; belum ke wajah. | Layar titik terang; wajah dapat pantulan. | HP + klip 3 (kucing + motor mini, 7,3 s) |
| S06 Satria heran | 16,79-19,80 | 25,79-29,51 (3,72) | N | Gw heran. Kenapa video kayak gini bisa viral? | Pada "Gw heran" scroll naik-turun cepat, berhenti, scroll lagi; bingung+frustrasi (bukan marah). Beat J1: scroll berhenti, menatap layar. | Dari CU layar menjauh PELAN ke M rebahan (mulai 16,89 VO, ±2,7 s); ini kemunculan wajah pertama; jangan bolak-balik layar/wajah. | Cahaya HP terarah ke wajah; biru ambient lembut. | Kasur, HP, Satria rebahan, jendela |
| S07 Menonton sampai habis | 19,80-22,98 | 29,51-32,69 (3,18) | N (bisik) | Gw nonton semuanya sampai habis. Tetep nggak ngerti. | Tetap rebahan, terus menonton sampai habis, sesekali scroll; ekspresi tetap bingung. | M atau OTS stabil, drift <= 1 %/s; tanpa montase layar-wajah. | Konsisten: HP + biru malam. | sama |
| S08 Muncul pertanyaan | 22,98-26,64 | 32,69-37,14 (4,45) | N | Terus gw mikir. Kalau mereka bisa... kenapa gw nggak? | Menurunkan HP, menatap kosong ke atas, lalu melihat layar lagi; beat kecil sebelum "kenapa gw nggak?". | MCU; push sangat pelan di "kenapa gw nggak?" (25,61 VO). J2 ditahan di akhir. | Sorotan HP ada; wajah sedikit lebih terbaca lewat biru ambient. | sama |
| S09 Menyadari keterbatasan | 26,64-32,58 | 37,14-43,08 (5,94) | N (hela napas) | Jawabannya ada di kamar gw. Gw nggak bisa animasi. Nggak punya kucing. Bisanya cuma rebahan. | Hela napas, bangun, menyalakan lampu (sakelar), duduk di laptop, memperlihatkan layar laptop berisi proyek karakter 3D yang belum berhasil dianimasikan; reaksi Satria. "Gw nggak bisa animasi" terjadi SETELAH lampu menyala dan ia di laptop (jangan rebahan). | M ikut bangun -> sakelar -> laptop; INS CU layar laptop di "animasi."; MCU reaksi di "Bisanya cuma rebahan". | Lampu kamar menyala, hangat/netral menggantikan HP; layar laptop memberi pantulan di wajah. | Sakelar+lampu, meja+kursi, laptop+software animasi, kasur |
| S10 Ide: punya teman | 32,58-36,46 | 43,08-46,96 (3,88) | N | Tapi gw punya satu hal yang orang-orang itu nggak punya. Temen. | Menatap laptop, ekspresi berubah, menegakkan badan, senyum tipis (ingat punya teman). | MCU Satria+laptop, kembali ke wajah saat ekspresi berubah; tahan senyum di "Temen." (36,03 VO). | Lampu kamar tetap utama; sorotan lembut di wajah saat ide muncul. | laptop, kamar |
| S11 Seamless zoom laptop -> teras | 36,46-38,59 | 46,96-49,09 (2,13) | N | Makanya besoknya, gw kumpulin mereka di teras. | Layar laptop mulai menampilkan teman-teman sudah berkumpul di teras (adegan SAMA dengan S12); kamera zoom masuk menembus layar sampai menjadi dunia 3D teras. | WAJIB seamless zoom: push terus tanpa berhenti sampai bezel keluar frame, menyatu ke teras; selesai saat "di" (38,59 VO); arah+kecepatan gerak sama setelah masuk. Bukan fade/dissolve/cut. | Kamar terang (lampu); gambar di layar = cahaya pagi teras; setelah menyatu pagi jadi cahaya utama. | Laptop + layar portal (render ulang teras), teras Satria, tokoh di pose S12 |
| S12 Wide tim di teras | 38,59-39,45 | 49,09-50,58 (1,49) | (tanpa baris; jeda J0) | (menumpang "di teras." + J0) | Semua teman sudah di teras; Satria pusat komposisi; posisi tiap tokoh mudah dikenali. Tanpa baris VO sendiri (menumpang akhir "di teras" + beat J0). | W vertikal; gerak melambat lalu menetap (settle) setelah zoom. | Cahaya pagi lembut, arah jelas; Satria sedikit lebih terang, semua wajah terbaca. | Teras Satria (dressTeras), Satria, Ucup, Reyhan, Adit, Budi (Mawar: lihat K2) |
| S13 Ucup paling semangat | 39,45-44,11 | 50,58-55,23 (4,66) | N + UCUP (mulut Ucup saat dialog) | Ucup langsung semangat. Aku jadi penonton pertama, Kak! Aku udah siap! | Ucup mengangkat tangan/maju, wajah antusias; "Aku udah siap!" dengan Satria menatap datar. | M Ucup (push pelan), lalu CU Satria datar (opsional, bisa digabung). | Ucup disorot lembut; latar teras sedikit redup. | Ucup (ekspresi senang/ketawa chibi), teras |
| S14 Reyhan pemeran utama | 44,11-49,92 | 55,23-61,05 (5,81) | N + REYHAN | Reyhan minta jadi pemeran utama. Wajah gue ini aset nasional, Sat. Aset nasional. | Reyhan maju/dagu naik; menunjuk wajahnya (TV) di "aset nasional"; komedi, bukan pahlawan. | M low angle ringan; cut ke CU Satria datar saat "Aset nasional." diulang. | Key lembut di wajah Reyhan (layar TV). | Reyhan (layar TV ekspresi bangga), teras |
| S15 Adit bawa strategi | 49,92-55,49 | 61,05-66,62 (5,57) | N + ADIT | Adit udah nyiapin strategi. Menurut catatan gue, video viral itu wajib ada kucing. | Adit memegang catatan kecil, bicara serius seperti memaparkan riset. | M Adit, INS catatan (garis/simbol tanpa tulisan baru) di "catatan", kembali M. | Cahaya lembut terarah ke Adit + catatan. | Adit (kacamata), catatan kecil (BELUM), HP Adit |
| S16 Adit melirik HP | 55,49-59,32 | 66,62-70,44 (3,83) | N | Dia nyatet sambil ngelirik HP. Kayak lagi nyembunyiin sesuatu. | Mencatat sambil beberapa kali melirik HP; menutupi/menggeser HP dengan tangan. Isi HP tidak ditampilkan jelas. | OTS Adit, lalu ECU mata -> HP. | Sorotan kecil di wajah, catatan, HP; latar lembut. | Adit, HP, catatan, pena (BELUM) |
| S17 Budi tanya uang | 59,32-62,31 | 70,44-74,14 (3,70) | N + BUDI | Budi cuma nanya satu hal. Duitnya kapan cair? | Budi berdiri santai, bertanya tanpa ekspresi; yang lain di latar. | MCU Budi, STATIS (drift <= 1 %/s), tahan lama; J3 ditahan. | Budi fokus, cahaya lembut dari depan. | Budi (plenger), latar teman blur |
| S18 Budi penasihat gratis | 62,31-66,53 | 74,14-78,36 (4,22) | SATRIA (dialog) + BUDI | Belum ada. Kalau gitu gue jadi penasihat aja. Gratis. | Satria menjawab singkat "Belum ada." (dialog, mulut bergerak); Budi berubah santai & puas. | Shot-reverse-shot singkat; CU Budi di "Gratis." | Konsisten teras pagi. | Satria, Budi, teras |
| S19 Mawar datang terakhir | 66,53-70,78 | 78,36-82,61 (4,25) | N + MAWAR | Mawar datang paling akhir. Maaf telat, ya. Dandan dulu. | Mawar masuk dari tepi frame, rapi, tersenyum manis, menyapa kelompok. | W singkat masuk, lalu M saat bicara. | Cahaya pagi lembut menonjolkan Mawar, tidak glamor. | Mawar (topi kucing), teras, langkah |
| S20 Satria mengenali joget | 70,78-76,01 | 82,61-87,84 (5,23) | N + SATRIA (dialog) + MAWAR | Dan gw baru sadar. Tunggu. Yang joget di video tadi... lu? Itu konsep. | Satria menatap Mawar, gestur kecil seolah sadar; Mawar menjawab bangga & santai. | CU reaksi Satria; cut ke Mawar di "Itu konsep."; tahan 1 beat. | Fokus bergantian wajah Satria dan Mawar. | Satria, Mawar |
| S21 Tim paling tidak meyakinkan | 76,01-79,83 | 87,84-91,66 (3,82) | N | Ya udah. Tim lengkap. Tim paling nggak meyakinkan se-kampung. | Seluruh tim: Ucup antusias, Reyhan percaya diri, Adit serius dgn catatan, Budi santai, Mawar bangga, Satria setengah pasrah. | W grup, pull-back pelan menampilkan semua. | Pagi rata namun sinematik; kelompok pusat perhatian. | Teras, 6 tokoh, catatan Adit |
| S22 Video 1: puisi | 79,83-83,37 | 91,66-95,20 (3,54) | N | Video pertama: Reyhan baca puisi di depan pohon pisang. | Reyhan berdiri di depan pohon pisang, pose dramatis seperti membuat konten serius. | W establishing pohon pisang+Reyhan, lalu M Reyhan menghadap kamera. Overlay judul 1. | Cahaya siang terarah di Reyhan+pohon; latar sedikit redup (lihat K4). | pohon_pisang.glb, lahan, Reyhan, HP+tripod (BELUM rapi) |
| S23 Hasil puisi sepi | 83,37-87,05 | 95,20-99,63 (4,43) | N | Tiga menit. Penontonnya dua. Ucup sama ibunya Reyhan. | Reyhan selesai baca & menunggu reaksi; hanya Ucup + ibu Reyhan penonton; tanpa kerumunan; komposisi sengaja kosong. | W (jumlah penonton jelas), cut ke CU Reyhan/Satria; J4 hening. | Reyhan + dua penonton terbaca jelas. | Reyhan, Ucup, ibu Reyhan (BELUM), kursi kosong |
| S24 Adit sarankan tutorial | 87,05-90,18 | 99,63-102,76 (3,13) | N | Kata Adit, puisi nggak cocok. Orang butuh tutorial. | Adit memberi saran yakin; kelompok mulai menyiapkan alat masak mi. | M Adit, lalu gerak sederhana yang menyambung ke setup memasak. | Area memasak jelas dan terang; kompor+alat terbaca. | Adit, kompor+panci+mi |
| S25 Video 2: tutorial mi | 90,18-92,36 | 102,76-104,94 (2,18) | N (VO "Jadi kami bikin tutorial masak mi") | Jadi kami bikin tutorial masak mi. | Rekam tutorial: panci, mi, kompor, karakter mengatur proses; jangan terlalu panjang (hanya 2,2 s). | M karakter, INS panci/mi/kompor. Overlay judul 2. | Area kompor jadi fokus, detail mi+panci terlihat. | Kompor, panci, mi, air, HP+tripod |
| S26 Mi gosong | 92,36-94,99 | 104,94-107,57 (2,63) | N | Mi-nya gosong. Kompornya hampir ikut. | Mi gosong, asap mengepul; reaksi panik secukupnya; kompor hampir kena (tanpa bahaya ekstrem). | CU mi gosong, cut cepat ke reaksi+kompor. | Fokus panci+asap; asap tidak menutupi seluruh frame. | panci, mi gosong, asap kecil, api kecil |
| S27 Ucup satu-satunya penonton | 94,99-98,96 | 107,57-111,54 (3,97) | N + UCUP | Penontonnya cuma Ucup. Keren, Kak! Itu efek spesial, kan? | Ucup satu-satunya penonton, tulus kagum, menunjuk asap/mi gosong sebagai "efek". | M Ucup, lalu reaksi Satria/kelompok. | Ucup disorot lembut. | Ucup, asap |
| S28 Video 3: teori kerupuk | 98,96-102,75 | 111,54-115,33 (3,79) | N | Terakhir, Adit nyoba cara ilmiah. Teori konspirasi kerupuk. | Adit pose pembicara dokumenter; kerupuk jadi objek utama. | M Adit, INS kerupuk; sedikit terlalu serius. Overlay judul 3. | Sorotan terarah Adit+kerupuk; latar lebih gelap (investigasi). | Adit, kerupuk, papan investigasi (BELUM) |
| S29 Adit menyampaikan teori | 102,75-106,03 | 115,33-118,61 (3,28) | ADIT | Kerupuk itu bukan sekadar makanan. Itu pesan. | Adit mengangkat/menunjuk kerupuk seperti bukti penting. | CU Adit, lalu CU kerupuk; jeda kecil sebelum "pesan". | Spotlight lembut di kerupuk+wajah Adit. | Adit, kerupuk |
| S30 Berlangsung 52 menit | 106,03-108,15 | 118,61-120,73 (2,12) | N | Lima puluh dua menit. | Adit terus menjelaskan, gestur berulang/berpindah posisi; terasa lama; TANPA timer. | Montase ringkas 2 sudut (tanpa angka). | Sama dgn S28/29, sedikit lebih lelah. | Adit, kerupuk, papan |
| S31 Tidak ada penonton | 108,15-111,63 | 120,73-124,92 (4,19) | N | Penontonnya nol. Bahkan Ucup ketiduran. | Adit masih serius; Ucup tertidur di kursi; tidak ada penonton lain. | W Adit+Ucup, cut CU Ucup tidur (punchline). | Fokus Adit+Ucup; ekspresi tidur terbaca. | Ucup (lelah/Zz), kursi/dingklik |
| S32 Seminggu berlalu | 111,63-117,39 | 124,92-130,68 (5,76) | N | Seminggu berlalu. Gw makin rebahan. Mereka makin semangat, dan makin capek. | Montase seminggu: Satria makin sering rebahan; teman tetap bikin konten tapi lelah. | 2 shot: M Satria rebahan, W teman lelah (kamera tenang). | Variasi waktu terasa berlalu; subjek jelas. | Kamar Satria (tumpukan jajan), teras |
| S33 Satria sendirian malam | 117,39-122,40 | 130,68-135,69 (5,01) | N | Malam itu gw duduk sendirian. Jempol gw udah di atas tombol hapus akun. | Malam, Satria duduk sendirian pegang HP; jempol tepat di atas tombol hapus akun; lelah+kecewa. | M Satria sendirian, lalu CU HP+jempol menggantung. | Kamar gelap; HP sumber utama; biru malam jendela. | Kamar malam, HP (layar pengaturan akun) |
| S34 Hampir menghapus akun | 122,40-124,86 | 135,69-138,15 (2,46) | N (bisik) | Tinggal pencet. Gw udah nyerah. | Jempol hampir menyentuh tombol, berhenti; menunduk; tahan tegang tanpa gerak berlebihan. | ECU jempol+layar, lalu CU wajah. | Cahaya layar HP utama; latar sangat redup. | HP, tombol hapus akun |
| S35 Teriakan dari luar | 124,86-128,62 | 138,15-141,91 (3,76) | N + UCUP (teriak) | Terus dari luar kedengeran suara: Waaa—! Byur! | Satria tersentak, kepala naik; saat "Waaa—!"/"Byur!" potong ke sumber suara di luar; Ucup menjerit. | CU Satria kaget; potong bersih (bukan whip-pan, butir 21) ke luar. | Kamar gelap + HP; area luar cukup terang agar S36 terbaca. | Halaman malam, ember cucian, kabel, lampu teras |
| S36 Ucup kesandung kabel | 128,62-132,33 | 141,91-145,62 (3,71) | N | Ucup kesandung kabel. Jatuh ke ember cucian. | Ucup berjalan, kaki tersangkut kabel, kehilangan keseimbangan, jatuh ke ember cucian. Kabel, kaki, ember jelas. | W/M satu rangkaian, kamera turun mengikuti jatuh; jangan potong sebelum jatuh. | Ucup, kabel, ember paling terang; air terbaca. | Ucup, kabel panjang, ember cucian besar + air, halaman |
| S37 Kamera masih menyala | 132,33-134,18 | 145,62-148,64 (3,02) | N (bisik) | Dan kameranya masih nyala. | Kamera yang merekam masih menyala dan menangkap kejadian; indikator rekam terlihat; tanpa teks penjelasan. | INS HP/kamera berlampu REC (potong), tahan sejenak (J6). | Ucup+ember tetap terlihat; sorotan kecil di indikator. | HP/kamera + tripod + LED REC (BELUM) |
| S38 Rekaman paling penting | 134,18-138,33 | 148,64-152,79 (4,15) | N | Gw nggak tau, itu rekaman paling penting di hidup gw. | Rekaman Ucup di ember/berusaha bangun; terasa footage tak sengaja; tanpa reaksi berlebihan. | POV perangkat, STATIS (kontras dengan gerak sebelumnya). | Fokus Ucup+ember; suasana tenang. | sama + bingkai POV |
| S39 Pagi: HP berbunyi | 138,33-141,48 | 152,79-155,94 (3,15) | N | Paginya, HP gw bunyi nggak berhenti. | Pagi; HP di dekat Satria terus bergetar/berbunyi; ia terbangun/menoleh terkejut. Berhenti di rasa penasaran. | CU HP bergetar -> gerak ke wajah Satria; akhiri framing menahan penasaran; potong hitam. | Cahaya pagi masuk kamar; HP+wajah fokus. | Kamar pagi, HP bergetar |

### 2b. Daftar shot (nomor = urutan nyata; "opsional" = reaksi yang boleh digabung agar mendekati butir 21 Irav)

| Shot | Scene | VO | Video mulai-selesai (durasi) | Isi gambar | Opsional |
|---|---|---|---|---|---|
| 1 | S01 | 0,00 | 0,00-1,53 (1,53) | MCU Satria dari sisi kasur, push pelan ke wajah (cahaya HP) |  |
| 2 | S02 | 1,53 | 1,53-3,60 (2,07) | OTS/CU layar HP: ibu jari membuka TakTok (satu shot sampai S02 selesai) |  |
| 3 | S03 | 3,60 | 3,60-32,69 (29,09) | CU layar HP, TAHAN (tanpa rack focus ke wajah). S03-S07 = SATU gerak kamera menerus: klip kotak-kotak -> geser -> joget -> geser -> kucing, lalu menjauh ke medium rebahan pada "Gw heran" (tanpa potong; swipe di dalam bingkai) |  |
| 4 | S08 | 22,98 | 32,69-37,14 (4,45) | MCU Satria, push sangat pelan di "kenapa gw nggak?" |  |
| 5 | S09 | 26,64 | 37,14-39,90 (2,76) | M ikuti Satria bangun -> sakelar -> duduk di laptop (satu shot ikut, pan <= 0,1 lebar/s) |  |
| 6 | S09 | 29,40 | 39,90-41,70 (1,80) | INS CU layar laptop (software animasi, karakter 3D belum jadi), mulai di "animasi." |  |
| 7 | S09 | 31,20 | 41,70-43,08 (1,38) | MCU reaksi Satria pada "Bisanya cuma rebahan" (bisa digabung ke shot sebelumnya bila perlu) | ya |
| 8 | S10 | 32,58 | 43,08-46,96 (3,88) | MCU Satria + laptop, push pelan; tahan senyum kecil di "Temen." |  |
| 9 | S11 | 36,46 | 46,96-50,58 (3,62) | SEAMLESS ZOOM: dari M laptop push terus ke layar sampai bezel keluar frame (selesai di kata "di", 38,59 VO), menyatu ke dunia teras tanpa potong; lanjut jadi S12 (settle, menetap) |  |
| 10 | S13 | 39,45 | 50,58-53,92 (3,34) | M Ucup (angkat tangan/maju), push pelan |  |
| 11 | S13 | 42,80 | 53,92-55,23 (1,31) | CU Satria datar saat "Aku udah siap!" (suara Ucup off-screen) | ya |
| 12 | S14 | 44,11 | 55,23-59,67 (4,44) | M low angle ringan Reyhan: dagu naik, menunjuk wajah TV di "aset nasional" |  |
| 13 | S14 | 48,55 | 59,67-61,05 (1,38) | CU Satria datar saat "Aset nasional." diulang (off-screen) | ya |
| 14 | S15 | 49,92 | 61,05-63,33 (2,28) | M Adit membawa catatan, serius |  |
| 15 | S15 | 52,20 | 63,33-64,83 (1,50) | INS catatan di tangan Adit (garis/simbol, TANPA tulisan baru) di kata "catatan" |  |
| 16 | S15 | 53,70 | 64,83-66,62 (1,79) | M Adit kembali pada "wajib ada kucing" | ya |
| 17 | S16 | 55,49 | 66,62-67,83 (1,21) | OTS Adit (bahu blur), menulis sambil melirik HP |  |
| 18 | S16 | 56,70 | 67,83-70,44 (2,61) | ECU mata Adit -> HP yang ditutup tangan (isi layar tidak terbaca) |  |
| 19 | S17 | 59,32 | 70,44-74,14 (3,70) | MCU Budi deadpan, STATIS/drift <= 1 %/s, tahan lama (J3 ditahan di sini) |  |
| 20 | S18 | 62,31 | 74,14-75,20 (1,06) | MCU Satria "Belum ada." (dialog, mulut bergerak) |  |
| 21 | S18 | 63,37 | 75,20-77,48 (2,28) | MCU Budi smug "Kalau gitu gue jadi penasihat aja." |  |
| 22 | S18 | 65,65 | 77,48-78,36 (0,88) | CU Budi pada "Gratis." |  |
| 23 | S19 | 66,53 | 78,36-80,13 (1,77) | W singkat: Mawar masuk dari tepi frame, langkah ringan |  |
| 24 | S19 | 68,30 | 80,13-82,61 (2,48) | M Mawar "Maaf telat, ya. Dandan dulu." |  |
| 25 | S20 | 70,78 | 82,61-86,43 (3,82) | CU Satria: sadar (narasi, mulut diam) lalu "Tunggu... lu?" (dialog) dengan gestur kecil menunjuk Mawar |  |
| 26 | S20 | 74,60 | 86,43-87,84 (1,41) | M/CU Mawar "Itu konsep." tahan 1 beat |  |
| 27 | S21 | 76,01 | 87,84-91,66 (3,82) | W grup, pull-back pelan; pose khas tiap tokoh |  |
| 28 | S22 | 79,83 | 91,66-93,83 (2,17) | W establishing pohon pisang + Reyhan berdiri dramatis (overlay judul 1) |  |
| 29 | S22 | 82,00 | 93,83-95,20 (1,37) | M Reyhan menghadap kamera pada "di depan pohon pisang" |  |
| 30 | S23 | 83,37 | 95,20-97,23 (2,03) | W: Reyhan selesai, hanya Ucup + ibu Reyhan menonton, ruang sengaja kosong |  |
| 31 | S23 | 85,40 | 97,23-99,63 (2,40) | CU Reyhan (layar TV: ekspresi canggung) pada "Ucup sama ibunya Reyhan."; J4 ditahan di sini |  |
| 32 | S24 | 87,05 | 99,63-102,76 (3,13) | M Adit memberi saran, yakin |  |
| 33 | S25 | 90,18 | 102,76-103,86 (1,10) | M kelompok menyiapkan kompor + panci (overlay judul 2) |  |
| 34 | S25 | 91,28 | 103,86-104,94 (1,08) | INS panci + mi di kompor pada "tutorial masak mi" |  |
| 35 | S26 | 92,36 | 104,94-106,18 (1,24) | CU mi gosong + asap kecil ("Mi-nya gosong.") |  |
| 36 | S26 | 93,60 | 106,18-107,57 (1,39) | M reaksi panik secukupnya + kompor hampir kena ("Kompornya hampir ikut.") | ya |
| 37 | S27 | 94,99 | 107,57-109,98 (2,41) | M Ucup, tulus kagum, menunjuk asap ("Keren, Kak!") |  |
| 38 | S27 | 97,40 | 109,98-111,54 (1,56) | reaksi Satria/kelompok saat "Itu efek spesial, kan?" (off-screen) | ya |
| 39 | S28 | 98,96 | 111,54-113,82 (2,28) | M Adit presenter, sedikit terlalu serius (overlay judul 3) |  |
| 40 | S28 | 101,24 | 113,82-115,33 (1,51) | INS kerupuk pada "Teori konspirasi kerupuk." |  |
| 41 | S29 | 102,75 | 115,33-117,58 (2,25) | CU Adit "Kerupuk itu bukan sekadar makanan." |  |
| 42 | S29 | 105,00 | 117,58-118,61 (1,03) | CU kerupuk diangkat pada "Itu pesan." |  |
| 43 | S30 | 106,03 | 118,61-119,78 (1,17) | W Adit masih menjelaskan (gestur berulang) |  |
| 44 | S30 | 107,20 | 119,78-120,73 (0,95) | M Adit posisi lain, lebih lelah (tanpa timer) | ya |
| 45 | S31 | 108,15 | 120,73-122,46 (1,73) | W Adit serius + Ucup tertidur di kursi ("Penontonnya nol.") |  |
| 46 | S31 | 109,88 | 122,46-124,92 (2,46) | CU Ucup tertidur pada "Bahkan Ucup ketiduran." (J5 ditahan di sini) |  |
| 47 | S32 | 111,63 | 124,92-127,99 (3,07) | M Satria rebahan di kamar, cahaya hari bergeser pelan ("Seminggu berlalu. Gw makin rebahan.") |  |
| 48 | S32 | 114,70 | 127,99-130,68 (2,69) | W teman-teman di teras: gerak semangat tapi wajah capek |  |
| 49 | S33 | 117,39 | 130,68-132,89 (2,21) | M Satria duduk sendirian, kamar gelap, HP di tangan |  |
| 50 | S33 | 119,60 | 132,89-135,69 (2,80) | CU HP: jempol tepat di atas tombol hapus akun |  |
| 51 | S34 | 122,40 | 135,69-136,99 (1,30) | ECU jempol + layar ("Tinggal pencet.") |  |
| 52 | S34 | 123,70 | 136,99-138,15 (1,16) | CU wajah Satria menunduk ("Gw udah nyerah.") |  |
| 53 | S35 | 124,86 | 138,15-139,83 (1,68) | CU Satria tersentak, kepala naik (potong bersih, tanpa whip) |  |
| 54 | S35 | 126,54 | 139,83-140,79 (0,96) | W halaman malam: Ucup menjerit "Waaa—!" kaki kena kabel |  |
| 55 | S35 | 127,50 | 140,79-141,91 (1,12) | INS ember: cipratan "Byur!" (sinkron suara) |  |
| 56 | S36 | 128,62 | 141,91-145,62 (3,71) | W/M rendah SATU shot: kaki Ucup - kabel - ember (kamera turun mengikuti jatuh, tidak dipotong sebelum jatuh) |  |
| 57 | S37 | 132,33 | 145,62-148,64 (3,02) | INS HP/kamera di tripod: lampu REC merah menyala (J6 ditahan) |  |
| 58 | S38 | 134,18 | 148,64-152,79 (4,15) | POV kamera terkunci/statis: Ucup di ember, berusaha bangun; ditahan sampai awal S39 |  |
| 59 | S39 | 138,33 | 152,79-155,94 (3,15) | CU HP bergetar -> tilt/pan ke wajah Satria terbangun; berhenti di framing yang menahan penasaran; potong hitam di akhir |  |

Ukuran: 59 shot = 22,7/menit (52 wajib = 20,0/menit); median 2,07 s, terpendek 0,88 s, terpanjang 29,09 s. Butir 21 Irav (<= ~14 shot/menit, median >= 4 s) TIDAK tercapai karena storyboard memang 39 scene dengan banyak INS dan reaksi; Kacaurus 21,9/menit, median 2,63 s. Untuk menurunkan: coret 7 shot opsional (-> 20,0/menit) dan gabungkan S24+S25, S26, S30 menjadi gerak kamera menerus. Putusan ke Irav di K6.

## 3. SFX, ambience, musik (detik VIDEO)

Aturan: tanpa gumam saat karakter bicara, tanpa woosh/whoosh, setiap aksi yang terlihat punya suara tepat di frame aksi, musik/ambience tipis (VO sekitar 17-19 dB di atas bed, ducking 3-6 dB), mastering -14 LUFS puncak <= -2 dBTP, jeda VO milik Irav (jangan digeser), tidak ada hening total di tengah video. Staf tidak bisa mendengar: semua waktu dari kode/VO, perlu dicek telinga Irav.

| Video (s) | VO (s) | Jenis | Durasi | Isi |
|---|---|---|---|---|
| 0,00 | 0,00 | AMB | - | ambience malam kamar tipis (jangkrik jauh, kipas), mulai dari frame 0; bertahan sampai lampu menyala (S09) |
| 0,00 | 0,00 | MUS | - | musik pembuka minimal, deadpan, tidak dramatis (S01); tipis sampai S05 |
| 2,85 | 2,85 | SFX | 0,4 | ketuk ikon / buka app, bunyi UI halus (S02), jangan dominan |
| 3,60 | 3,60 | KLIP | 3,0 | AUDIO KLIP kotak-kotak terdengar PENUH selama jeda A1 (3,0 s); setelah VO masuk klip diredam >= -24 dB atau mati (lihat risiko audio klip) |
| 10,55 | 7,55 | KLIP | 3,0 | swipe halus lalu AUDIO KLIP joget PENUH selama A2 (3,0 s), lalu diredam |
| 18,52 | 12,52 | KLIP | 3,0 | swipe halus lalu AUDIO KLIP kucing (motor mini + meong, tanpa suara bicara) PENUH selama A3 (3,0 s), lalu diredam |
| 28,60 | 19,60 | MUS | - | musik berhenti/menipis tepat setelah "viral?" dan tetap tipis selama J1 (S06 AUDIO) |
| 29,51 | 19,80 | AMB | 2,5 | audio video-video meredup bertahap, kembali ke ambience kamar (S07); scroll jari sesekali |
| 35,32 | 25,61 | MUS | - | musik memberi dorongan ringan rasa ingin mencoba pada "kenapa gw nggak?" (S08) |
| 37,24 | 26,74 | SFX | - | hela napas Satria: sudah ada di VO (tag [sighs]); JANGAN ditambah suara mulut |
| 37,50 | 27,00 | SFX | 0,3 | selimut/kasur berderit saat Satria bangun (aksi terlihat) |
| 37,85 | 27,35 | SFX | 0,8 | langkah kaki 2-3 langkah menuju sakelar |
| 38,65 | 28,15 | SFX | 0,1 | KLIK sakelar lampu, tepat di frame jari menekan; cahaya kamar berganti HANGAT/NETRAL pada frame yang sama |
| 38,80 | 28,30 | AMB | - | dengung kipas/laptop halus mulai; ambience kamar terang menggantikan ambience malam |
| 38,90 | 28,40 | SFX | 0,3 | kursi ditarik/duduk di depan laptop |
| 43,18 | 32,68 | MUS | - | musik mulai lebih optimis, tetap sederhana/komedi (S10) |
| 46,96 | 36,46 | SFX | 2,1 | transisi laptop->teras: nada naik lembut/room tone bergeser (BUKAN woosh; Irav tidak suka). Storyboard S11 menyebut "whoosh lembut" (konflik K5). Tanpa glitch/portal |
| 49,09 | 38,59 | AMB | - | ambience kampung pagi (burung, lingkungan halus) mulai di "di teras" (S12); ruang kamar hilang |
| 66,72 | 55,59 | MUS | - | aksen misteri-komedi sangat tipis (S16), 3 s |
| 67,16 | 56,04 | SFX | 1,5 | pena di kertas, goresan pelan saat Adit mencatat (S16) |
| 70,55 | 59,42 | MUS | - | S17: kering, TANPA musik (dialog Budi) |
| 78,46 | 66,63 | SFX | 1,2 | langkah ringan Mawar masuk (S19) |
| 87,94 | 76,11 | MUS | - | musik komedi ringan mengantar ke montase produksi (S21), mulai pada "Ya udah." |
| 91,76 | 79,93 | MUS | - | musik puitis agak berlebihan tapi komedi (S22) |
| 95,30 | 83,47 | MUS | - | musik puitis berhenti canggung pada "Tiga menit." (S23); hening selama J4 |
| 99,73 | 87,15 | MUS | - | musik bergeser ke nuansa tutorial memasak ringan (S24-S25) |
| 103,48 | 90,90 | SFX | 1,5 | air dituang/panci di kompor, klik kompor gas, api menyala (aksi harus terlihat) (S25) |
| 105,04 | 92,46 | SFX | 1,2 | desis/berdesis gosong, lalu reaksi kecil (S26) |
| 111,64 | 99,06 | MUS | - | musik misteri/investigasi ringan, tidak terlalu tegang (S28) |
| 117,32 | 104,74 | MUS | 0,3 | musik investigasi BERHENTI sejenak sebelum "pesan" (S29); lanjut tipis setelah |
| 118,71 | 106,13 | MUS | - | musik investigasi berputar/berulang secara komedik (S30), lalu berhenti pada "menit." (S30) |
| 122,46 | 109,88 | SFX | 3,0 | dengkuran kecil Ucup (opsional) dan suara presentasi Adit memudar (S31); tanpa gumam |
| 125,02 | 111,73 | MUS | - | musik montase ringan perlahan lesu (S32) |
| 130,78 | 117,49 | MUS | - | musik turun ke minimal dan emosional; ambience malam tipis (S33) |
| 135,79 | 122,50 | MUS | - | musik hampir hilang (S34); tahan hening sesuai VO |
| 139,86 | 126,57 | SFX | - | teriakan Ucup SUDAH ada di VO "Waaa—!" (126,57) dan "Byur!" (127,56): jangan diduplikasi suara manusia; tambah SFX air/ember byur sinkron di 127,56 |
| 141,94 | 128,65 | AMB | 0,7 | tetes air/riak ember (VO punya derau non-ucapan 128,65-129,38; jangan ditimpa hening total) |
| 143,69 | 130,40 | SFX | 0,4 | kaki tersangkut kabel, kabel menegang/seret (S36), tepat di frame tersangkut |
| 144,74 | 131,45 | SFX | 0,7 | cipratan air besar saat Ucup masuk ember (sinkron "ember" 131,41; "BYUR!" opsional di sini) |
| 145,72 | 132,43 | MUS | - | musik berhenti/turun drastis pada "Dan kameranya masih nyala." (S37); suara air + ambience terdengar |
| 148,74 | 134,28 | MUS | - | musik naik perlahan memberi isyarat dampak besar (S38); tahan sampai awal S39 |
| 152,79 | 138,33 | SFX | - | HP bergetar + dering/notifikasi BERTUMPUK, makin rapat sampai akhir (S39) |
| 155,94 | 141,48 | SFX | - | cut hitam pada beat kuat tepat di akhir kata "berhenti." (tanpa ekor musik, tanpa dialog tambahan) |

## 4. Overlay Remotion (hanya 3 judul + BYUR! opsional)

| ID | Teks (persis storyboard) | Video mulai-selesai | VO | Scene | Catatan |
|---|---|---|---|---|---|
| T1 | VIDEO 1: PUISI DI DEPAN POHON PISANG | 91,76-94,16 | 79,93 | S22 | masuk 0,3 s, tahan 1,8 s, keluar 0,3 s; mulai di kata "Video" (S22) |
| T2 | VIDEO 2: TUTORIAL MASAK MI | 102,86-105,26 | 90,28 | S25 | mulai di kata "Jadi" (S25) |
| T3 | VIDEO 3: TEORI KONSPIRASI KERUPUK | 111,64-114,04 | 99,06 | S28 | mulai di "Terakhir," (S28) |
| BYUR | BYUR! | 144,74-145,24 | 131,45 | S36 | OPSIONAL, kecil, 0,5 s, tidak menutup Ucup/ember; hanya di benturan S36 |

Tidak ada overlay lain: tanpa judul di hook/teras, tanpa angka views, timer, notifikasi, "BERSAMBUNG" (naskah menulis *(Bersambung)* sebagai penanda, bukan teks layar). Caption narasi putih tanpa label, dialog berwarna sesuai pakaian (Irav), watermark "GajeLu" kiri atas. Waktu caption per kalimat: `vo_lines_video.json`. Caption ikut VO ("gw" dibaca "gue" oleh suara, STT menulis "gue"): pakai ejaan naskah (K7).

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
