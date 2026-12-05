# Brief analis · Art director 3D (1 Des 2026)

Sumber: `ANALISA_KACAURUS.md` (warna dan material dari semua frame 34 video), `BUKU_PEGANGAN_STAF.md`, uji `scripts/ukur_video.py` pada Kacaurus 431f05b1, `EP3_ANALISA.md`. K = Kacaurus, E = Inggris.

## Aturan terukur dari referensi
1. **Palet pastel hangat:** saturasi rata-rata K 80 (E 119), suhu R−B +28,6 (E −4,3). Target GajeLu saturasi 80–105 ("oren santai", Irav), jadi warna properti tidak boleh oren menyala.
2. **Tidak ada hitam mati:** titik tergelap luma 0,11–0,25 (uji 431f05b1: median p1 0,19, terendah 0,07). Material gelap (jas hitam Pak Amba, rambut) tetap harus terbaca dengan albedo sekitar 0,08–0,12, bukan 0.
3. **Highlight jarang mentok:** p98 luma 0,66–0,82 (431f05b1: 0,68). Hindari material putih murni dan kilap; roughness tinggi, tanpa metal.
4. **Material sederhana:** warna polos, tekstur minim (batik, sarung kotak-kotak, ubin bermotif), AO kuat di sambungan, outline gelap tipis samar.
5. **Ruang padat properti** (gaya E): benda sehari-hari dan tanda pemakaian; satu benda utama per shot terbaca jelas di layar vertikal.
6. **Kata = benda:** setiap benda yang disebut di VO punya model yang jelas (K: amplop, panci seblak; E: kaleng cat, stopwatch).
7. **Suasana dingin pakai warna, bukan gelap:** malam/takut seluruh adegan biru-ungu dengan satu sumber hangat; bayangan luar `#433A50`/`#4A3F56`, dalam `#453111`.

## ep3 dibanding referensi
- Aset ep3 lengkap sesuai daftar (teras, gerobak "BAKSO PAK AMBA", kertas alamat, rumah dan interior Pak Amba, UI WhatsApp). Angka warna render belum diukur (render belum selesai).
- Model Irav dikurangi ke sekitar 140 ribu segitiga (sesuai anggaran).
- Risiko terhadap aturan 2: jas hitam Pak Amba dan lorong redup 87–96 s dapat menghasilkan area hitam mati.
- Risiko terhadap aturan 1: tenda belang gerobak dan bendera kuning dapat melewati saturasi 105.
- qaScan lama: Adit menembus sesuatu di s01 13,25–13,75 s, Satria menembus node Tripo di s03 32,75 s.

## Tiga perbaikan teratas
1. Setelah render, ukur shot lorong (87–96 s) dan gerobak (52–65 s) dengan `ukur_video.py`; titik tergelap tidak boleh di bawah 0,11, saturasi tidak di atas 105.
2. Beri jas hitam dan rambut gelap albedo minimal sekitar 0,08 dan sedikit rim, supaya siluet terbaca tanpa hitam mati.
3. Perbaiki dua tembusan qaScan (s01 13,25 s, s03 32,75 s) bersama animator.

## Belum diketahui
- Warna bayangan dan rim yang terukur per video (baru pengamatan): rencana fase 2 setelah render selesai.
- Kepadatan properti per shot (jumlah benda) belum pernah diukur.
- Apakah nama gerobak "BAKSO PAK AMBA" dan nama grup WA sudah disetujui Irav.

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`)
- Palet: warna dominan K kuning-oren (Lab hue 60–90°) dengan L 147; ep4 L 104–122 dan dominan biru/ungu/magenta ikut muncul. Geser ke oren, L +15–25, rentang L ≥ 125.
- Latar setinggi kepala polos/lembut (dinding, langit); kepadatan tepi P2/P3 +30 % di atas K. Detail: `resep-komposisi-visual.md`.
