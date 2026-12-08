# Resep komedi & ekspresi (analis, 5 Des 2026)

Bukti: `analisa_ref/dalam/contoh/jeda_k6f162fc1.jpg`, `jeda_kc3ca6f3f.jpg`, `jeda_kf8bf7f4e.jpg`, `ekspresi_K_e1c8.jpg`, `ekspresi_K_1b9c.jpg`, `akhir_0..4.jpg`, `kamera/contoh/diam-lalu-kick_1.jpg`, dan data aksen kamera `kamera/_kejadian.json` yang dihubungkan dengan kata. Sekitar 300 frame K dilihat mata.

## Timing punchline (terukur)
| Ukuran | K | ep4 |
|---|---|---|
| Beat jeda ≥0,7 s yang diakhiri potongan | 2,6/menit (21/22 video) | 0 |
| Lama jeda beat | median 0,62–0,86 s; jeda terpanjang 1,15 s | ≤0,68 s (P1/P2) |
| Selama jeda | gambar dan caption kalimat sebelumnya **ditahan** (potongan di awal jeda 0 %) | — |
| Aksen kamera "diam lalu kick" | 11 kali di 7/16 video, median 0,03 s dari akhir kalimat, 82 % jatuh di jeda | — |
| Snap-zoom-in | 10 kali di 6/16, 60 % di jeda | — |
| Shake benturan | 15/16 video, 2,4/menit, pada kata aksi (bukan punchline) | sebagian |
| Hold/freeze ≥0,4 s | 1,6/menit | 0–0,6 |

Contoh yang dilihat:
- 6f16 45,3 s: jeda 0,8 s di papan tulis, lalu potong ke **CU senyum mata tertutup + blush** "SEKARANG GUE…".
- c3ca 106,1–108,6 s: jeda 2,6 s, lalu potong ke **CU kaget** (mata bulat, pupil kecil, mulut "o").
- c3ca 79,4 s: wajah datar setengah kelopak **ditahan sepanjang jeda**, lalu potong ke wide.
- f8bf 37,7 s: diam lalu **push-in cepat ke wajah datar** saat "LO BASAH SEMUA".

## Katalog ekspresi K (dilihat, bukan otomatis)
Wajah digambar sederhana: mata titik/oval, alis garis, mulut kecil, blush oval di pipi.
1. Netral: mata titik bulat, mulut kecil.
2. Kaget: mata bulat besar dengan pupil kecil, mulut "o"; kadang + blush (1b9c 5 s, e1c8 106 s).
3. Datar/sinis: kelopak setengah turun, mulut garis, blush (431f akhir, c3ca 79 s). Ini **ekspresi punchline paling sering** (t).
4. Senyum puas: mata tertutup melengkung + senyum + blush (6f16 45 s, 1b9c 35,8 s).
5. Cemas: alis miring ke atas di tengah + mulut bergelombang + **tetes keringat** (6f16 25 s, a3bf 125 s).
6. Sedih: alis turun di luar, mulut cemberut kecil (6f16 38 s).
7. Marah: alis menukik + tetes keringat (1b9c 62 s).
8. Tegas/serius: mata setengah, alis lurus.

**Tidak terlihat** di lembar mana pun: emoji/ikon melayang, tanda seru, urat marah, garis cepat, squash and stretch, atau efek kartun di wajah. Satu-satunya tanda adalah **tetes keringat** dan **blush**.

## Gestur & reaksi tokoh lain
- Reaksi ditampilkan sebagai **shot terpisah (CU) di akhir jeda**, bukan sebagai tokoh latar yang bereaksi di dalam shot yang sama (t, dari 12 jeda yang dilihat).
- Gestur K kecil: memegang benda (papan, HP, sarung), menunjuk, menyodorkan. Tidak ada pose besar ala anime.

## Lakukan / jangan
- **Lakukan:** setiap beat = setup → jeda 0,7–1,2 s (shot ditahan, tokoh diam, mulut tertutup) → potong ke CU reaksi (kaget atau datar). CU ditahan 1–1,5 s, boleh push-in 3–6 % pelan.
- **Lakukan:** pakai 8 ekspresi di atas; set Satria/Budi (`EXPR`) sudah punya padanannya: neutral, surprised/shocked, bored/annoyed, happy/laughing, embarrassed, sad, angry, serious. Tetes keringat hanya untuk cemas atau marah.
- **Lakukan:** hold pose 0,4–0,7 s pada wajah reaksi, 1–3 kali/menit.
- **Jangan:** reaksi kecil dari banyak tokoh sekaligus di satu frame ramai (ep4: 5–7 tokoh per frame, t).
- **Jangan:** whip atau woosh di punchline (Irav). Aksen cukup potongan + CU, atau push-in pendek tanpa suara.

## Parameter implementasi
- `setFace({expr:'shocked'})` mulai **0–2 frame setelah potongan** (bukan sebelum). Kedip ditahan selama 0,5 s pertama.
- Kamera CU reaksi: `face()` dengan jarak ×1,55, push-in 1,03–1,06 dalam 1–1,5 s, sineInOut.
- Tetes keringat: sprite kecil di pelipis, turun 3–5 % tinggi kepala dalam 0,6 s, lalu hilang.

## Belum diketahui
- Ekspresi per kata belum dihitung otomatis karena wajah voxel tidak terbaca detektor. Katalog di atas berasal dari ±300 frame di 6 video.
- Frekuensi gag di luar beat jeda (gag visual murni) belum dihitung.
