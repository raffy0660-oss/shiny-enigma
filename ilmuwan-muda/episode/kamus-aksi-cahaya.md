# Kamus Aksi, Kamera, Transisi & Cahaya — EP3
Sumber: 14 video referensi, tiap frame 30 fps (bukan 2 fps), 7 agen. Detail per video: `analisa/NN-*.md` + `.json`.
Angka = median/rata-rata lintas video. Semua video: kartun 3D, subtitle di dalam dunia, tanpa title card.

## 1. Transisi (paling penting; EP2 gagal di sini)
- **Hard cut hampir tidak ada**: 0 di 9 video, 1 di 4 video (02,06,08,14), 7 di video 11, 2 di video 04. Semua perpindahan = dissolve atau transisi komposit.
- **Dissolve 7-12 frame** (median 10 f = 0,33 dtk; video 05 cepat 7 f, video 14 5 f). Tidak pernah >19 f kecuali white-out/bloom hangat (19-33 f).
- **Titik tengah dissolve jatuh ±3 frame dari pergantian kata subtitle** (median 0-3 f; 19/21 dan 21/22 dalam ±5 f di video 03/04; 15/15 di video 13). Kata ganti = adegan ganti.
- **Kamera tetap bergerak di kedua sisi dissolve** (58% transisi di video 05). Gerak searah menutupi sambungan.
- Jenis komposit (dipakai di hampir tiap video, 1-6 per video):
  1. **Foreground-wipe**: benda/kepala/topi/lokomotif/lencana menutup layar 3-25 f, adegan baru muncul di balik benda.
  2. **Zoom-through ke benda** (mata/pupil, kaca, foto polaroid, akuarium, jendela bulat, monitor, layar HP): 3-22 f, lalu adegan baru keluar dari dalam benda.
  3. **Match-cut bentuk**: bulat ke bulat (cincin langit ke jendela, karpet bundar ke tombol, wajah ke bulan, kepala ke kepala).
  4. **Iris lingkaran** 4-11 f (cermin, wajah) — sekaligus sorot fokus.
  5. White-out/bloom hangat 19-33 f untuk flashback/klimaks; flash ledakan 4-6 f.
  6. Whip-pan 24-32 f menempel pada gerak cepat.
- Aturan EP3: tiap pindah adegan wajib salah satu di atas; hard cut hanya untuk tabrakan/ledakan, maksimal 1-2 per episode.

## 2. Ritme shot
- Durasi shot median 2,6-4,6 dtk (rata-rata 3-5), ±17-20 shot/menit. Shot <1 dtk: 0-9% (kecuali video 03/04/14 = 9-26% saat montase aksi).
- **Ritme TIDAK memendek ke klimaks.** Klimaks dibangun dengan push-in di dalam shot, bukan potongan cepat. Montase cepat (2 shot x 0,6 dtk) hanya di momen aksi tunggal (tarik pistol).
- Pola: setup panjang (7-14 dtk) → tengah 2-4 dtk → payoff statis 4-6 dtk, atau shot penutup panjang 8-11 dtk dengan banyak gerak kamera.

## 3. Kamera
- Kamera **bergerak 55-90% waktu**; diam hanya 9-45% (median ±35%). Bagian "diam" pun drift +1-2,4%/dtk.
- Push-in 22-50% frame, pull-out 4-29%, pan/tilt murni 4-40%. Satu gerak baru tiap 0,9-1,7 dtk.
- **Shake = nol** (jitter <0,5 px). Getar hanya 4-7 f pada benturan, dibuat 2D. Roll hanya kejutan: 8-15° saat bel/kuda sprint/zoom-through.
- Kurva easing yang terukur:
  - Default: `cubic-bezier(0.4,0,0.5,1)` (ease-in-out lembut) — RMS galat 0,008-0,011.
  - Punch-in: **z = 1 + (Zmax-1)·(1-(1-t)²)**, ease-out kuadrat. 2-3,2x dalam 16-22 f, puncak 22x/dtk lalu berhenti mati.
  - Push ke wajah/benda: **ease-in kubik z = 1+(Zmax-1)·t³**, mulai tepat di celah suara. 1,6-2x dalam 32-54 f.
  - Push tipikal: 1,3-1,8x dalam 1-1,9 dtk. Opening: 1,44x dalam 54 f ease-out lalu tahan.
  - Pull-out/reveal: ease-out, 0,2-0,5x dalam 12-35 f (puncak 1,5-2 ln/dtk).
  - Dive/zoom-through: 4-8x dalam 28-41 f (ease-in); pupil 40x dalam 86 f (eksponensial).
  - Whip-pan: 83-96% lebar dalam 24-32 f; ease-out bila dipicu benda, ease-in bila menuju subjek.
  - Tilt-up kejutan: -58 s/d -94 %W dalam 37-64 f.
