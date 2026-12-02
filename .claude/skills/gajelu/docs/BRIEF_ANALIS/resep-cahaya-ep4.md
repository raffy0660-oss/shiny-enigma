# Resep cahaya ep4 "Berburu Harta Karun" (analis, 2 Des 2026)

Sumber: 200 frame dari 20 video Kacaurus (K). Setelah duplikat 86e02a8a dan layar 2D dibuang: **176 frame 3D dari 19 video**. Ep3 versi terbaru: 48 frame, **40 frame 3D**. Kotak karakter manual: 17 frame K dari 15 video, 10 sampel ep3.
Alat: `scripts/ukur_cahaya.py`, `ukur_bayangan_karakter.py`, `ringkas_cahaya.py`. Data dan gambar ada di `analisa_ref/cahaya_ep4/`; lihat `contact_bayangan_k_vs_ep3.jpg` dan `histogram_L_S.png`. Ep3 BUKAN acuan (keputusan Irav no. 12).
Luma memakai BT.601 sRGB 0–1, saturasi memakai HSV 0–1. Angka ditulis sebagai median [p25..p75]. "N/19" berarti jumlah video K yang memenuhi.

## 1. Apa yang membuat ep3 "over" (fakta terukur)
| Ukuran | K | ep3 | Arti |
|---|---|---|---|
| Lantai p2 | **0,21** [0,19..0,24], 18/19 di 0,17–0,26 | **0,31** | Seluruh gambar terangkat seperti susu. Piksel L < 0,25: K 8,6 %, ep3 **0,1 %** |
| Kulit sisi terang (L) | **0,59** `#b98e5c` | **0,72** `#d8af8d` | Karakter ep3 terlalu terang dan pucat |
| Kain sisi terang (L) | 0,59 `#a59292` | **0,82** `#dbcfca` | Kemeja putih ep3 meledak dan ber-glow |
| Kontras wajah lit:shadow (linear) | **1,86** (sRGB 1,32) | 3,69 (sRGB 1,79) | Bayangan karakter K terang dan lembut |
| Porsi cahaya pengisi di bayangan | 44–55 % dari lit | 24–27 % | K: bayangan = terkena cahaya, bukan gelap |
| Warna bayangan kulit | `#9a6b47` (hue 28, sat 0,53, sama dengan lit) | `#815b60` (hue 351, sat 0,28) | Bayangan ep3 jadi **magenta pucat** |
| Kulit tepat di bawah rambut | `#b0764d` vs lit `#c18857` (rasio 1,3) | `#815a60` vs `#d7a985` (rasio 3,4) | Lihat crop 2x di contact sheet |
| Tint cahaya bayangan (rasio per kanal) | kulit `#fef5ff`, kain netral `#fffefd` | kulit `#dcc1ff`, kain `#ffb2d1` | Kanal hijau ep3 turun paling banyak (0,18–0,24), sehingga hasilnya ungu-pink, bukan biru |
| Saturasi highlight hangat (hue 15–45°, L ≥ 0,55) | S 0,365, S > 0,6 hanya **0,07 %** px (14/19 < 1 %) | S 0,43, S > 0,6 **1,19 %** | Oranye ep3 menyilaukan |
| Piksel terang dan jenuh (L > 0,7, S > 0,5) | 0,002 % (15/19 < 0,1 %) | 0,14 % | |
| Piksel S > 0,5 (seluruh frame) | 20 % | 8 % | Saturasi K tinggal di nada tengah dan bayangan (chroma bayangan K 41 vs ep3 28) |
| Glow: sisa luma pada jarak 20 px dari highlight | 0,59 (16/19 < 0,75) | 0,84 | Lebar glow 50 %: K **14 px**, ep3 28 px (px pada 1080) |
| Rim (tepi tipis terang) | **1,31 %** px, `#cab9aa` (17/19 < 1,6 %) | 1,88 % | Kain glossy dan fresnel menambah tepi |
| Kecerahan / kontras / sat / R−B | 128 / 119 / 81 / +34 | 132 / 109 / 67 / +27 | p98 K 0,77, ep3 0,79; clipped keduanya ±0,1 %, jadi bukan masalah |

Kesimpulan: rata-rata kecerahan ep3 tidak salah. Yang salah adalah (1) lantai hitam terangkat, (2) karakter terlalu terang dan glossy, (3) glow terlalu lebar, (4) bayangan gelap tapi magenta, dan (5) saturasi diletakkan di highlight oranye, bukan di nada tengah.

**Tentang "bayangan = cahaya biru" (jujur dari angka):** bayangan biru mutlak (B > R) hanya ada di 3/19 video (c373d940 malam, f8bf7f4e hujan, sebagian 219418f5). Bayangan biru mutlak bukan aturan. Polanya yang konsisten: bayangan K diterangi cahaya pengisi yang kuat (sekitar 50 % dari sisi terang) dengan warna netral sampai sedikit dingin (kulit b* −3,7, B/R 1,07; kemeja dan sweater abu di bayangan menjadi biru-abu `#6d686e`). Hue dan saturasi tetap sama, sehingga bayangan terlihat seperti diterangi cahaya, bukan tertutup gelap. *Tafsiran:* kesan "biru" muncul karena bayangan netral-dingin yang terang ini berdampingan dengan key oranye, dan sesekali karena rim biru (faf6bea0 11,2 s; 562d1202 19,4 s).

