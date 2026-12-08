# Gap analysis: Kacaurus vs ep4 kita (analis, 5 Des 2026)

**Sampel.** K = 22 video Kacaurus unik: 16 lama + 6 v2. Ada 2 kompilasi yang diukur tetapi tidak dihitung, yaitu v4cbca7ef dan vda72808e: awal dan akhirnya sama dengan video lain. Kita = `out/ep4_p1/p2/p3_final_hp.mp4`.
**Cara ukur.** Metode sama untuk K dan kita. Skrip: `scripts/ukur_dalam_frame.py` (lintasan per frame), `ukur_dalam_analisa.py` (angka) dan `ukur_dalam_contoh.py` (lembar bukti). Data ada di `analisa_ref/dalam/{struktur,teks,komposisi,vfx}/<id>.json` dan `_ringkasan.json`; koding manual hook/akhir di `cerita_manual.json`. Bukti visual di `analisa_ref/dalam/contoh/`, semuanya sudah saya lihat.
**Cara membaca angka.** Angka K = median (p10–p90). "Pola" = muncul di ≥ 11/22 video. Tanda (t) = tafsiran analis.

## Tabel gap (inti)
| Dimensi | K median (p10–p90), n | ep4 P1 / P2 / P3 | Dampak | Sulit |
|---|---|---|---|---|
| Jeda ≥0,7 s lalu potong tepat di akhir jeda (beat lucu) | **2,6/menit** (1,4–3,6), 21/22 | 0 / 0 / 0 | tinggi | rendah (naskah+VO) |
| Jeda VO ≥0,5 s per menit | **11,2** (3,3–14,4) | 1,6 / 2,4 / 2,5 | tinggi | rendah |
| Jeda terpanjang: posisi & lama | 1,15 s, di 30 % terakhir pada **17/22** video | 0,68 / 0,62 / 1,34 s | tinggi | rendah |
| Frame bergerak (beda > 3/255) | **5,9 %** (2,9–16,6) | 30 / 55 / 36 % | tinggi | rendah–sedang |
| Potongan per menit | **20,2** (17,3–22,5), rata dari awal sampai akhir | 30,4 / 32,4 / 18,0 | sedang | rendah |
| Shot terpendek (p10); shot < 0,5 s | **1,66 s**; 0/menit (<0,8 s: 0,2/menit) | 0,42 / 0,29 / 1,28 s; 12 / 22 / 3 shot | sedang | rendah |
| Kamera tertutup benda/badan (dicek mata) | tidak ada di lembar | P1 173,2–175,8 s, P2 70,6–72,0 s | tinggi | rendah (QA raycast) |
| Ganti pembicara per menit | **3,8** (0,8–9,7), n 16 | 16,5 / 13,7 / 14,1 | tinggi (t) | sedang, butuh Irav |
| Porsi kata narator | **83 %** (65–97), n 16 | 27 / 25 / 27 % | tinggi (t) | sedang, butuh Irav |
| Headroom (puncak subjek dari atas, proksi saliency) | **0,14** (0,03–0,33) | 0,034 / 0,031 / 0,037 | sedang | rendah |
| Ketajaman pita atas / tengah (latar atas polos) | **0,375** (0,29–0,45) | 0,80 / 0,86 / 0,53 | sedang | sedang |
| Hue dominan (Lab) | 60–90° kuning-oren pada ±60 % sampel | biru/ungu/magenta ikut dominan | sedang | rendah (grading) |
| L warna dominan (0–255) | **147** | 122 / 117 / 104 | sedang | rendah |
| Tinggi huruf caption (px pada 1920) | **59,5**, posisi y **0,70** | 53,8, y 0,755 | rendah | rendah |
| Freeze/hold gambar ≥0,4 s per menit | **1,6** (0,5–3,9) | 0,3 / 0 / 0,6 | sedang | rendah |
| Flashback berwarna lain (desaturasi/sepia ≥1,5 s) | **18/22** video | 0 | sedang | rendah |
| Ekor setelah kata terakhir + kartu akhir | 4,6 s; "BERSAMBUNG… Bagian N: judul" / "TAMAT Seri N" | 3,2 / 3,2 / 5,0 s; tanpa judul berikut | rendah | rendah |
| Kata isi baru / 10 s | 10 (6–13,7), turun 12,9 → 7,2 di akhir | 10 / 9 / 9 | — sudah setara | — |
| Ritme caption | 60 tampilan/menit, 2 kata, muncul ±0,01 s dari kata | 62–66/menit, 2–3 kata | — setara | — |