- Satu pengambilan "terbang" bisa memuat 3-4 adegan (tilt-down, whip, push 11x dalam 58 f) lalu disembunyikan dissolve.
- Tidak ada motion blur terukur di referensi, bahkan pada 470%/dtk.

## 4. Aksi & koreografi (jawaban untuk "aksi minus" di EP2)
- Karakter **hampir tidak pernah diam**: frame benar-benar diam hanya 2-33% (median ±15%), animasi per frame (30 fps), tanpa lip-sync, tanpa squash/stretch berat. Diam hanya untuk reveal (3-5 dtk) atau lelucon timing (1,7 dtk).
- **Sinkron kata**: aksi di ±0-5 f dari kata; benda/prop muncul bersamaan kata (±3 f); reaksi/ekspresi/akibat menyusul kata 5-15 f (retakan +7-8 f, tamparan +8 f, ledakan -4 s/d +8 f).
- **Anticipation pendek**: palu angkat 4 f + tahan 8 f + ayun 4 f (12 f) lalu kontak tepat di kata kunci; ledakan menyusul 5-8 f.
- Ekspresi wajah berganti tiap ±15 f. Mata jadi lingkaran lebar dalam 8 f saat kaget. Tangan menang terangkat 5 f dengan overshoot kecil.
- Siklus jalan: 9-12 f/langkah (stick-figure), 5-6 f (kuda 6-7 f).
- Efek aksi 2D murah tapi dipakai terus: cincin radial merah (tamparan), garis api vertikal, cincin kilatan 7 f, serpihan+asap (benturan), percikan, retakan tumbuh 12 f, partikel kartu, kilau bintang.
- Tokoh pasif (statis) vs aktif (heboh) dikontraskan dalam satu shot.
- Kelemahan EP2 yang harus diperbaiki: koreografi guessy tanpa anticipation, tanpa kontak yang di-sync ke kata, tanpa efek dampak, kamera tidak ikut aksi. EP3: tiap adegan tulis dulu **tabel beat** (kata → frame aksi → efek → kamera) sebelum render.

## 5. Subtitle & grafis
- 1-3 kata, 2-3 pergantian/dtk (median 8-12 f per teks), muncul di ~100% frame. Putih tebal (ala Arial Black), outline hitam 4-5 px, pusat horizontal, **y ≈ 70% tinggi**, tinggi ±36-60 px @1280. Ganti keras 1 f, tanpa animasi/warna penekanan.
- Teks/angka juga muncul dalam dunia (tiket, label). Tanpa title card, tanpa grain, tanpa DOF, tanpa motion blur.
- Palet per lokasi/waktu: siang biru/hijau, sore oranye, malam biru kobalt/navy, fajar merah muda, hujan teal. Warna penanda (menang = emas, kalah = hijau-kuning; rel panas ungu→pink→kuning→putih).

## 6. CAHAYA (kritik pengguna: terlalu terang & menyebar)
**Fakta penting: sebagian besar referensi sendiri TIDAK fokus** (luminans rata-rata 0,40-0,52; sorot:latar cuma 1,8-2,4; 5-17% frame rasio ≥3). Tapi EP2 lebih terang lagi, dan bagian yang terasa "sinematik" di referensi adalah shot malam/gelap.

