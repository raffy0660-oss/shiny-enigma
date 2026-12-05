# Brief analis · Editor caption (1 Des 2026)

Sumber: `ANALISA_KACAURUS.md` §6 (teks), `ANALISA_KAMERA.md` (potongan vs kata), `_aggregate.json`, kode caption ep3 (`web/ep3_all.html` baris 267–359), ukuran audio baru. K = Kacaurus, E = Inggris. Aturan Irav menang: narasi putih tanpa label, dialog berwarna sesuai pakaian, teks WhatsApp putih, tanpa watermark.

## Aturan terukur dari referensi
1. **Gaya:** font kondensed tebal kapital (mirip Oswald/Bebas), putih dengan bayangan lembut, tengah-bawah, 2–3 kata per tampilan (K, semua video).
2. **Tempo teks mengikuti tempo bicara:** K 2,2 kata/detik, jadi 2–3 kata bertahan sekitar 1–1,4 s. E 3,7 kata/detik (teks berganti tiap 0,5–0,8 s, terlalu cepat untuk GajeLu).
3. **Potongan gambar jatuh pada awal kata di 92 % kasus K** (E 92 %), dan 30 % di akhir kalimat. Pergantian caption sebaiknya ikut titik yang sama supaya teks dan gambar berganti bersamaan.
4. **Jeda bicara K (5,8 per menit, ≥0,5 s):** caption hilang di jeda yang panjang (>0,6 s) lalu muncul lagi bersama kata berikutnya.
5. **Insert 2D** (layar HP, kertas tulisan tangan, peta) sebagai cutaway penjelas; saat insert berisi tulisan, caption VO tidak ditumpuk di atasnya.
6. **Label nama berwarna** ada di referensi (K: "KAK SARI", "ABAH"); Irav: label hanya untuk dialog, narasi tanpa label.

## ep3 dibanding referensi (dari kode, belum dari render)
- Sesuai: maksimal 3 kata, putus di tanda baca atau jeda >0,6 s, narasi `#ffffff`, dialog berwarna (`COL`), label nama hanya untuk dialog, caption dimatikan saat layar penuh WhatsApp (17,5–30,6 s dan 65,7–67,5 s), posisi tengah 0,76 tinggi layar, font O 700 dengan bayangan.
- Selisih 1: **watermark "GajeLu" kiri atas** digambar di setiap frame (`watermark()`), padahal buku pegangan: tanpa watermark. Butuh keputusan Irav.
- Selisih 2: warna Adit `#c3c6cc` (abu muda) hampir sama dengan putih narasi; penonton bisa mengira dialog Adit adalah narasi.
- Selisih 3: `EP3_ANALISA.md` poin 8 masih menulis "caption putih semua"; kode sudah berwarna per pakaian (keputusan Irav 1 Des). Dokumen perlu disamakan.

## Tiga perbaikan teratas
1. Pastikan keputusan watermark (buang atau pertahankan) sebelum encode final ep3.
2. Bedakan Adit dari narasi: warna pakaian yang lebih jenuh atau kontur tipis berwarna, lalu uji di latar terang (teras siang) dan gelap (lorong 88–96 s).
3. Setelah render, cek tiap pergantian caption terhadap kata VO (`audio3/ep3_words.json`) dan pastikan tidak ada caption di luar area aman 9:16 atau menutup wajah.

## Belum diketahui
- Ukuran font, jarak dari bawah, dan lama tampil caption referensi dalam angka (belum diukur per frame; butuh OCR atau deteksi teks pada frame, pekerjaan berat yang ditunda sampai render selesai).
- Apakah K menyembunyikan caption saat insert 2D: diamati, belum dihitung.

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`) (menjawab "belum diketahui" di atas)
- Caption K terukur: tinggi huruf 59,5 px pada 1920 (22/22 sama), y 0,70, lebar 0,43, 60 tampilan/menit, 2 kata, muncul ±0,01 s dari kata, **tetap tampil saat jeda**. Kita: 53,8 px, y 0,755. Ubah ke `size 58*(W/720)`, `cy 0.70H`.
- Kartu judul 0–1 s (8/22, opsi), kartu akhir "BERSAMBUNG… / Bagian N: judul" (6+ video). Flashback = sepia/abu + vignette (18/22). Detail: `resep-teks-grafis.md`.
