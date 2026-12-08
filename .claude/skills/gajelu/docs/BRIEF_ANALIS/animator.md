# Brief analis · Animator (1 Des 2026)

Sumber: `ANALISA_KACAURUS.md` §4 (wajah), `ANALISA_KAMERA.md` (akting, potongan), `_aggregate.json`, ukuran audio baru, kode wajah ep3 (`web/ep3_all.html` fungsi `face`), `CATATAN_PERBAIKAN.md`. K = Kacaurus.

## Aturan terukur dari referensi
1. **Tempo akting = tempo bicara K 2,2 kata/detik:** satu gerak mikro kepala per kata (sekitar tiap 0,45 s) ditambah denyut suku kata (proksi audio: 3,8 denyut per detik bicara).
2. **Potongan pada awal kata (92 % K):** pose baru harus sudah terbaca di frame pertama shot; jangan memulai antisipasi di frame potongan.
3. **Mulut diam saat narasi** (aturan GajeLu). Narasi = jendela tanpa dialog; di ep3 tabelnya ada di `EP3_ANALISA.md`.
4. **Jeda bicara K 5,8 per menit (≥0,5 s):** di jeda itu karakter bereaksi (melirik, menahan senyum), bukan beku. Jeda terpanjang median 1,5 s.
5. **Reaksi = close-up wajah.** Pertanyaan → wajah penanya, jawaban → wajah penjawab, setiap ±3 s (K median shot 3,0 s).
6. **Wajah:** mata oval hitam dengan titik putih, kelopak setengah turun, alis tipis, blush pink besar, mulut garis kecil; ekspresi berganti per kata (smirk → nyengir → kaget).
7. **Tidak sadis** (Irav): reaksi terhadap mayat/sosok tergantung (92–96 s) cukup kaget dan mundur, tanpa detail tubuh.

## ep3 dibanding referensi
- Sesuai: mulut hanya bergerak pada baris pembicara itu sendiri (`talking`), tidak pernah saat NARASI; kedip tiap sekitar 3,1 s; gerak kepala mikro per kata (`speakHead`).
- Selisih: VO ep3 hampir tanpa jeda (jeda terpanjang 0,34 s), jadi hampir tidak ada ruang untuk reaksi diam sebelum punchline. Reaksi harus dimainkan di bawah kalimat berikutnya.
- Masalah lama: close-up menampilkan punggung/topi; qaScan s01 13,25–13,75 s (Adit menembus), s03 32,75 s (Satria menembus node Tripo).
- Kedip berkala tetap 3,1 s untuk semua (hanya digeser per karakter): risiko terlihat mekanis (tafsiran).

## Tiga perbaikan teratas
1. Di setiap close-up, putar karakter sampai wajah menghadap kamera minimal 3/4; cek di frame sampel.
2. Tambahkan reaksi pendek (0,3–0,6 s: lirikan, alis naik) pada pendengar tepat setelah setiap "Tergantung..." (42,1 s, 56,6 s, 73,4 s).
3. Acak interval kedip 2,5–4,5 s dan tambahkan kedip saat kepala menoleh.

## Belum diketahui
- Frekuensi gerak kepala/tangan per detik di referensi belum diukur (butuh pelacakan wajah per frame, berat, ditunda sampai render selesai).
- Berapa kali ekspresi berganti per kalimat di K (diamati, belum dihitung).

## Update 5 Des 2026 (9 video v2, `resep-gerak-karakter.md`)
- ~~3,7 % vs 32–39 % layar bergerak; kontak 3,9 vs 1,9~~ **KOREKSI (v2 n=24, lihat `resep-gerak-karakter.md` bagian 0):** angka lama tercampur paralaks kamera dan sampel kaki manual. Saat kamera diam: bagian karakter bergerak K 1,7 % p50, ep4 p1 1,3 %, **p3 16 %**; karakter diam total K 43 %, p3 21 %. Close-up K 1,9 % / p90 11 %, kita 6–18 % / 44–55 %.
- Gerak per kata K hampir nol (n 1.234 kata, amplitudo 0,9 %): 1 gestur di awal frasa lalu hold 0,1–0,25 s. Turunkan denyut kepala per kata/suku kata di CU ke ≤ 1/3.
- Kecepatan tokoh kita sudah setara K (0,12–0,14 H/s p50). Jalan K 1,5 Hz, bobbing 0,5 % tinggi (p1 2,9 Hz terlalu cepat). Wajah K ganti ekspresi ±7/menit, kedip ±2/menit (proksi); p1 ±34 perubahan/menit.
- Kontak kaki: K TIDAK lebih pekat (1,34 vs kita 1,91); yang salah warna ungu di bawah kaki (G 0,52 vs K 0,83), lihat `resep-bayangan.md`.

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`)
- Frame bergerak: K 5,9 %, ep4 30–55 %. Hilangkan idle wobble; tahan pose 0,4–0,7 s 1–3 kali/menit pada wajah reaksi.
- Reaksi = CU terpisah setelah jeda; pakai 8 ekspresi K (datar setengah kelopak + blush paling sering), tanda hanya tetes keringat. Detail: `resep-komedi-ekspresi.md`, `resep-vfx-kartun.md`.
