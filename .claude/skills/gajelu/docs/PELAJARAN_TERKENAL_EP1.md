# Pelajaran Ep1 "Dua Penonton" (Kampung GajeLu - Misi Jadi Terkenal)

Irav takjub dengan kualitas ini (6 Des 2026). Berkas ini mengumpulkan semua yang dipelajari supaya Ep2/Ep3 dan proyek lain bisa mengulang tanpa mengulang kesalahan. Keputusan Irav per butir: `docs/TERKENAL_KEPUTUSAN_IRAV.md`. Catatan teknis per staf: `docs/CATATAN_PERBAIKAN.md`. Analisa naskah/shot: `docs/TERKENAL_EP1_ANALISA.md`. Audio: `docs/TERKENAL_EP1_AUDIO.md`.

## 1. Hasil akhir Ep1 (yang dikirim ke Irav)
- Visual 3743 frame + ending 120 frame (3863 frame = 160,958 s), 24 fps, 1080x1920, halaman `web/terkenal_ep1.html` (`bash scripts/build_terkenal.sh`), render `bash scripts/render_terkenal.sh 3` (resumable, 3 worker, ~30-45 frame/menit).
- Audio final: `terkenal/audio/ep1_mix.m4a` (-14 LUFS, LRA 3,6, TP -3,0 dBTP), ending `ep1_ending.wav`, gabungan `ep1_mix_bersambung.m4a`. Mux: `bash scripts/mux_tk_ep1.sh`.
- Overlay Remotion GREENSCREEN (#00FF00) di `terkenal/remotion/`: T1/T2/T3 judul video + BYUR! + BERSAMBUNG. Irav menempel sendiri di editor (colorkey 0,28 / blend 0,08 bersih). Waktu: T1 91,76 | T2 102,86 | T3 111,64 | BYUR 144,74 | BERSAMBUNG 155,958+2,2 s.
- Kata Irav "gausah gabung, kirim langsung": untuk overlay/ending kirim potongan terpisah, jangan gabung ke video utama kecuali diminta.

## 2. Preferensi Irav yang terbukti (jangan dilanggar)
1. **Cahaya = cara cahaya menerangi, bukan warna.** Acuan klip Kacaurus beruang ("Roti Madu"): satu key jelas arah (sisi terang/gelap di benda yang sama), rim tipis dari belakang, bayangan jatuh tegas (panjang di luar), bounce hangat di sisi bayangan, latar lebih redup dari subjek, falloff dari sumber dan menyiram permukaan sekitar. Palet tetap warna kita (jangan tiru emas).
2. **Fog/grade berkabut lama lebih bagus**; hanya dikurangi ~40% (`fogify` K=0,6 di `web/tk/sets.js`, `?fog=0` bersih). Menghapus kabut = salah.
3. **Cahaya HP satu kesatuan** (kolam + berkas lembut), JANGAN potongan/batang terpisah; berkas lebar sampai mengenai dinding/headboard di belakang Satria.
4. **Hook**: kamera tidak diam. Mulai jauh (Satria miring, HP di tangan DI DALAM frame), zoom/dolly halus terus tanpa cut sampai dekat wajah, lalu OTS bahu, lalu masuk ke layar HP sebagai POV mata Satria dan lihat dia scroll (kotak-kotak, joget Mawar, kucing motor, "Gw heran"). HP dijauhkan sedikit dari wajah supaya wajah lega. Tidak ada kepalan kosong melayang.
5. **Kacaurus clip kotak-kotak boleh dipakai utuh** (Irav hanya posting TikTok) termasuk watermark "KACAURUS"; audio tetap sintetis (musik/efek), bukan suara narator asli. Risiko klaim hak cipta bila diunggah ke YouTube sudah diberitahukan.
6. **Overlay greenscreen yang profesional dan bersih**, bukan digabung. **BERSAMBUNG** diminta Irav: ending 5 s dari HP berbunyi lalu teks.
7. Api mie kebakaran: karakter PANIK (mata melebar, mulut terbuka, mundur, tabrakan, kepala menoleh), cahaya api berkedip di wajah.
8. Hanya kirim yang diminta: bukan semua still tiap putaran. Untuk hook kirim klip hasil, bukan sheet.
9. Aturan lama tetap: tanpa gumam saat karakter bicara, caption narasi putih/dialog berwarna pakaian, no whip/woosh, kamera tenang, 24 fps, watermark GajeLu.

## 3. Teknik yang berhasil
- **Kamera hook lewat normal bidang wajah terukur** (`faceFrame()` di `web/tk/sets.js`): pusat + normal dari mesh wajah, kamera di pusat + normal x jarak. Menebak sumbu tulang Head setelah pose rebahan gagal 5 putaran (sumbu depan Head menunjuk ke langit-langit). Debug `?dbg=1` (panah normal + titik mata).
- **Ukur, jangan menilai mata**: `tools/terkenal/hookmeasure.js` (proporsi wajah di frame, target >=25%), `posehash.js` (bukti frame lama tidak berubah saat menambah ending: hash kamera+pose+prop 228 frame), `qa.js` (qaScan), `tools/qa/glitch.py`.
- **Cahaya HP**: SpotLight + PointLight lebar (`PHP`), `PHS_ON`, berkas 2D di komposit (kerucut lembut + streak halus), bukan mesh 3D (batang bertepi keras terlihat jelek). Spot terlalu dekat tangan membakar putih; jauhkan dan turunkan intensitas.
- **POV layar HP**: resolusi layar `PH_RES=2` (1080x1920) hanya di 2,4-29,0 s supaya tajam saat mengisi frame; tubuh/tangan/sorot HP dimatikan di POV.
- **Memperpanjang episode** tanpa mengubah frame lama: scene baru `web/tk/s12.js`, DURATION baru hanya untuk frame baru, bukti dengan `posehash.js`. Render hanya frame baru (`render_range` ke direktori terpisah lalu salin).
- **Render hanya frame yang berubah**: hapus/ganti frame indeks tertentu (0-based, file `f_%05d` = indeks+1) lalu jalankan `render_terkenal.sh` lagi atau `render_range` ke direktori lain. Pose-filter ±2 frame dan jendela lengan ±6 frame ikut diperhitungkan.
- **Remotion greenscreen**: `terkenal/remotion/src/{Title,Byur,Bersambung,Root,fonts}.tsx`, font Oswald dari `web/Oswald.ttf`, kontur gelap (#14213D) supaya tepi anti-alias tidak hijau, tanpa warna hijau/sian, `remotion render ... --crf=8 --pixel-format=yuv420p --color-space=bt709`. node_modules dipinjam dari `iman/intro` (symlink).
- **Audio**: leveler VO k=0,2 (VO Irav sudah rata, LRA mentah 5,1), jeda (A) 3 s berisi klip TakTok, jeda (J) 0,63-0,79 s, bed musik 16 dB di bawah VO dengan sidechain 3 dB, 100 cue SFX terikat peristiwa, 10 rekaman CC0 Openverse (tanpa kredit wajib). Ending: loop getar HP dari `sfxtk/gen/phone_vib.mp3`, level dari 0,34 s terakhir mix, fade 3,0-5,0 s.

## 4. Kegagalan dan pelajaran (supaya tidak diulang)
1. Hook butuh ~12 putaran animator (~750 ribu token). Penyebab: arahan awal tidak tepat, menebak sumbu tulang, perubahan arah Irav di tengah jalan (fog dihapus lalu dikembalikan, cahaya diganti 3x). **Pelajaran**: minta referensi foto/video di awal, kumpulkan koreksi dalam satu pesan, batasi putaran perbaikan 1-2 dan sediakan fallback otomatis (mis. potongan wajah), ukur dengan angka sebelum melapor.
2. Jangan klaim "sudah dikirim" tanpa memeriksa (aku salah mengatakan Ep1 lengkap sudah dikirim).
3. Render mati saat container restart/idle: jaga turn tetap aktif dengan polling `timeout <=590 tail -f /dev/null`, nyalakan server `bash scripts/serve.sh 8771`, relaunch `render_terkenal.sh` (resumable). Penjadwalan `send_later` membantu mengecek.
4. Kuota: batas 5 jam bisa menghentikan agen; pesan lanjutan lewat SendMessage menyambung dari awal (tidak ada perubahan tersimpan bila agen belum menulis file).
5. Jangan jalankan `sleep` panjang di Bash (diblokir); pakai `timeout N tail -f /dev/null` atau until-loop.
6. Belum beres (diketahui): kaki Satria meluncur di 37,9-40,2 s (footqa 148 frame buruk, slide maks 659 cm/s), tangan Reyhan tembus kepala TV ~14 cm di 106,8 s, jatuh Ucup tampil dua kali (S35 sekilas, S36 rinci), ibu Reyhan pakai model Bu Wati sebagai penanda, 90 titik loncatan terdeteksi (3 besar di 64,8; 113,9; 152,8 s, belum dicek apakah potongan disengaja), teks bawaan klip kotak-kotak tumpang tindih caption, audio belum didengar manusia.

## 5. Daftar periksa untuk Ep2/Ep3
1. Kirim storyboard + VO tanpa jeda; buat `peta_waktu.json` dengan jeda (A)/(J); halaman scene deterministik `window.frame(t)`.
2. Aset dulu (kualitas air terjun), kamar penuh benda, laptop bagus; anti-bug paket default ON (arms=rigid, hands=round, feet=1, solid=1, outline=1, fastaux=1).
3. Hook: kamera bergerak dari awal, wajah terbaca >=25%, cahaya HP menyatu.
4. Cahaya: key arah jelas + rim + bayangan tegas + bounce + falloff; fog default dikurangi ~40%.
5. Overlay hanya yang disepakati, dibuat greenscreen terpisah.
6. QA: qaScan, popscan, glitch.py, footqa, penetrasi, posehash (bila memperpanjang).
7. Audio: leveler, jeda, SFX terikat peristiwa, -14 LUFS, TP <= -3 dBTP; laporkan bagian yang perlu didengar Irav.
8. Kirim hanya yang diminta; jujur tentang yang diukur vs didengar.
