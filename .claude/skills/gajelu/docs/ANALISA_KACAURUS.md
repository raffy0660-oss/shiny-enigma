# Analisa 34 video referensi (20 Kacaurus + 14 lama)

## 1. Pencahayaan (paling penting, ini yang bikin "bagus")
- **Tiga lapis cahaya di setiap karakter:**
  1. **Key light hangat dan lembut** (krem/oranye) dari jendela atau matahari, dengan bayangan berpinggiran sangat halus.
  2. **Rim light dingin** (biru-lavender, kira-kira #A9B4FF) dari belakang atau samping. Garis terang tipis di pinggir rambut, bahu, lengan, dan topi. Ini kunci karakter "lepas" dari latar dan terasa 3D.
  3. **Ambient lavender/ungu** mengisi bayangan, jadi bayangan tidak abu-abu mati.
- **Bayangan tidak pernah hitam.** Titik tergelap di luminansi 0,11–0,25 (diukur dari frame), dengan warna #433A50 / #4A3F56 (ungu) di luar ruang dan cokelat hangat (#453111) di dalam ruang.
- **Highlight lembut, jarang putih mentok.** Titik terang 98% kebanyakan 0,66–0,82, hanya naik ke 0,96 di adegan matahari terik atau jendela.
- **Cahaya praktis:** sinar matahari jatuh di lantai lewat jendela, lampu meja, senter. Selalu ada 1 sumber yang "bercerita".
- **Malam atau takut:** seluruh adegan biru-ungu, dengan 1 sumber hangat atau putih (senter, lampu).
- **Luar ruang:** langit mendung terang atau sore hangat, cahayanya rata dan lembut, aspal basah dengan genangan.

## 2. Grading / post
- **Matte pastel:** hitam diangkat, putih ditekan, saturasi sedikit diturunkan, bayangan digeser ke lavender, highlight ke krem.
- **Glow / halation** di area terang (jendela, langit). Kadang kabut tipis berwarna putih di sepertiga atas frame.
- **Depth of field:** close-up selalu dengan latar blur. Benda di depan kamera (tangan, kursi) juga blur.
- Grain sangat halus. Tidak ada vignette berat.

## 3. Material dan bentuk
- Material **sederhana dan halus**: warna polos, kasar (roughness tinggi), tekstur minim (batik, sarung kotak-kotak, ubin bermotif). Tidak ada kilap metal.
- Tetap ada **ambient occlusion** kuat di sambungan (ketiak, leher, kaki di lantai), jadi karakter "menapak".
- Garis tepi (outline) tipis gelap di siluet karakter, samar.

## 4. Wajah
- Gambar 2D di atas kepala kotak: mata oval hitam dengan titik putih, kelopak setengah turun, alis garis tipis, **blush pink besar**, mulut garis kecil.
- **Posisi:** mata di tengah wajah, mulut di sepertiga bawah. Ekspresi berganti per kata (smirk → nyengir → kaget).

## 5. Kamera dan editing
- Kebanyakan shot **diam atau push-in sangat pelan**. Hanya beberapa shot aksi yang memakai kamera rendah lensa lebar.
- Shot sering **over-the-shoulder** dengan bahu karakter blur di depan, atau sudut rendah dari meja.
- Potongan cepat mengikuti dialog. Close-up wajah saat reaksi.
- **Insert 2D:** layar HP, kertas tulisan tangan, peta, dan grafik. Ini ciri khas, dipakai sebagai cutaway penjelas.

## 6. Teks
- Font kondensed tebal **kapital** (mirip Oswald / Bebas), putih dengan bayangan lembut, di tengah-bawah, 2–3 kata per tampilan.
- **Label nama pembicara** kecil berwarna di atas teks ("KAK SARI", "ABAH"), dan warna teks berbeda per tokoh (kuning, pink, toska, oranye).
- Watermark nama channel kecil di kiri atas.

## 7. Angka dari SEMUA frame (30 fps penuh, 34 video, sekitar 100 ribu frame)
| | Kacaurus (20 video) | Video Inggris (14 video) |
|---|---|---|
| Kecerahan rata-rata (0–255) | **130** (terang) | 113 |
| Kontras (p95–p5) | **119** (lembut) | 164 (tajam) |
| Saturasi (0–255) | **80** (pastel) | 119 (warna kuat) |
| Suhu warna (R–B) | **+28,6** (hangat) | −4,3 (netral/dingin) |
| Rata-rata panjang shot | **3,2 detik** (potong cepat ikut dialog) | 28 detik (kamera nyambung terus, transisi whip/blur) |
| Frame dengan kamera bergerak | **22%** (kebanyakan diam) | 77% (hampir selalu bergerak) |

**Gabungan yang dipakai untuk video kita:**
- Cahaya ala Kacaurus: hangat, lembut, rim light dingin, hitam terangkat.
- Lingkungan ala video Inggris: padat properti, warna sedikit lebih jenuh (saturasi target sekitar 95–105), glow pada sumber cahaya.
- Kamera di tengah-tengah: shot 1,5–3 detik dengan push-in pelan, plus whip transition di antara shot.
