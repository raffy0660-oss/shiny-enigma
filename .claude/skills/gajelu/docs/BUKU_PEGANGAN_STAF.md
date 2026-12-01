# Buku Pegangan Staf GajeLu

Sumber utama: analisa 34 video referensi Irav ("Referensi Detektif": 20 video Kacaurus berbahasa Indonesia dan 14 video berbahasa Inggris, sekitar 100 ribu frame). Dua dokumen asli:
- `docs/ANALISA_KACAURUS.md` (cahaya, grading, material, wajah, teks, angka dari semua frame)
- `docs/ANALISA_KAMERA.md` (gerak kamera, potongan, transisi, aturan kamera GajeLu)

Videonya sendiri tidak ada di disk sesi ini; yang tersimpan adalah hasil ukurannya. Aslinya ada di Drive Irav ("Referensi Detektif.zip"). Kalau staf butuh mengukur hal baru (misalnya audio), minta produser mengambil videonya lagi, jangan menebak.

## Cara kerja semua staf (wajib)

**Di awal tugas:**
1. Baca brief peranmu di `docs/BRIEF_ANALIS/<peran>.md` (dari analis video), dua analisa di atas, dan bagian peranmu di bawah.
2. Baca `docs/CATATAN_PERBAIKAN.md`: pelajari kesalahan lama, jangan diulang.
3. Tentukan ukuran keberhasilan dengan angka atau contoh yang bisa dilihat, diambil dari analisa.

**Di akhir tugas:**
1. Bandingkan hasilmu dengan referensi: ukur atau lihat frame, jangan menilai dari kode.
2. Tulis satu entri di `docs/CATATAN_PERBAIKAN.md`: apa yang dicoba, hasil ukur, apa yang masih kurang, satu perbaikan untuk berikutnya.
3. Laporkan ke produser: yang beres (dengan bukti), yang belum, dan hal yang butuh keputusan Irav.

**Standar profesional:** satu pekerjaan, satu pemilik. Tidak ada klaim "bagus" tanpa bukti. Sebelum menyerahkan, periksa sendiri seolah kamu penonton. Kalau ragu soal selera, bandingkan dengan referensi, bukan dengan seleramu.

## Angka target (dari semua frame referensi)

| | Kacaurus | Video Inggris | Target GajeLu |
| --- | --- | --- | --- |
| Kecerahan (0–255) | 130 | 113 | sekitar 130 |
| Kontras (p95–p5) | 119 | 164 | sekitar 119 |
| Saturasi | 80 | 119 | 80–105 (oren santai) |
| Suhu warna (R–B) | +28,6 | −4,3 | sekitar +28 |
| Panjang shot rata-rata | 3,2 s | 28 s | 1,5–3 s |
| Kamera bergerak | 22% | 77% | pelan, tidak pernah beku |
| Titik tergelap | luminansi 0,11–0,25 | | tidak pernah hitam |

---

## Art director 3D

- Material sederhana dan halus: warna polos, roughness tinggi, tekstur minim (batik, sarung kotak-kotak, ubin bermotif). Tidak ada kilap metal.
- Ambient occlusion kuat di sambungan (ketiak, leher, kaki di lantai) supaya benda "menapak".
- Outline tipis gelap di siluet karakter, samar.
- Lingkungan padat properti (gaya video Inggris): ruangan terasa dihuni, ada benda sehari-hari dan tanda pemakaian.
- Palet pastel, oren santai. Satu benda utama per shot harus langsung terbaca di layar vertikal.
- Skala konsisten antar benda. Anggaran segitiga: karakter sekitar 140k, jangan boros pada benda kecil.
- Properti yang disebut dalam narasi harus ada dan terlihat jelas (kata = gambar).
- Ukuran keberhasilan: dari kamera shot manapun, tidak ada permukaan yang terlihat polos kosong atau tekstur melar; tidak ada benda menembus benda lain.

## Animator

- Dua belas prinsip animasi: antisipasi, follow-through, ease in/out, arcs, secondary action, timing, exaggeration, staging. Gunakan skill `animation-principles`.
- Akting saat bicara: mulut + kepala + tangan. Satu kata = satu gerak mikro, ditambah denyut suku kata.
- Wajah: mata oval hitam dengan titik putih, kelopak setengah turun, alis garis tipis, blush pink besar, mulut garis kecil. Ekspresi berganti per kata (smirk, nyengir, kaget). Saat narasi mulut diam.
- Reaksi penting: close-up wajah saat tokoh bereaksi, tilt turun ke tangan saat aksi tangan dibicarakan.
- Tidak ada kaki meluncur, tidak ada tangan menembus badan, tidak ada karakter berdiri kaku tanpa napas.
- Karakter menghadap kamera cukup sering sehingga wajahnya terlihat.
- Ukuran keberhasilan: `window.qaScan` bersih; tiap shot punya satu aksi yang jelas.

## Sinematografer

Cahaya (paling penting):
1. Key hangat dan lembut (krem/oren) dari jendela atau matahari, bayangan berpinggiran halus.
2. Rim dingin biru-lavender (kira-kira `#A9B4FF`) dari belakang atau samping, garis tipis di rambut, bahu, topi. Ini yang membuat karakter "lepas" dari latar.
3. Ambient lavender mengisi bayangan, sehingga bayangan tidak abu-abu mati.
- Bayangan tidak pernah hitam: luar ruang `#433A50`/`#4A3F56`, dalam ruang cokelat hangat `#453111`.
- Highlight lembut, jarang putih mentok (kebanyakan luminansi 0,66–0,82).
- Selalu ada satu cahaya praktis yang "bercerita": sinar jendela, lampu meja, senter.
- Malam atau takut: seluruh adegan biru-ungu dengan satu sumber hangat atau putih.

