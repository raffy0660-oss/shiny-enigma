# Analisa kamera "Referensi Detektif" (29 Nov 2026)

> **Diperbarui 3 Des 2026:** angka di tabel bawah berasal dari analisa 60 fps hasil interpolasi, dan fps 22,5 untuk 13 video ternyata salah (rata-rata nyata ±30). Angka resmi sekarang ada di `docs/BRIEF_ANALIS/resep-kamera-ep4.md` dan `analisa_ref/kamera/_agregat.json` (K: shot 2,63 s, diam 21 %, push 2,7 %/s, CU 21 %).

Sumber: Drive Irav "Referensi Detektif.zip" = 34 video (20 Kacaurus berbahasa Indonesia + 14 video berbahasa Inggris, gaya animasi 3D stickman/voxel).
Cara ukur: tiap video diputar di 60 fps, gerak kamera global diukur per frame (optical flow + fit similarity: pan, tilt, zoom/dolly, roll),
potongan & transisi dideteksi, transkrip per kata dari ElevenLabs Scribe, lalu filmstrip 1 frame/detik dengan panah gerak + kata.
Terukur penuh: 20 video (12 Kacaurus, 8 Inggris); video Kacaurus 9 menit dilewati atas permintaan Irav. Transkrip: 34 video.

## Angka

| | Kacaurus (12) | Inggris (8) |
|---|---|---|
| Durasi rata-rata | 172 s | 63 s |
| Kecepatan bicara | 2,2 kata/s | 3,7 kata/s |
| Panjang shot median | 3,0 s (p25 2,1 · p75 4,1) | 3,0 s, tapi sebarannya lebar (p25 0,9 · p75 7,2 · p90 12,5) |
| Shot per menit | 17,5 | 11,6 |
| Transisi (whip/blur) per menit | 0,4 | 6,2 (whip vertikal 27, horizontal 14, zoom-blur 6, flash 6) |
| Waktu kamera diam | 57% | 17% |
| Waktu push-in | 35% (pelan, median 4,6%/s) | 53% (median 13,7%/s) |
| Waktu pull-out | 6% | 27% |
| Waktu pan / tilt | 10% / 11% | 40% / 42% |
| Waktu dengan roll | 9% | 32% |
| Easing shot >1,5 s | hampir semua mulai pelan lalu bertambah | 43% melambat di akhir (berhenti halus di subjek) |

## Dua cara bercerita

**Kacaurus = kamera "tenang", cerita dibawa potongan.**
- Potongan keras tiap ±3 s mengikuti siapa yang bicara (shot–reaction). Pertanyaan → close-up penanya, jawaban → close-up penjawab.
- Kamera diam, atau push-in sangat pelan (3–9%/s) ke wajah yang sedang bicara supaya terasa intim.
- Insert benda tepat saat disebut (amplop uang, panci seblak), lalu kembali ke wajah.
- Flashback/penjelasan pindah warna (biru malam) dan kamera mengikuti tokoh pelan (pan/follow).
- Tilt turun dari wajah ke tangan saat aksi tangan dibicarakan. Whip hampir tidak pernah dipakai.

**Video Inggris = satu dunia yang dijelajahi kamera, kamera tidak pernah berhenti.**
- Kamera hampir selalu bergerak: push-in 5–15%/s terus-menerus, ditambah pan/tilt/orbit dan sedikit roll.
- Satu "shot" bisa melewati beberapa tempat tanpa potongan: kamera terbang dari tokoh ke poster, ke meja, ke ruang lain.
- Kamera **masuk ke objek** sebagai pintu ke adegan berikutnya: terbang masuk ke layar CCTV untuk tiba di sel, masuk ke lubang gerobak (makro) lalu keluar ke shot lebar.
- **Perjalanan skala**: peta udara satu negara → menukik ke halaman penjara → truk → ruangan. Dipakai saat narasi melebar ("di seluruh negeri") lalu menyempit lagi.
- **Kata = gambar**: setiap kata benda penting langsung diberi insert close-up ("pink" → contoh warna, "red" → kaleng cat, "15" → stopwatch).
- **Pull-out / mundur di momen kejutan atau benturan** (tertawa sampai dinding retak, bangku hancur), sering dengan efek (retak, serpihan).
- **Ikut menumpang aksi** di klimaks: kamera ikut panah yang ditembakkan lalu mundur saat ledakan. Tempo kamera makin cepat menjelang klimaks.
- **Waktu berganti tanpa potongan**: tempat sama, cahaya berganti siang → malam hujan, kamera tetap bergerak.
- Penutup: dolly-in pelan, lalu snap mendadak ke close-up wajah sebagai punchline.
- Transisinya banyak whip (6/menit). **Irav tidak suka whip + suara woosh** → untuk GajeLu, ganti whip dengan gerak kamera yang menyambung (masuk ke objek, menukik, mengikuti aksi, ganti cahaya) atau potongan bersih.

