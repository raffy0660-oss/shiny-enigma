# Resep "setiap kata ada konteks di video" (analis, 5 Des 2026)

Sumber: 8 video unik `ref_video/v2/`, transkrip faster-whisper small (CPU, kata ber-timestamp) + deteksi cut 30 fps.
Alat: `scripts/ukur_konteks.py` (`transkrip`, `visual`, `tabel`, `sheet`). Data: `analisa_ref/konteks/<id>_words.json`, `<id>_visual.json`, `anotasi_manual.json` (78 frasa, anotasi tangan dari lembar 1 fps), `konteks_tabel.json`. Bukti: `sheet_b87_kata.jpg`, `sheet_e908_kata.jpg` (5 frame -0,4..+0,4 s di sekitar kata).
Kalibrasi: kata whisper vs pergantian caption terbakar = selisih median 0,01 s (IQR ±0,15 s), jadi timestamp kata cukup akurat untuk ukuran ±0,2 s.

## 1. Fakta terukur
| Ukuran | Nilai | Contoh |
|---|---|---|
| Kecepatan bicara | **2,0–2,24 kata/s** (8/8 video) | |
| Cut per menit | **15–21** (median 18,6); shot p50 **2,4–3,0 s**, p90 3,7–5,7 s | b87 21,3/menit |
| Cut terhadap awal frasa VO | median **+0,26 s** setelah frasa mulai (IQR +0,06..+0,47); 76 % dalam ±0,5 s (n 485) | |
| Cut jatuh di tengah kata (bukan di jeda) | **75 %** | gambar ganti di kata pertama frasa baru |
| Frasa yang punya visual sesuai isi (sampel 2 video, batas bawah) | b87 **35/43 (81 %)**, e908 46/73 (63 %, tidak semua frasa dianotasi) | |
| Waktu visual vs kata kunci (n 72) | median **−0,17 s** (visual lebih dulu), IQR −0,53..+0,60; 60 % visual muncul sebelum kata; 21 % dalam 0–0,3 s sebelum kata | |
| Per jenis (median cut − kata) | reaksi −0,49, tempat −0,26, aksi −0,25, benda insert −0,18, tokoh −0,13, gestur +0,03, kertas +0,22, teks papan +0,16, layar HP +1,16 | |
| Durasi insert benda/kertas/HP | ±1,3–4,0 s, median ±2,6 s (dari batas cut) | sepatu e908 9,5–12,2 s; celengan b87 68,2–70,9 s |
| Jenis visual (78 frasa) | aksi 17, tokoh 15, insert benda 14, tempat 8, reaksi 6, dialog 6, HP 3, gestur 3, kertas 2, teks 1 | |

## 2. Pola yang konsisten (semua dicek di lembar)
1. **Kata benda = gambar benda itu, close-up, layar penuh.** "sepatu" → CU sepatu (e908 9,5 s), "celengan ayam" → celengan + tangan memasukkan koin (b87 68,2 s), "karet gelang" → CU karet (e908 82,6 s), "jam 8 lewat 5" → jam dinding (e908 84,5 s), "kaos kuning" → CU kaos (b87 29,9 s).
2. **Tempat/waktu = establishing wide** pada kata itu: "minggu sore" → bengkel sepi (b87 52,3 s), "jam 10 mol buka" → mal (e908 108,4 s).
3. **Angka/uang/dokumen = insert 2D layar penuh**: buku catatan "info kakak 5000" (b87 4,4 s), layar HP panggilan "Bos Ayam" (e908 33,9 s), toko online "Rp200.000" (e908 46,2 s). HP muncul sedikit SETELAH kata (+1,2 s): kata memperkenalkan, layar membuktikan.
4. **Kata kerja = tokoh melakukannya** dalam shot itu: "nunjuk" → lengan menunjuk (b87 12,3 s), "dilem" → mengelem (e908 22,6 s), "ngejar" → lari (b87 77,2 s), "tangannya mulur" → tangan menjulur (e908 117,7 s).
5. **Reaksi datang paling awal** (−0,5 s): wajah sudah tampil sebelum kalimat yang menjelaskannya.
6. **Flashback = desaturasi abu-abu** (e908 55,5–66 s, b87 18–21 s), ganti seketika.
7. Caption tetap 1–3 kata putih tengah-bawah; label pil nama untuk dialog.

## 3. Resep untuk storyboard dan animator
- Dari `*_words.json`, tandai setiap **benda, tempat, waktu, angka, nama, kata kerja**. Target: ≥ **80 %** frasa punya visual yang cocok.
- **Cut atau gerak kamera ke visual itu 0–0,3 s sebelum kata kunci** (benda/tempat/aksi/reaksi). Untuk layar HP/kertas/angka: boleh 0,2–1,2 s sesudah kata.
- Satu shot = satu frasa: **2,4–3,0 s**, maksimum ±5,7 s. 15–21 cut/menit. Cut di kata pertama frasa baru (+0,1..+0,5 s), bukan di jeda.
- Insert benda: CU layar penuh 1,3–4 s (target 2,6 s), kamera diam atau push-in pelan, plus satu aksi tangan (memasukkan, mengambil, menunjuk).
- Kata kerja diperagakan oleh pembicara/tokoh yang dibicarakan, dengan stroke mulai **0–0,1 s sebelum** kata (lihat `resep-gerak-karakter.md`, ease poin 4).
- Penyesuaian Irav: Irav tidak ingin terlalu banyak potongan. Kalau cut dikurangi, ganti dengan gerak kamera pelan ke benda yang sama pada waktu yang sama (−0,3..0 s).

## 4. Belum diketahui
- Anotasi "apa yang tampak" dibuat manual dari lembar 1 fps untuk 2 dari 8 video (78 frasa). Lead/lag diambil dari cut terdekat (±2 s), sehingga visual di dalam shot (gestur) kurang terwakili.
- Whisper small salah mendengar sebagian kata ("bankel", "loangan"); kata/s mungkin sedikit terlalu rendah karena VAD.
- Ikon/overlay grafis selain caption dan insert 2D tidak ditemukan dalam sampel, tetapi belum dihitung otomatis.