## 2. Target ep4 (QA: ukur dengan `ukur_cahaya.py` + `ukur_bayangan_karakter.py`)
- p2 **0,17–0,25**, p50 0,50–0,58, p98 **0,70–0,82**, p99 ≤ 0,85, clipped ≤ 0,3 %.
- Kulit terang L **0,55–0,64** (hex sekitar `#b98e5c`); kain putih terang ≤ 0,70.
- Bayangan karakter: rasio lit:shadow linear **1,6–2,3** (sRGB 1,25–1,5). Hue bayangan kulit sama dengan lit (±8°), sat bayangan ≥ 0,85 × sat lit. Untuk bahan netral, **G ≥ R** dan B > R (biru, bukan magenta). Hex bayangan kain netral target `#6d6c78`, bayangan kulit `#9a6b4f`.
- Highlight hangat: S rata-rata ≤ **0,40**, piksel S > 0,6 ≤ **0,5 %**, L p99 ≤ 0,80; terang-jenuh (L > 0,7 & S > 0,5) ≤ 0,05 %.
- Glow: lebar 50 % **≤ 16 px** pada 1080, sisa pada 20 px ≤ 0,6. Rim ≤ 1,5 % px.
- Global: kecerahan 118–138, kontras 105–135, saturasi 75–95, R−B +20…+40.

## 3. Nilai awal pipeline (ubah di file scene ep4, BUKAN ep3)
Grade (`_ep3_a.js` sebagai pola, di salinan ep4):
| Param | ep3 | **ep4 awal** | Alasan |
|---|---|---|---|
| lift hitam `vec3(.09,.078,.11)` | | **`vec3(.04,.045,.065)`** | Model ACES (numpy): lantai 0,252 → 0,147. Scene menambah +0,06, jadi p2 ≈ 0,21. Sedikit biru, G > R |
| top `vec3(.81,.80,.785)` | | `vec3(.84,.83,.81)` | p98 tetap di sekitar 0,78 |
| `ex` | 0,8 | **0,74** | Kulit terang 0,72 → sekitar 0,6 |
| lavender shadows `c*vec3(.9,.9,1.12)`, bobot `.7` | | **`c*vec3(.95,1.0,1.07)`, bobot `.35`** | Hijau tidak boleh turun (penyebab magenta) |
| `sk` (boost saturasi rata) | 0,55 | **0,45**, dikali `1. - smoothstep(.5,.85,l)*.8` | Saturasi di nada tengah dan bayangan, tidak di highlight |
| `hk` / `hs` | 0,6 / 1,0 | **0,72 / 0,8** | Mengurangi tumpukan piksel pucat di L 0,75–0,78 |
| `bs` / radius / `bt` | 0,14 / 0,65 / 0,92 | **0,07 / 0,3 / 1,0** | Glow 28 → ≤ 16 px |
| `rk` (rim fresnel hangat) | 0,4 | **0,15**, `rimColor` `#ffe2c2` → **`#c9d4ff`** | Rim 1,88 → ≤ 1,5 %, rim dingin tipis |
| `ri` (rim directional `#a9b4ff`) | 0,8 | **0,5** | Rim biru hanya aksen (K: 20 % frame) |
| `cb` / `cr` (emissive "pantulan biru") | 4 / 3 | **1,2 / 0,5**, tint `vec3(.42,.55,1.)` → **`vec3(.70,.80,1.)`** | Emissive × albedo oranye menghasilkan pink. Pengisi sebaiknya datang dari cahaya, bukan emissive |
| Material kain | rough 0,42, envMap 1,3 | **rough 0,75, envMap 0,5** | K matte; kemeja ep3 meledak 0,82 |
| Hemisphere (pengisi bayangan) | ground `#a8927a` | **sky `#b8c6ff`**, ground `#a8927a`, intensitas dinaikkan sampai porsi pengisi ≈ 0,5 | Inilah "cahaya biru": bayangan diterangi, tint pengisi K `#fef5ff`…`#f0f2ff` |
| Matahari | `#ffe2c2` ×1 | `#ffd9b0`, `sun` **0,85** | Key oranye lembut, porsi key ≈ 0,5 |
| Kabut | `#ebdcc8` | `#dcd6d8`, sedikit lebih tipis | Kabut hangat ikut mengangkat lantai |

Cara uji: render 6 still (adegan seperti `out/check_relight`) memakai `?ex=&bs=&bt=&rk=&cb=&cr=&sk=&hk=&hs=`, ukur, lalu ulangi sampai tabel §2 lolos. Jangan langsung render full.

## 4. Tiga prioritas
1. Turunkan lift hitam dan `ex`, buat kain matte (karakter tidak lagi "susu").
2. Ganti sumber bayangan biru: hemisphere biru lebih kuat, emissive `cb/cr` lebih kecil, dan lavender grade tanpa memotong hijau.
3. Persempit bloom dan pindahkan saturasi dari highlight oranye ke nada tengah.

## 5. Belum pasti
- Nilai §3 adalah tebakan awal dari model ACES dan pengukuran; belum diuji di render. Hemisphere dan kabut belum dimodelkan.
- Topeng karakter dibuat manual (kotak), jadi sampel ep3 kecil (4 wajah, 6 kain). Tidak ada model segmentasi.
- Ukuran glow kasar (profil jarak dari highlight; tepi benda ikut terhitung).
- Saya tidak bisa menilai "sakit mata" secara langsung; itu ditaksir dari saturasi dan luminansi highlight. Irav perlu melihat still uji.
