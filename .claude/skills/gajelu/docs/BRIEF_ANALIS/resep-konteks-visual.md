# Resep "setiap kata ada konteks di video" (analis, v2 5 Des 2026, n = 24 video, 1.980 frasa)

**Sumber v2:** 24 isi unik Kacaurus (dedup: `resep-gerak-karakter.md`). Transkrip faster-whisper small per kata untuk SEMUA 24 (7 dari analisis lama, 3 dari analis audio, 14 baru; `analisa_ref/konteks2/*_words.json` atau sumber yang tercatat di `<id>_frasa.json`). 10.227 kata, **1.980 frasa** (frasa = jeda ≥ 0,25 s atau tanda baca, maks 3,5 s; median 5 kata, 1,8 s). Cut dari `gerak2` (cut beruntun < 0,25 s digabung; cocok 97–100 % dengan cut `ana/` lama, ditambah cut gelap yang dulu terlewat, dicek di strip c373d940).
**Alat:** `scripts/ukur_konteks2.py` (`transkrip`, `frasa`, `lembar`, `agregat`). Data: `analisa_ref/konteks2/<id>_frasa.json`, `_agregat.json`, `anotasi_semantik.json`, lembar bukti `lembar_00..14.jpg` (144 frasa, 4 frame: awal −0,3 s, awal +0,3 s, tengah, akhir).
**Setiap statistik waktu dibandingkan dengan KONTROL waktu acak** (cut yang sama, waktu seragam), supaya kebetulan tidak dibaca sebagai pola.

## 0. KOREKSI terhadap versi 8 video
| Klaim lama | Masalah | Angka v2 |
|---|---|---|
| 81 % frasa tervisual (b87, n 43) | 1 video, n 43 (± 12 %), definisi "cocok" longgar | **70 %** frasa menampilkan isi kata secara harfiah [CI95 63–78 %], n 144 dari 24 video (6/video, acak); 100 % minimal menampilkan pembicara/adegan terkait. **Frasa narasi: 101/102 (99 %) harfiah**; 42 frasa dialog menampilkan wajah pembicara |
| Visual muncul **−0,17 s** sebelum kata kunci (n 72) | Tidak ada kontrol. Waktu acak dengan cut yang sama memberi p50 +0,07 s, |Δ| ≤ 0,5 s 36 % vs 46 % (z ≈ 1,7, p ≈ 0,09) | **Tidak terbukti.** Tidak bisa dibedakan dari kebetulan; hapus angka −0,17 s |
| Cut +0,26 s setelah frasa, 76 % dalam ±0,5 s (n 485) | Tanpa kontrol | Cut terhadap awal frasa p50 **+0,03 s** [IQR −0,61..+0,44]; 50 % dalam ±0,5 s vs **36 % acak**. Terkunci ke frasa, tetapi longgar (1,4x kebetulan). Hanya **51 %** frasa punya cut di [−0,5, +0,8] s (acak 43 %) |
| 15–21 cut/menit, shot 2,4–3,0 s | | **20 cut/menit** [16..23], shot p50 **2,7 s** [2,0..3,3] |
| 2,0–2,24 kata/s | 8 video | **2,19 kata/s** [IQR 2,08–2,26], 23/24 video 2,0–2,4 (f8bf7f4e 0,95: video hujan dengan sedikit dialog) |

## 1. Fakta terukur (v2)
| Ukuran | Kacaurus | ep4 p1/p3 (skrip sama) |
|---|---|---|
| Kata per detik | 2,19 | 2,31 |
| Cut per menit / shot p50 | 20 / 2,7 s | 26,6 / 1,9 s; 16,5 / 3,3 s |
| Cut dalam ±0,5 s dari awal frasa (kontrol acak) | 50 % (36 %) | 55 % (40 %) |
| Frasa dengan visual harfiah (anotasi mata, n 144) | **70 %**; narasi 99 %, dialog = wajah pembicara | belum dianotasi |
| Jenis visual harfiah (n 101) | aksi 31, insert kertas/HP/teks 22, benda 20, tempat 14, tokoh 10, reaksi 5 | – |
| Gerak karakter tersinkron kata (n 1.234 kata) | hampir nol (0,9 % area, puncak +0,1 s) | – |
| Gestur mulai dalam ±0,3 s awal frasa | 13,8 % (acak 12,4 %) | – |

## 2. Pola yang konsisten (dilihat di lembar; poin 1–4 muncul di ≥ 12 dari 24 video)
1. **Narasi = gambar harfiah** dari kata benda/kerja/tempat/angka di frasa itu: "kacang hijau ditebar di lantai" (c373d940 114,5 s), "sol sepatu Abah copot di bawah meja" (a8306360 6,6 s), "gue lari lagi ke parkiran" (8b5df92b 94,4 s), "dari 32 jadi 41" = layar grup HP (86e02a8a 77,8 s), "jam 3"/"6.50" = jam dinding (b87be9c7 91,9 s).
2. **Dialog = wajah pembicara** dengan label nama; tidak ada ilustrasi untuk kalimat dialog (42/42).
3. **Insert 2D (kertas, HP, papan tulisan) 22 % dari visual harfiah**: kartu utang (8b5df92b 55,2 s), tagihan (faf6bea0 50,7 s), papan "kata kak Dimas" (abf8fb0e 193,7 s).
4. Banyak visual harfiah berganti **di dalam satu shot** (zoom ke simbol π 562d1202 299,6 s; tangan menunjuk papan e1c80cfa 106,2 s), jadi tidak semua konteks butuh cut: separuh frasa tidak punya cut.
5. *Bukan aturan (hanya 3 video):* flashback putih pudar/desaturasi (4c5c89ef 26,0 s dan 228,4 s; b87be9c7, e9082f99 di analisis lama).

## 3. Resep untuk storyboard dan editor
- Tandai tiap frasa NARASI: benda, tempat, waktu, angka, nama, kata kerja → **satu visual harfiah per frasa narasi** (target ≥ 95 %). Frasa DIALOG → wajah pembicara + label.
- Cut **di awal frasa** (0 ± 0,3 s), tetapi hanya ±50 % frasa butuh cut; sisanya ganti visual di dalam shot (gerak kamera pelan, tangan, insert). 18–22 cut/menit, shot p50 2,5–3 s. Irav: kurangi cut → ganti dengan gerak kamera pelan ke benda.
- Insert kertas/HP/papan untuk angka, jam, daftar, pesan (±1 dari 5 visual).
- **KOREKSI:** tidak perlu menaruh visual 0,17 s SEBELUM kata (tidak terbukti); cukup jatuh di awal frasa.
- Tokoh tidak bergerak per kata; satu gestur di awal frasa (lihat `resep-gerak-karakter.md`).

## 4. Belum diketahui
- Anotasi semantik: 144 frasa oleh satu penilai (analis), 0/1/2 (harfiah / pembicara-adegan / tidak cocok); belum ada penilai kedua. Tidak ditemukan frasa bernilai 0.
- Whisper small salah dengar sebagian kata (Sunda, nama: "Sebelak" = seblak, "Ipadua" = IPA dua); frasa kadang menyambung lintas pembicara.
- ep4 belum dianotasi semantik; segmentasi frasa ep4 (kata dari VO bertanda baca, 3 kata/frasa) tidak sama dengan whisper (5 kata/frasa), jadi hanya statistik cut yang dibandingkan.
- Reaksi pendengar (waktu reaksi setelah kata kunci) belum terukur otomatis.