## 20 perbaikan teratas, diurutkan menurut dampak/kesulitan
Biaya render: 1 Part (±190 s) = 4.560 frame × 6,5 s/frame. Itu ±8 jam untuk 1 proses, atau ±3 jam dengan 3 worker.
| # | Tindakan konkret | Staf | Biaya |
|---|---|---|---|
| 1 | **Beat jeda:** di naskah, tandai 2–3 jeda/menit sebesar 0,7–1,2 s sebelum punchline atau jawaban lucu. Shot sebelum jeda ditahan selama jeda, lalu **potong tepat di akhir jeda** ke shot berikut (reaksi CU) | penulis-storyboard, sound | 0 render; VO disisipi jeda (`ffmpeg` concat) |
| 2 | **Jeda terpanjang (1–2 s) di 70–95 % durasi**, tepat sebelum kalimat penutup | penulis, sound | 0 render |
| 3 | **Kamera dan tokoh diam lebih sering:** target frame bergerak ≤ 15 % (sekarang 30–55 %). Tahan pose 0,5–1 s setelah aksi, kamera diam ≥40 % | sinematografer, animator | parameter; render penuh |
| 4 | **QA oklusi wajib:** tidak boleh ada frame dengan kamera tertutup badan/batang. Perbaiki P1 173,2–175,8 s dan P2 70,6–72,0 s | sinematografer, QA | `tools/ep2/qa.js`, ±10 menit CPU; render ulang ±150 frame |
| 5 | **Potongan 18–22/menit, shot minimal 0,8 s** (P1 dan P2 punya 12 dan 22 shot < 0,5 s) | editor, sinematografer | keyframe; render shot terkait |
| 6 | **Reaksi CU setelah punchline:** wajah datar/kaget dalam close-up, ditahan 1–2 s (contoh K 6f16 45,3 s, c3ca 106,1 s) | animator, sinematografer | ±50 frame per beat |
| 7 | **Headroom:** kepala jangan menyentuh tepi atas. Puncak subjek ≥ 8–14 % dari atas, maksimal 2 tokoh per shot dialog | sinematografer | keyframe |
| 8 | **Latar di atas kepala polos/lembut** (langit, dinding, DOF). Kurangi bambu/daun setinggi kepala; target ketajaman pita atas ≤ 0,45 × tengah | art director, sinematografer | DOF ada (±1,5 s/frame) |
| 9 | **Grading hangat:** warna dominan kuning-oren (Lab hue 60–90°), L dominan ≥140, ungu/biru hanya di bayangan | art director | 1 still uji, `_post2.js` |
| 10 | **Hook 0–4,5 s:** kalimat pertama berisi anomali, konflik, atau twist episode sebelumnya. Pola rantai: kalimat akhir Part N = kalimat awal Part N+1 (6 pasangan di K; P1→P2 sudah) | penulis | 0 |
| 11 | **Kartu judul 2 baris 0–1 s** (putih + kuning, kondensed tebal, y ±0,27). Ini **opsi**: hanya 8/22 video | editor caption | overlay, 0 render 3D |
| 12 | **Flashback = sepia/abu + vignette oval** (K c3ca 74 s, e1c8 40–56 s, b87 18 s) | editor, art | filter ffmpeg/post |
| 13 | **Caption:** huruf +10 % (setara 60 px), y 0,70. Selama jeda, caption **tetap tampil** sampai kalimat berikut | editor caption | `capover`/canvas, murah |
| 14 | **Kartu akhir:** "BERSAMBUNG…" + "Bagian N: <judul>" 3–4 s di atas frame terakhir yang digelapkan dan diburamkan. Kalimat akhir di shot **wide** | editor | murah |
| 15 | **Hold/freeze 0,4–0,7 s** 1–3 kali/menit pada wajah reaksi | animator | 0 |
| 16 | **Sentak benturan** (shake ±2–6 %, 0,15–0,35 s) pada kata aksi: pola 15/16, 2,4/menit. Bukan whip, tanpa woosh | sinematografer | `gjcam jolt` |
| 17 | **Ekspresi:** pakai katalog K (lihat resep komedi), satu-satunya tanda adalah tetes keringat + blush. Tanpa emoji atau tanda seru melayang | animator | 0 |
| 18 | **Latar bervariasi:** K ganti warna/latar besar (ΔE > 15 antar shot) tiap 3,7 s, 10/menit; kita 9–15/menit, jadi angkanya setara. Tetapi P2/P3 sebagian besar di satu hutan hijau (t), jadi sisipkan insert/kertas/peta/benda | penulis | aset |
| 19 | **Narator memimpin** (≥ 60 % kata, ganti pembicara ≤ 6/menit) | penulis | butuh keputusan Irav |
| 20 | Partikel suasana (hujan, debu, senter) hanya bila cerita menyebutnya (5+/22, bukan aturan) | art director | sprite deterministik |

## Butuh keputusan Irav
(a) Apakah naskah dibuat narator-sentris seperti K (83 % narator), atau ansambel tetap dipertahankan? (b) Kartu judul 0–1 s? (c) Menyisipkan jeda ke VO ep4 yang sudah jadi memerlukan re-timing semua scene sesudahnya, jadi saya sarankan diterapkan mulai ep5.

## Batas
- Headroom, ketajaman, dan subjek diukur dengan saliency spectral residual. Ini proksi, bukan deteksi tokoh, tetapi sudah dicocokkan dengan lembar.
- Deteksi caption heuristik: pada ep4 hanya mendeteksi 45 % frame, jadi angka caption ep4 dihitung dari kode `CAPS`.
- Pembicara K dari diarisasi Scribe (n 16).
- Potongan dikalibrasi terhadap `kamera/cuts_t`: recall 0,93–0,95, presisi 0,97–1,0, pada 3 video.
