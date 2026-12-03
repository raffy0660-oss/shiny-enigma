# Pustaka gerak film "Tiga Unsur dalam Satu Cahaya" (art director 3D, 3 Des 2026)

Sumber klip: `web/motions/mawar_motions.glb` (92 klip, kerangka 78 tulang yang sama dengan semua karakter; ke karakter Iman lewat donor Satria, `loadIman(nama)` di `web/gjiman.js`).
Pakai: `const M = await loadMotions(); actAt(C, M, track, t, xf)` (urutan klip dengan crossfade, murni fungsi t, aman untuk render paralel/acak).
Uji: `web/iman_chars.html?mode=motion&n=rafi&m=idle,agree,...` (lembar pose), `?mode=xfade&n=rafi` (angka kehalusan).

## Ukuran kehalusan (dihitung, bukan perasaan)
`tools/iman/clipstats.mjs`: kecepatan sudut p99 rata-rata tulang atas (Spine, Head, Clavicle, Upperarm, Forearm, Neck, Thigh, Calf) dalam derajat/detik, selisih rotasi awal-akhir klip (loopErr, derajat), dan jangkauan Hip. Makin kecil v99 makin halus; loopErr > 3 derajat = klip tidak bisa di-loop (pop).

| Aksi | Klip dipilih (urut prioritas) | Durasi | v99 | loopErr | Catatan |
|---|---|---|---|---|---|
| Idle / napas | `standing_relax`, `idle`, `wait` | 17,6 / 15,3 / 6,0 s | 9 / 10 / 7 | 0,1 / 0 / 0 | paling halus; loop mulus. Dasar semua adegan duduk-berdiri menunggu giliran |
| Mendengarkan | `standing_relax`, `fold_arms`, `look_around` | 17,6 / 17,1 / 15,6 s | 9 / 22 / 21 | 0,1 / 0,1 / 0,6 | `fold_arms` bersedekap (Asadun/Aqifu), `look_around` menoleh pelan antar pembicara |
| Gestur bicara | `agree`, `greet_02`, `greet_03` | 4,0 / 5,6 / 9,1 s | 59 / 48 / 50 | 0 / 0,1 / 0,9 | satu klip per kalimat, crossfade 0,5 s; `greet_02` = lengan menyapu keluar (mempersilakan, menjelaskan) |
| Angguk | `agree` + `headNod()` | prosedural | - | - | `headNod(C,t,t0,dur,amp)` 2 getaran/dtk, aditif di Neck+Head |
| Geleng | `headShake()` | prosedural | - | - | semua klip geleng/marah Mawar cepat (`complain_01` 175, `angry_01` 167): pakai prosedural |
| Menunjuk | `greet_02` atau IK `pointAt()` (`gjgrip.js`) | - | 48 | 0,1 | untuk menunjuk maket/pondasi pakai IK supaya jari tepat di bagian |
| Jalan | `walk` | 2,33 s | 61 | 0 | **Hip y menyimpang 0,23 m per siklus lalu pop saat loop**; `actAt` mengurangi drift linear otomatis (lompatan Hip y antar-frame 0,211 m menjadi 0,025 m) |
| Duduk | `sit` | 7,2 s | 44 | 0,2 | masuk dari berdiri dengan crossfade 0,8 s |
| Bekerja di meja (memotong, merekatkan, menyusun) | `play_mobile_game`, lalu IK tangan ke benda | 17,8 s | 26 | 0,6 | tangan di depan dada; IK `reachPalm` + `holdProp` mengarahkan tangan ke karton/lem/gunting |
| Mengambil / memegang | IK (`gjgrip.js`) | - | - | - | tidak ada klip ambil yang aman: `lift_heavy` loopErr 21,8 dan Hip berjalan 1,2 m, `dig` berbadan membungkuk jauh |
| Hormat ke guru | `bow` | 6,0 s | 27 | 0 | |
| Tepuk (selesai) | `clap` | 13,7 s | 17 | 1,1 | |
| Khawatir (Arip) | `scared_02`, `frustrated_01` | 3,3 / 3,5 s | 41 / 28 | 0,3 / 0 | pelan, dipakai di bawah 3 detik lalu crossfade ke idle |
| Lambai | `wave_goodbye_01` | 6,6 s | 25 | 0,1 | |

Klip yang TIDAK dipakai (loopErr besar atau terlalu cepat untuk suasana tenang): `lift_heavy` (21,8), `defeat_03` (20,3), `fall` (18,6), `pitch_baseball` (18,8), `volleyball` (16,6), `flee_02` (29,3), `dive`, `climb`, `frightened` (205), `run`, semua dance/box/kick.

## Aturan perpindahan (diuji)
1. Selalu `actAt` (bukan ganti klip langsung): hard cut `walk`-`sit` 71 derajat dalam satu frame di tulang atas; dengan crossfade 0,5 s lompatan terbesar 22,6 derajat per frame (berasal dari dalam klip `greet_02` sendiri, bukan sambungan; 24 fps).
2. Hip y antar-frame: hard cut 0,062 m, crossfade 0,025 m.
3. xf 0,4-0,6 s untuk bicara/dengar, 0,8 s untuk duduk/berdiri; jangan lebih pendek dari 0,3 s.
4. Satu pembicara = satu klip gestur per kalimat (3-6 s), yang lain `standing_relax` atau `fold_arms` + `look_around` menoleh ke pembicara (storyboard: "karakter lain memberikan reaksi natural").
5. Gerak kepala tambahan (`headNod`, `headShake`) dipasang SETELAH `actAt`, aditif, maksimum 2-2,5 getaran/detik (batas Nyquist anti-glitch).
6. Tangan memegang benda: `gjgrip.holdProp` (benda jadi anak socket telapak, ikut tiap frame), `holdTwo` untuk dua tangan; `buildCollider(C)` dipanggil sekali di pose bind sebelum `reachPalm`.
7. Kaki: klip `walk`/`sit` memerlukan `groundFix` seperti di `_ep4_b.js` (tinggi telapak = lantai); belum dibuat untuk Iman.

## Batas yang diketahui
- Tangan model Tripo karakter Iman adalah blok mitten (jari tidak terpisah): `gripCurl` hampir tidak mengubah apa pun, jadi benda dibenamkan ke kepalan dan ujungnya menyembul (lihat `docs/ref/iman_grip_sheet.jpg`).
- Lengan baju lebar melebar seperti sayap di bahu bila lengan turun (sama seperti Budi/Wati donor); belum dikunci bobotnya.
- Belum ada klip menunjuk lurus, geleng, atau mengambil benda dari meja: ketiganya IK/prosedural.
