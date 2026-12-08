# Resep VFX & gaya kartun (analis, 5 Des 2026)

Data: `analisa_ref/dalam/vfx/*.json` (per frame: flash, beku, dip, gerak, duplikat), `kamera/_kejadian.json` (aksen kamera dari analisa sebelumnya), dan ±300 frame yang dilihat (`contoh/`).

## Angka
| Ukuran | K median (p10–p90), 22 video | ep4 P1 / P2 / P3 |
|---|---|---|
| Frame dengan perubahan > 3/255 (gerak apa pun) | **5,9 %** (2,9–16,6) | 30 / 55 / 36 % |
| Beda frame median / p90 | 0,47 / 2,1 | 1,7–3,6 / 7,5–14,9 |
| Gambar beku ≥ 0,4 s | 1,6/menit, 0,55 s | 0,3 / 0 / 0,6 |
| Flash putih ≤ 0,3 s | median 0 (ada di 10/22 video, < separuh = bukan aturan) | 0 / 0 / 0,3 |
| Dip ke putih penuh | 0 s (beberapa video sampai 4 s, transisi mimpi/flashback) | 0 |
| Flashback desaturasi/sepia ≥ 1,5 s | 18/22 video | 0 |
| Frame duplikat (animasi on twos) | 2,3 % | 0–1,8 % |
| Shake benturan (kamera) | 15/16 video, 2,4/menit | — |
| Snap-zoom / diam-lalu-kick | 6/16, 7/16 (bukan aturan) | — |
| Dissolve/fade | 9/16 video, 0,7/menit | 0 |

## Yang terlihat (t)
- **Efek suasana di dunia:** hujan (f8bf, 0ec5, b6fa, 1b9c, 61c4), cahaya senter berbentuk kerucut (219, 1b9c), mata bercahaya, riak genangan, uap dari panci. Ini partikel 3D, bukan overlay 2D.
- **Flashback:** sepia + vignette oval lembut (c3ca 74 s, e1c8 40–56 s) atau abu desaturasi (b87 18 s, e908 55–66 s). Masuk dan keluar dengan potong langsung.
- **Tidak terlihat:** squash and stretch, smear, speed lines, impact frame, freeze-frame komik, slow-mo, time-ramp, emoji pop. Gaya K adalah animasi tenang; lucunya datang dari timing + wajah + kamera (t).
- **Insert benda:** CU layar penuh 1,3–4 s, kamera diam atau push-in pelan, plus satu aksi tangan (lihat `resep-konteks-visual.md`).
- **Kartu akhir:** frame terakhir diburamkan dan digelapkan, lalu teks ditumpuk.

## Lakukan / jangan
- **Lakukan:** turunkan gerak total sampai frame bergerak ≤ 15 %. Kamera diam saat dialog; tokoh hanya bergerak saat ada aksi (stroke 0,27 s lalu hold, lihat `resep-gerak-karakter.md`).
- **Lakukan:** 1–3 hold 0,4–0,7 s per menit pada wajah reaksi.
- **Lakukan:** flashback = filter sepia/desaturasi + vignette oval di post, potong langsung keluar-masuk.
- **Lakukan:** partikel suasana hanya bila disebut cerita (hujan, debu, asap), deterministik terhadap t.
- **Jangan:** speed lines, smear, flash beruntun, whip, woosh (Irav + K tidak memakainya).
- **Jangan:** idle wobble terus-menerus. Itu penyebab utama 30–55 % frame bergerak (t).

## Parameter
- Flashback (ffmpeg, per segmen): `colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131,eq=saturation=0.6,vignette=PI/4`.
- Hold: di `poseAt`, tahan pose t0 selama 0,5 s setelah kata punchline (mulut tertutup, kedip dimatikan).
- Kartu akhir: `gblur=sigma=12,eq=brightness=-0.25` pada frame terakhir + teks.
- Cek: `python3 -I scripts/ukur_dalam_frame.py <mp4> <id>` lalu `ukur_dalam_analisa.py`; lihat `vfx/<id>.json` → `frac_frame_bergerak_D3`.

## Belum diketahui
- Ambang "bergerak" (beda > 3/255 pada 90x160) ikut menghitung gerak tokoh kecil. Pada ep4 angkanya mungkin sedikit naik karena detail voxel (t), tetapi selisih 5× tetap jauh di luar derau.
- Flash dan dip hanya dihitung otomatis; sebabnya (petir, transisi) belum dicek satu per satu.
