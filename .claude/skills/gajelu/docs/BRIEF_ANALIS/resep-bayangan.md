# Resep bayangan (analis, 5 Des 2026)

Sumber: 105 frame (1 per 15 s) dari 8 video unik `ref_video/v2/` (96 frame 3D dipakai) vs 71 frame ep4 (p1–p3 final, 1 per 8 s). Semua diukur di 540x960; px ditulis untuk 1080.
Alat: `scripts/ukur_bayangan.py` (`tepi`, `kontak`, `garis`, `ringkas`). Data: `analisa_ref/bayangan/tepi_*.json`, `kontak.json`, `garis_*.json`, `_agregat.json`, titik kaki manual `titik_kaki.json`. Bukti: `analisa_ref/bayangan/contoh_bayangan_k_vs_ep4.jpg`.
Resep cahaya lama (`resep-cahaya-ep4.md`: wajah lit:shadow linear 1,86, pengisi ±50 %) tetap berlaku; dokumen ini hanya bayangan.

## 1. Fakta terukur
| Ukuran | Kacaurus | ep4 | Arti |
|---|---|---|---|
| Tepi bayangan (penumbra 10→90 %) p25/p50/p75 | 3,5 / **6,0** / 11,8 px | 3,2 / 4,7 / 11,8 px | Kacaurus sedikit lebih lunak; di tanah 6,6 vs 4,6 px |
| Tepi sangat tajam (≤ 2 px) | 5 % | 2 % | keduanya tidak tajam |
| Rasio lit:shadow di tepi (linear) p50 | **1,78** [1,47..2,63] | 1,80 | kegelapan bayangan jatuh SAMA |
| Warna sisi bayangan / sisi terang | `#63605f` / `#938381` | `#4c3e40` / `#675554` | kita lebih gelap dan merah-ungu |
| Tint bayangan ÷ terang (R,G,B) | **0,83 / 1,00 / 0,99** (dingin netral, merah turun) | 0,91 / 0,91 / 1,00 (hijau turun = magenta) | penyebab bayangan ungu kita |
| Saturasi sisi bayangan | 0,04 (terang 0,12) | 0,18 | bayangan K hampir abu |
| Bayangan kontak di bawah kaki: kegelapan (Y tanah / Y kontak), titik valid | **3,9** (n 9) | **1,9** (n 15) | kontak K 2x lebih pekat |
| Lebar setengah kontak | 18 px | 14 px | sempit, menempel di sol |
| Warna kontak | coklat tua hue 36°, sat 0,38 (`#3a2b0e`…`#694216`) | ungu hue 275°, sat 0,25 (`#382837`…`#4a4656`) | kontak K = warna tanah digelapkan |
| Garis gelap tipis (outline) per tepi kuat | 5,5 % | 4,5 % | **tidak ada outline tinta** di Kacaurus |

Dilihat sendiri (contoh_bayangan): bayangan jatuh Kacaurus berupa bentuk besar sederhana (tokoh, motor, pagar) yang terbaca jelas di aspal, tepi lunak tetapi berbentuk; ada pita gelap tipis tepat di bawah sol. Lantai keramik dalam ruangan memantulkan tokoh. Di ep4, bayangan di batu/rumput pecah menjadi bercak daun, bayangan di bawah kaki samar dan keunguan, sehingga tokoh terlihat melayang. Tepi tangan Kacaurus diberi garis terang tipis (rim), bukan outline hitam.

## 2. Parameter three.js (nilai awal, uji dengan still dulu)
| # | Bagian | Nilai |
|---|---|---|
| 1 | Bayangan kontak | per kaki: decal/plane `MeshBasicMaterial` tekstur radial, warna = **albedo tanah × 0,30** (aspal ≈ `#2e2414`, rumput ≈ `#24301a`), opacity **0,65**, jari-jari **0,10–0,12 m**, falloff `smoothstep(1, 0,35, r)`; plus blob badan r 0,35 m opacity 0,25. JANGAN `ShadowMaterial` dengan warna ungu |
| 2 | Bayangan matahari | `renderer.shadowMap.type = PCFShadowMap`, `shadow.radius = 3` (VSM gagal di llvmpipe), `mapSize 2048` dengan frustum dipusatkan pada aktor (`focus()`), lebar frustum ≤ 12 m supaya 1 texel ≤ 6 mm; `bias -0.0004`, `normalBias 0.02`. Target penumbra 5–8 px di tanah |
| 3 | Bayangan daun | di area 3 m sekitar pembicara: kurangi daun yang memberi bayangan (castShadow off pada semak kecil) supaya bayangan jatuh tokoh terbaca sebagai bentuk utuh |
| 4 | Warna pengisi bayangan | hemisphere sky **`#e4f2f2`** (dingin netral, G = B > R), bukan lavender; tint target bayangan ÷ terang = **0,83 / 1,0 / 1,0**; di grade, pengali bayangan `vec3(.92,1.0,1.0)` dan **jangan menurunkan G** |
| 5 | Saturasi bayangan tanah | ≤ 0,08 (abu hangat); ep4 0,18 terlalu ungu |
| 6 | Kegelapan | biarkan rasio lit:shadow 1,6–2,0 (sudah sama); turunkan kabut ungu yang menggelapkan bayangan ke `#4c3e40` |
| 7 | Rim | garis tepi terang tipis di tangan/kepala (fresnel 0,15, warna `#ffe6cc`), tanpa outline gelap |
| 8 | Indoor | lantai keramik roughness 0,25 + pantulan samar (envMap) agar tokoh punya "jangkar" |

## 3. Tiga prioritas
1. Bayangan kontak per kaki yang pekat (kegelapan 3,5–4) dan berwarna tanah.
2. Tint bayangan dari ungu ke dingin-netral (G tidak turun).
3. Bayangan jatuh tokoh dibiarkan terbaca (kurangi bercak daun di sekitar pembicara).

## 4. Belum pasti
- Titik kaki ditandai manual (n 9 valid K, 15 ep4), jadi kontak hanya indikatif; 9 titik K < 1 (meleset) dibuang.
- Detektor tepi ikut menghitung terminator bayangan-diri dan tepi benda berwarna sama; diterapkan sama ke kedua set.
- Banyak frame Kacaurus v2 adalah malam/hujan (biru); AO di lipatan belum diukur terpisah.