Shot yang terasa fokus (malam/interior gelap) punya ciri terukur:
| Parameter | Fokus (ikuti) | Menyebar (hindari) |
|---|---|---|
| Luminans rata-rata | **0,18-0,30** | 0,45-0,65 |
| Persentil 5 | 0,02-0,08 | >0,15 |
| Sorot:latar | **≥4 (ideal 6-10)** | 1,8-2,3 |
| Luminans luar:dalam sorot | **0,25-0,40** | 0,55-0,70 |
| Luas sorot | **5-15% layar**, di sepertiga tengah | >35% |
| Vinyet tengah:tepi | **1,2-4x** | ~1 |
| Piksel >0,8 | 1-10% | 15-36% |
| Piksel <0,1 | ≥30-50% | <7% |
| Warna | sorot hangat/putih di atas bayangan biru-ungu (R/B sorot 1,3-1,9 vs 0,3-0,8) | satu warna datar |
| Tepi sorot | jatuh cepat (r50 9-24% lebar layar) | gradasi lebar |
- Contoh terbaik: iris lingkaran di wajah (70% lebar, dalam 0,74 / luar 0,115 = 6,4:1, masuk 6 f, tahan 47 f, keluar 8 f), kabin malam (0,22, 37% piksel <0,1, sorot 5% layar), kantor gelap (rasio 10,2, vinyet 4,4x), pilar cahaya jendela hampir vertikal, sinar bulan diagonal ~30°.
- Cahaya "high-key menyebar" di referensi sengaja untuk adegan ceria/siang; fokus dibuat oleh warna jenuh + kontur tebal, bukan cahaya.
- Meredup bertahap sepanjang cerita (0,6 → 0,45 → 0,23) untuk tensi.
- Kilat/petir: pola 2 on – 1 off – 2 on, lonjakan +0,06-0,11, peluruh ±8 f. Flash ledakan 0,58→0,89 dalam 4 f, tahan 6 f.

### Resep cahaya EP3 (pipeline three.js + plat Blender)
1. Hemi/ambient dari ±0,4-0,5 → **0,10-0,18**. Buang fill point-light `fillP/fillB` kecuali redup (≤0,15) dan hanya untuk silhouette karakter besar.
2. Satu **SpotLight sempit** (sudut 14-20°, penumbra kecil ≈0,25, tepi cepat jatuh), intensitas naik tapi area kecil. Rim spot dingin ≤40% key.
3. **uDim plat (di luar kolam) 0,25-0,35**, boost di dalam ≤1,25, radius kolam ≈ 5-15% area layar; tambah vinyet 1,3-1,6x ke tepi. Target: luminans rata-rata 0,2-0,3, p5 ≤0,08, sorot:latar ≥4.
4. Sorot hangat (≈ R/B 1,4-1,8) di subjek, bayangan/latar dingin biru-ungu. Satu warna dominan per lokasi.
5. Lab dan siang: boleh high-key (0,45) hanya untuk adegan ceria; adegan bahaya/misteri gelap. Bloom kecil (radius ≤ 6% lebar) bukan kabut lebar; kurangi fog/god-ray yang menyebar.
6. Ukur otomatis tiap shot: skrip `tools/lightcheck` (luminans rata, p5, sorot:latar, % >0,8) sebelum render final; tolak shot di luar target.

## 7. Ringkasan checklist EP3
1. Tiap pindah adegan = dissolve 8-12 f yang titik tengahnya = ganti kata subtitle, dengan gerak kamera searah + wipe benda / zoom-through / match-cut bentuk. Hard cut ≤2.
2. Kamera hidup: gerak baru tiap ±1,5 dtk; push-in ease-out kuadrat; whip/dive pakai kurva di §3; tanpa shake kecuali dampak 4-7 f.
3. Tulis tabel beat per adegan: kata → aksi (±0-5 f) → efek dampak → reaksi (+5-15 f).
4. Karakter selalu bergerak (≤15% frame diam); anticipation 12 f; ekspresi berganti ±15 f.
5. Subtitle 1-3 kata, y 70%, putih/outline hitam, ganti keras.
6. Cahaya fokus sempit: luminans 0,2-0,3, rasio ≥4, sorot 5-15% layar, vinyet.
7. Render draft beberapa frame, cek terhadap angka §6 sebelum render penuh.
