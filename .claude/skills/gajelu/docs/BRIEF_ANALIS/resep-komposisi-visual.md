# Resep komposisi & desain visual (analis, 5 Des 2026)

Data: `analisa_ref/dalam/komposisi/*.json`, diukur tiap 0,5 s pada 180x320: k-means Lab k=5, Canny grid 3x3, Laplacian per pita, saliency spectral residual, simetri, grain, vignette. Bukti: `contoh/ekspresi_K_e1c8.jpg`, `ekspresi_K_1b9c.jpg`, `ekspresi_ep4p2.jpg`, `hook_*.jpg`. Ukuran shot sudah ada di `resep-kamera-ep4.md` (K: CU 20 %, medium 29 %, wide 25 %, OTS 6 %, insert 19 %).

## Angka
| Ukuran | K median (p10–p90) | ep4 P1 / P2 / P3 | Arti |
|---|---|---|---|
| Puncak subjek dari atas (headroom proksi) | 0,14 (0,03–0,33) | 0,034 / 0,031 / 0,037 | subjek kita menempel di tepi atas |
| Ketajaman pita atas / tengah | 0,375 (0,29–0,45) | 0,80 / 0,86 / 0,53 | latar atas K polos/lembut, latar kita ramai daun |
| Ketajaman subjek / latar | 11 (8,5–17) | 12 / 8,3 / 12 | setara (P2 sedikit datar) |
| Kepadatan tepi rata | 0,083 | 0,086 / 0,115 / 0,106 | P2/P3 +30 % lebih ramai |
| Sel kosong (ruang negatif) | 0,125 | 0,125 / 0,042 / 0,125 | P2 nyaris tanpa ruang kosong |
| Kepadatan tepi tengah / pojok | 1,64 | 1,52 / 1,23 / 1,31 | K memusatkan detail di tengah |
| Hue dominan (Lab) | 60–90° (kuning-oren) pada ±66 % sampel | P1 + biru-ungu 240–330°; P2 30–120° + 300–360°; P3 0–60° (merah-magenta) | palet kita pecah |
| L warna dominan | 147 | 122 / 117 / 104 | latar dominan kita lebih gelap |
| Rentang L palet | 132 | 106 / 119 / 124 | kontras tonal kita lebih sempit |
| Pojok / tengah (vignette) | 1,00 (0,76–1,22) | 1,21 / 1,10 / 1,19 | pojok kita lebih terang dari subjek |
| ΔE subjek–latar | 12,5 | 14,9 / 15,5 / 10,0 | setara |
| Simetri kiri-kanan | 0,34 | 0,35 / 0,27 / 0,30 | setara |
| Grain (residu di area datar) | 1,07 | 0,67 / 0,84 / 1,07 | setara (tanpa film grain, sesuai Irav) |
| Subjek di tengah ±8 % | 73 % | 64 / 59 / 80 % | K lebih sering memusatkan |

## Yang terlihat di lembar (t)
- K: 1–2 tokoh per frame dialog, kepala dengan ruang di atas. Latar di belakang kepala berupa dinding polos, langit, atau pintu. Benda-benda ada di setengah bawah frame (meja, kursi, piring). Interior hangat krem-oren dengan bayangan lembut.
- ep4 P2: 3–7 tokoh berdempetan, topi/kepala terpotong di tepi atas. Batang bambu atau tiang menyilang di depan wajah (94,2 s). Satu lokasi hutan hijau-ungu cukup lama.

## Lakukan / jangan
- **Lakukan:** headroom 8–14 % tinggi frame di atas kepala/topi tertinggi pada shot medium/CU. Wajah di sekitar y 0,35–0,5, karena caption ada di y 0,70.
- **Lakukan:** latar setinggi kepala dibuat polos atau lembut (langit, dinding, DOF). Target ketajaman pita atas ≤ 0,45 × tengah. Di hutan: kamera lebih rendah sehingga langit di belakang kepala, atau aperture DOF lebih besar.
- **Lakukan:** maksimal 2 tokoh tajam per shot dialog; tokoh lain di luar frame atau buram.
- **Lakukan:** palet satu keluarga: warna dominan kuning-oren hangat (Lab hue 60–90°, L ≥ 140). Lavender hanya di bayangan, sesuai Irav "oren santai".
- **Jangan:** batang, tiang, atau tangan menyilang di depan wajah. Jangan sampai kamera tertutup penuh (P2 70,6–72,0 s tertutup batang bambu, P1 173,2–175,8 s tertutup badan/lengan).

## Parameter implementasi
- `face()`/`camOTS`: tambahkan `headroom=0.11` (titik bidik turun 0,11·tinggi frustum di jarak kepala).
- Bokeh/DOF di hutan: fokus di wajah, `aperture` naik sampai latar atas buram (cek angka pita atas ≤ 0,45 dengan `ukur_dalam_frame.py` pada still).
- Grading: geser hue latar ke oren; naikkan L dominan 15–25; rentang L ≥ 125. Ukur ulang dengan `ukur_dalam_frame.py` pada 5 detik uji.
- QA oklusi: `tools/ep2/qa.js` (kamera di dalam geometri) + raycast dari kamera ke kepala pembicara wajib bersih di setiap frame.

## Belum diketahui
- Saliency adalah proksi subjek; pada frame ramai pusatnya bisa jatuh ke latar.
- Bloom, outline, dan lens dirt tidak terlihat di K. Bloom tidak diukur secara khusus.
- Tekstur material K (plastik matte, lego-like) tidak bisa dibandingkan langsung dengan voxel kita.
