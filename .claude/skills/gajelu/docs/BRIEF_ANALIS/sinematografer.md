# Brief analis · Sinematografer (1 Des 2026)

Sumber: `ANALISA_KAMERA.md` (12 K + 8 E diukur per frame 60 fps), `ana/*.json`, `ANALISA_KACAURUS.md` (warna semua frame), uji `scripts/ukur_video.py` pada Kacaurus 431f05b1. K = Kacaurus, E = Inggris. Preferensi Irav menang: kamera pelan, tanpa whip/woosh, oren santai.

## Aturan terukur dari referensi
1. **Kamera K diam 57 % waktu**, push-in 35 % dengan kecepatan median 4,6 %/s (rentang per video 3,9…6,3). Contoh: 431f05b1 12,0 s (4,7 s, 5,7 %/s), 77b2d48a 0,0 s (5,8 s, 4,1 %/s), c373d940 0–18 s (dua shot 5,0 dan 4,3 %/s).
2. **Pull-out pendek dan cepat untuk kejutan**, 6 % waktu: 562d1202 5,9 s (−97 %/s), 6f162fc1 16,9 s (−70 %/s), faf6bea0 44,4 s (−51 %/s). Pakai satu kali per punchline, tanpa whip.
3. **Pan/tilt jarang** (K 10 %/11 %, E 40 %/42 %), roll 9 %. Transisi efek K 0,4 per menit (hampir semua potong bersih); E 6,2 per menit whip: tidak dipakai di GajeLu.
4. **Easing:** shot K >1,5 s mulai pelan lalu bertambah; E 43 % melambat di akhir. GajeLu: ease-in-out, perpindahan antar-subjek 1,5–2,5 s, diam 0,3–0,75 s sebelum klimaks.
5. **Grade K (semua frame):** kecerahan 130, kontras p95−p5 119, saturasi 80, suhu R−B +28,6, titik tergelap luma 0,11–0,25, highlight p98 0,66–0,82. Uji ulang 431f05b1 dengan `ukur_video.py`: 128 / 107 / 86 / +41,6 / 0,19 / 0,68.
6. **Cahaya tiga lapis:** key hangat lembut, rim dingin sekitar `#A9B4FF`, ambient lavender; bayangan luar `#433A50`/`#4A3F56`, dalam `#453111`. Satu cahaya praktis yang bercerita per shot.
7. **Close-up = latar blur** (DOF), shot over-the-shoulder dengan bahu blur di depan.

## ep3 dibanding referensi
- Kamera ep3: sekitar 35–41 segmen kamera dalam 96,5 s (dihitung dari `web/ep3/*.js`, bukan dari render). Persentase diam/push dan grade belum diukur karena video belum selesai (1885 dari sekitar 2316 frame pada 14:20).
- Mood ep3 bergeser dari hangat ke dingin (`coolAt`: 48–72 s dan 86–90 s). Ini sesuai pola K (pindah warna untuk suasana), belum diukur angkanya.
- Shake kamera dipakai di satu segmen (`shake`): pastikan hanya pada benturan.
- Catatan lama: beberapa close-up menampilkan punggung atau topi, beberapa shot terlalu dekat untuk 9:16; qaScan s04 52,5–53,25 kamera menyentuh benda.

## Tiga perbaikan teratas
1. Setelah render selesai, jalankan `nice -n 19 python3 -I scripts/ukur_video.py out/ep3_final*.mp4` dan sesuaikan grade sampai kecerahan, kontras, saturasi, dan suhu masuk rentang target (lihat brief QA).
2. Batasi push-in 3–8 %/s, ditambah satu pull-out cepat (atau snap close-up) hanya di punchline "Tergantung orangnya." (73,4 s) dan reveal 92–96 s. Tidak ada whip.
3. Periksa arah hadap karakter di setiap close-up: wajah harus terlihat (bukan topi/punggung).

## Belum diketahui
- Warna bayangan dan rim per video (angka per shot): baru dari pengamatan frame, belum diukur. Rencana fase 2 setelah render selesai.
- Kalibrasi suhu R−B: 431f05b1 terbaca +41,6 dengan `ukur_video.py`, sedangkan rata-rata buku +28,6. Bisa variasi antar video atau definisi lama berbeda; perlu ukur ulang 3–5 video K saat CPU bebas.
- Data kamera lama 219418f5 dan d625afb7 identik per shot (curiga salah salin di analisa lama); jangan pakai salah satunya sebagai contoh sampai diukur ulang.
