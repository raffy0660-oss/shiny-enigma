# Brief analis · Penulis-storyboard (1 Des 2026)

Sumber: `_aggregate.json` dan `ana/*.json` (potongan + transkrip lama, 12 K + 8 E), `ANALISA_KAMERA.md`, ukuran audio baru (`analisa_ref/audio/RINGKASAN_AUDIO.md`). K = Kacaurus, E = Inggris.

## Aturan terukur dari referensi
1. **Tempo bicara K 2,2 kata/detik** (2,04…2,34, 5 video bertranskrip); E 3,7 (3,5…3,9). Untuk GajeLu pakai tempo K. Durasi K median 150 s (76…538), E 64 s.
2. **Bicara mulai di detik pertama.** 32/33 video unik sudah berisi bicara di jendela 0–2 s; hook adalah kalimat, bukan intro musik. Pengecualian: f8bf7f4e.
3. **Cerita dibawa dialog bergantian.** K: 17,5 shot per menit, potongan jatuh pada awal kata di 92 % kasus, dan hanya 30 % di akhir kalimat. Tulis baris pendek supaya tiap ±3 s ada pergantian pembicara atau reaksi.
4. **Jeda napas dalam naskah.** K punya 5,8 jeda VO ≥0,5 s per menit (jeda terpanjang median 1,5 s). Tandai jeda dalam naskah ("(jeda)") sebelum jawaban lucu.
5. **Penutup: jeda lalu satu kalimat.** 14/19 K punya jeda VO ≥0,8 s di 12 detik terakhir, contoh 8e754a24 85,6 s (2,9 s), a3bf889d 129,8 s (2,3 s), faf6bea0 73,6 s (2,0 s); lalu video berakhir dengan sekitar 0,4 s hening.
6. **Kata benda penting = insert.** K menampilkan benda tepat saat disebut (amplop, panci seblak), E lebih rapat ("pink" → contoh warna, "15" → stopwatch). Setiap benda yang disebut naskah harus punya shot sisipan di storyboard.
7. **Flashback/penjelasan pindah warna** (biru malam di K) dengan kamera mengikuti pelan.

## ep3 dibanding referensi
- Tempo 2,4 kata/detik (231 kata, 96,6 s): cocok dengan K (selisih +0,2).
- Jeda VO terpanjang hanya 0,34 s, jeda ≥0,5 s: 0 (K 5,8/menit). Narasi dan dialog menempel; tidak ada ruang napas sebelum punchline: "Tergantung..." di 42,1 s, 56,6 s, dan 73,4 s masing-masing hanya didahului jeda 0,20–0,22 s.
- Penutup: hard cut hitam setelah "bernyawa" (95,9–96,4 s) tanpa jeda sebelum kalimat terakhir. K biasanya memberi jeda 1–3 s sebelum kalimat penutup.
- Durasi 96,6 s, lebih dari target storyboard 60–90 s, tapi masih di bawah median K.

## Tiga perbaikan teratas
1. Di naskah ep4, tulis jeda 0,6–1,5 s sebelum setiap jawaban lucu dan 1–2 s sebelum kalimat penutup, lalu minta VO direkam dengan jeda itu (bukan disambung rapat).
2. Setiap kata benda yang disebut (gerobak, kertas alamat, HP) wajib punya shot sisipan pada detik kata itu di storyboard.
3. Untuk ep3: usulkan ke Irav jeda sekitar 0,8–1 s sebelum "Tergantung orangnya." yang ketiga (73,4 s, Pak Wowo) dan sebelum kalimat "sosok tidak bernyawa" (sekitar 94 s). Ini mengubah timing VO, jadi butuh keputusan.

## Belum diketahui
- Letak punchline per video referensi: transkrip per kata dari analisa lama tidak tersimpan di disk (hanya kata/detik). Butuh transkrip ulang (ElevenLabs Scribe) untuk mengukur jarak jeda→punchline.
- Struktur beat (hook, konflik, punchline, penutup) belum diukur per video.
- Kata per detik untuk 14 video K lain (yang tidak masuk `_aggregate.json`).

## Update 5 Des 2026 (v2, `resep-konteks-visual.md`)
- **KOREKSI v2 (24 video, 1.980 frasa, `resep-konteks-visual.md`):** frasa NARASI 99 % bergambar harfiah (101/102), dialog = wajah pembicara; total 70 % harfiah [CI 63–78 %] (lama 81 %, n 43). "Visual 0,17 s sebelum kata" tidak terbukti (sama dengan acak). Cut di awal frasa (p50 +0,03 s), hanya ±50 % frasa butuh cut; 20 cut/menit, shot 2,7 s; 2,19 kata/s. Insert kertas/HP/papan = 22 % visual harfiah.

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`)
- Beat jeda: K punya 2,6/menit jeda ≥0,7 s yang diakhiri potongan ke reaksi (21/22 video); ep4 0. Tulis `(jeda 0.9)` sebelum punchline, 2–3 kali per menit. Jeda terpanjang 1–2 s ditaruh di 70–95 % durasi (17/22).
- K memakai narator: 83 % kata, ganti pembicara 3,8/menit; ep4 26 % narator, 14–16 ganti/menit (keputusan Irav).
- Hook: anomali/konflik dalam ≤ 2 kalimat (22/22); rantai akhir→awal antar-Part (6 pasangan). Detail ada di `resep-cerita-retensi.md`.