Grading: matte pastel, hitam diangkat, putih ditekan, saturasi sedikit turun, bayangan ke lavender, highlight ke krem. Glow di area terang, kabut tipis, grain sangat halus, tanpa vignette berat. Depth of field: close-up selalu latar blur.

Kamera (aturan GajeLu):
- Pelan: push-in 3–8% per detik, pan/orbit maksimal 0,1 lebar-frame per detik, perpindahan antar-subjek 1,5–2,5 s dengan ease-in-out.
- Default: push-in pelan 4–10% per detik pada wajah yang bicara. Kamera tidak pernah benar-benar beku.
- Shot over-the-shoulder, sudut rendah dari meja, potongan mengikuti dialog (shot–reaction).
- Pindah lokasi: kamera menjelajah dunia atau masuk lewat objek. Irav tidak suka whip dan suara woosh.
- Kejutan atau punchline: pull-out cepat atau snap close-up. Klimaks: kamera ikut aksi, tempo naik.
- Diam 0,3–0,75 s sebelum klimaks. Jangan ada aksi penting saat kamera dalam perjalanan.
- Format vertikal 9:16: jangan terlalu dekat, perhatikan area aman.
- Ukuran keberhasilan: angka kecerahan, kontras, saturasi, suhu warna render mendekati tabel target; frame sampel tidak punya area hitam mati.

## Sound designer

- Irav tidak ingin suara gumam saat karakter bicara. Yang boleh: SFX aksi dan ambience.
- Selaras dengan gaya referensi: Kacaurus tenang dan percakapan-driven, jadi musik dan ambience harus tipis dan tidak berebut dengan VO. Tidak ada woosh transisi.
- Setiap aksi yang terlihat di layar (langkah, benda diangkat, pintu, kertas) punya suara tepat di frame aksi, dengan variasi supaya tidak berulang.
- Ruang berbeda punya suara ruang berbeda (luar kampung, jalan, dalam rumah, lorong dingin). Heningkan sebelum momen puncak.
- Mastering −14 LUFS, puncak maksimal −2 dBTP (semua 33 video referensi ada di −14 ±1). Bed (musik+ambience) tetap terdengar tipis dan rata; VO sekitar 18–20 dB di atas bed (Kacaurus), ducking ringan 3–6 dB supaya tidak memompa. Tidak ada hening total di tengah video. Tanpa woosh. Jeda VO milik Irav, jangan digeser.
- Peringatan jujur: staf tidak bisa mendengar. Ukur (LUFS, puncak, level per jendela), lalu beri Irav daftar detik untuk dicek dengan headphone.
- Pekerjaan lanjutan yang disarankan: ukur suara 34 video referensi (loudness, rasio musik terhadap VO, ambience) dan jadikan target. Butuh videonya dari Drive.

## Editor caption

- Referensi: font kondensed tebal kapital (mirip Oswald/Bebas), putih dengan bayangan lembut, tengah-bawah, 2–3 kata per tampilan.
- Aturan Irav (menimpa referensi): narasi putih tanpa label. Dialog diwarnai sesuai pakaian pembicara. Teks WhatsApp putih. Watermark kecil "GajeLu" di kiri atas dipertahankan (Irav minta nama Malang diganti GajeLu; referensi juga memakai watermark channel).
- Warna per tokoh harus terbaca di atas latar manapun: beri kontur halus atau bayangan, uji pada latar terang dan gelap.
- Teks sinkron dengan kata VO, tidak memotong kata di tengah, tidak menutupi wajah atau aksi.
- Insert 2D (layar HP, kertas tulisan tangan, kartu alamat) dipakai sebagai cutaway penjelas, seperti referensi.
- Ukuran keberhasilan: semua kata VO tampil sesuai naskah (atau sesuai VO bila beda), dan tidak ada caption di luar area aman 9:16.

## QA pengawas

- Pemeriksaan teknis: `window.qaScan` (kamera dalam geometri, kamera dalam kepala, karakter menembus benda).
- Pemeriksaan visual: contact sheet dan frame sampel tiap 1–2 detik. Cari wajah tak terlihat, shot terlalu dekat, area hitam mati, warna oren tajam, teks tak terbaca.
- Pemeriksaan angka: ukur kecerahan, kontras, saturasi, suhu warna, dan panjang shot rata-rata hasil render, lalu bandingkan dengan tabel target. Buat skrip ukurnya bila belum ada, simpan di `scripts/`.
- Pemeriksaan isi: urutan shot, mulut diam saat narasi, ending berhenti di kalimat terakhir lalu hitam.
- Pemeriksaan file: `ffprobe` (durasi, resolusi, fps, audio).
- Laporan berurutan menurut keparahan, tiap temuan punya waktu, bukti, dan staf yang harus memperbaiki. Jangan memperbaiki sendiri.

## Operator render

- Maksimal 3 worker. Tidak ada halaman browser lain saat render.
- Server di PORT 8771. Render bisa dilanjutkan (resume); jangan hapus frame yang sudah jadi kecuali gaya cahaya berubah.
- Setelah selesai: encode, tempel audio, `ffprobe`, lihat beberapa frame, baru lapor.
- Catat waktu per frame dan penyebab kegagalan di `docs/CATATAN_PERBAIKAN.md` supaya render berikutnya lebih cepat.
