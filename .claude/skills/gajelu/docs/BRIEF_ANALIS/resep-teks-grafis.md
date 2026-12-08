# Resep teks & grafis (analis, 5 Des 2026)

Data: `analisa_ref/dalam/teks/*.json` (deteksi baris teks per frame dengan komponen setinggi huruf yang sejajar). Bukti: `contoh/zoom_judul_K_0ec5_0s.jpg`, `zoom_caption_ep4p2_82s.jpg`, `hook_*.jpg`, `akhir_*.jpg`. Angka caption ep4 dihitung dari logika `CAPS` (`web/_ep4_b.js`), karena deteksi otomatis pada render kita hanya menangkap ±45 % frame (huruf lebih kecil di atas latar ramai).

## Angka caption
| Ukuran | K (22 video) | ep4 |
|---|---|---|
| Posisi pusat baris (fraksi tinggi) | **0,70** (0,70–0,72) | 0,755 |
| Tinggi huruf kapital | **59,5 px** pada 1920 (konstan di 22/22) | 53,8 px (−10 %) |
| Lebar teks | 0,43 lebar layar | 0,46–0,50 |
| Tampilan per menit | 60 (55–63) | 62–66 |
| Kata per tampilan | 2 (1–3) | 2–3 (1–3) |
| Lama tampilan | 0,9 s (0,46–1,52) | 0,86–0,96 s |
| Muncul vs awal kata | −0,013 s (seketika, tanpa animasi masuk yang terlihat) | +0,03 s, pop 1,1 → 1 selama 0,1 s |
| Caption tampil (fraksi waktu) | 0,81, juga **selama jeda** | ±0,97 (jedanya sedikit) |
| Teks berwarna (dialog) | 16 % waktu caption | 41–56 % |

## Gaya (dilihat)
- Caption: kondensed tebal kapital (mirip Oswald 700), putih, bayangan lembut tanpa outline tebal. Dialog diberi warna terang per tokoh (biru muda Nadia, kuning Dimas, pink Mamah) dengan **label pil kecil** di atasnya.
- **Kartu judul** (8/22): 2 baris di y ±0,25–0,30, baris 1 putih, baris 2 kuning (±#ffd84a) atau oren, kondensed tebal, outline gelap tipis. Hanya tampil 0–1,0 s, lalu caption pertama mengambil alih.
- **Kartu akhir:** "BERSAMBUNG…" kuning + "Bagian N: <judul>" putih kecil, atau "TAMAT" + "SERI NN · JUDUL", logo KACAURUS kecil di bawah, di atas frame terakhir yang gelap dan buram, ±3–4 s.
- **Grafis di dunia, bukan overlay:** papan tulis tulisan tangan (6f16, e1c8), layar HP berupa chat, panggilan masuk, atau live streaming (c3ca 68 s, a830 99 s, faf6 3 s), buku kas (b87 5 s), kertas ulangan dengan tulisan merah (77b2 124 s), dan **badge nama di seragam** ("DIMAS", "RAKA"). Badge nama ini berfungsi sebagai pengenal tokoh tanpa lower third (t).
- Tidak ditemukan: emoji, stiker, panah, atau lingkaran sorot overlay di ±300 frame yang dilihat. Watermark handle kecil (@kacaurus) ada di kiri atas.

## Lakukan / jangan
- **Lakukan:** tinggi huruf caption ±60 px (font O 700 ±82 px pada lebar 1080), pusat y = 0,70 H. Jaga lebar ≤ 0,45 W dengan memecah kata lebih awal.
- **Lakukan:** saat jeda beat, caption kalimat sebelumnya tetap tampil sampai kata berikut muncul (K). Ubah `t1` di `CAPS`: `nx.t0` jika jeda < 2,0 s.
- **Lakukan:** benda bertulisan dibuat sebagai prop 3D bertekstur kanvas (papan, HP, kertas), dengan close-up 1,3–4 s.
- **Opsi (butuh Irav):** kartu judul 0–1 s dan judul Part berikut di kartu akhir.
- **Jangan:** stiker/emoji/panah overlay; K tidak memakainya. Untuk dialog, Irav sudah menetapkan warna sesuai pakaian (tetap).

## Parameter
- `caption()`: `size = 58*(W/720)` (sekarang 52/44), `cy = H*0.70` (sekarang 0,76). Pop 0,1 s boleh tetap karena halus, tetapi K tidak memakai animasi masuk.
- Kartu judul: `700 ${0.105*W}px O`, baris 2 `#ffd84a`, shadow 0,2 em, y 0,27 H, tampil 0–1,0 s, hilang (cut) bersama caption pertama.

## Belum diketahui
- Ukuran pil label K vs kita belum diukur (terlalu kecil untuk detektor).
- Font K dikenali dari bentuk huruf (kondensed, mirip Oswald), belum dipastikan.