## Aturan kamera untuk Kampung GajeLu
0. **Kamera pelan** (Irav, 29 Nov): jangan cepat-cepat. Patokan: push-in 3–8%/s, pan/orbit ≤ 0,1 lebar-frame/s, perpindahan antar-subjek minimal 1,5–2,5 s dengan ease-in-out (mulai pelan, tiba pelan). Gerak cepat hanya untuk satu momen punchline.
1. Utamakan **pergerakan kamera**, bukan transisi. Maksimal sesekali potongan bersih; whip/woosh hanya kalau benar-benar perlu.
2. Default: push-in pelan 4–10%/s di wajah yang bicara (gaya Kacaurus), kamera tidak pernah benar-benar beku.
3. Pindah lokasi = kamera **menjelajah dunia**: naik ke udara kampung lalu menukik ke lokasi berikutnya (kampung sudah 3D lengkap), atau masuk lewat objek (jendela, layar TV Reyhan, lubang, pintu).
4. Kata benda penting → insert close-up di kata itu, lalu kembali.
5. Kejutan/punchline → pull-out cepat atau snap close-up; benturan → mundur + sedikit guncang.
6. Klimaks → kamera ikut aksi (ikut motor, ikut lompat), tempo makin cepat.
7. Gerak melambat (ease-out) saat tiba di subjek; jangan berhenti mendadak kecuali untuk punchline.
8. Akting saat bicara: mulut + kepala (1 kata = 1 gerak mikro, ditambah denyut suku kata) + tangan.

## Keyframe kamera (dari skill motion-doctrine, animation-principles, cinematic-camera, frost-sequence-camera-orbit)
Pakai `web/camtrack.js`: daftar key `{ t, pos, tgt, fov, roll, ease }` lalu `applyCamera(cam, KEYS, t)` tiap frame; cek dengan `checkSpeed(KEYS)` sebelum render.
- **`flow`** (Hermite/Catmull-Rom, kecepatan menyambung) untuk perjalanan panjang yang melewati beberapa titik tanpa berhenti.
- **`inout`** (smootherstep) untuk "tahan → gerak → tahan": mulai pelan, tiba pelan. Default untuk berpindah ke tokoh yang bicara.
- **`hold`** atau dua key identik = kamera diam menunggu aksi/kalimat selesai. Akhiri video dengan hold.
- Pola cinematic-camera: buka rapat pada aksi yang sudah bergerak → tahan sampai aksi selesai → buka konteks → bergerak ke kontras/payoff → mundur sementara sisanya selesai → tahan untuk akhir. Kamera bergerak KE aksi berikutnya; aksinya terjadi saat kamera menahan. Jangan ada aksi penting saat kamera sedang di perjalanan.
- Durasi gerak kamera sinematik 0,8–2 s (animation-principles); untuk GajeLu (aturan pelan) perpindahan antar-subjek 1,5–2,5 s.
- motion-doctrine: arah gerak antar-adegan harus konsisten (keluar ke kiri → masuk dari kanan, jangan bolak-balik), pilih satu arah dominan per video; maju (Z) = masuk lebih dalam, mundur = sesuatu yang besar tiba/terungkap. **Diam 0,3–0,75 s sebelum klimaks** (koma dramatis). Gerak harus punya sebab (aksi memicu gerak kamera di frame yang sama). Jangan goyang/napas kosong untuk mengisi waktu — isi dengan cerita.
- Prinsip 1/3: jangan menempuh lebih dari ±1/3 layar tanpa keyframe perantara; maksimal ±1/3 elemen bergerak bersamaan.
