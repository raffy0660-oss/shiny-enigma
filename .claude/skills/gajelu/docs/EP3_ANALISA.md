# Ep3 "Bakso Tergantung": analisa (1 Des 2026)
Sumber: Final Script, Storyboard 19 shot, VO `audio3/vo_ep3.mp3` (96,6 s, kata per kata di `audio3/ep3_words.json`).

## Timeline VO -> shot
| Detik | Isi | Shot |
|---|---|---|
| 0.12-1.40 | Satria "Dit, Adit, sini mampir." | 02 |
| 1.68-3.02 | Adit "Lho, ya bolehlah wong ditawarin." | 02 |
| 3.20-8.80 | Narasi "Awalnya gue cuma pengen makan bakso..." | 03 rebutan kopi (tanpa dialog, mulut Satria diam) |
| 9.12-13.90 | Satria ajak ngebakso (bubble bakso di 10.62), Adit "Ya udah, ayo." | 04 |
| 14.32-17.86 | Narasi grup WhatsApp | 05 buka HP |
| 18.40-30.36 | Chat: Satria, Reyhan "Gas!", Budi "Di mana?", Satria, Adit (24.52), Satria 28.54 | 06 |
| 30.72-38.80 | Narasi kumpul di pinggir jalan | 07 |
| 39.20-47.56 | Satria tanya Pak RT, "Tergantung tukang baksonya.", Reyhan, Adit | 08 |
| 47.88-52.16 | Narasi cari sendiri | 09 |
| 52.74-54.46 | "Eh, itu ada gerobak bakso!" | 10 |
| 54.80-64.18 | Satria, penjaga "Tergantung orangnya.", Budi, Adit, penjaga "Orangnya lagi di rumah, ini alamatnya." | 11-12 |
| 64.48-67.18 | Narasi dikasih alamat | 13 |
| 67.52-70.76 | Narasi banyak orang berkumpul | 14 |
| 71.12-77.24 | Satria "Permisi, Pak...", Pak Wowo "Tergantung orangnya.", Reyhan "Lah, lah, jawaban ini lagi!" | 15-16 |
| 77.62-85.08 | Narasi curiga, Adit ngajak masuk | 17 |
| 85.42-87.50 | Adit "Udah, masuk aja, ada apa sih?" | 17 |
| 87.86-96.42 | Narasi: terdiam, sosok tidak bernyawa | 18-19 |

## Selisih dokumen vs VO (perlu keputusan Irav)
1. ~~Shot 1~~ **Beres (Irav 1 Des):** shot 1 bukan shot, hanya penjelasan cara bikin shot. Video langsung mulai dengan shot 2 di detik 0 (VO tidak digeser). Wide awal shot 2 sekaligus memperkenalkan kursi merah, meja, kopi.
2. **Shot 3 (rebutan kopi) tanpa dialog** dan jeda VO cuma 0.18 s. Usul: main di atas narasi 3.20-8.80 (mulut Satria diam sesuai aturan narasi).
3. **Ending.** Storyboard shot 19 punya 5 dialog penutup (Satria "Ya Allah...", Budi "Pantesan...", Reyhan, Budi, Adit "terus kita jadi makan bakso nggak?"). Final Script dan VO tidak punya. Aku ikuti Final Script: hard cut hitam setelah "bernyawa".
4. VO punya baris Budi "Sama lagi, kok jawabannya sama lagi?" (58.08) yang tidak ada di Final Script (ada di storyboard). Caption ikut VO.
5. Reyhan di VO: "Lah, lah, jawaban ini lagi!" (script: "LAH! JAWABANNYA LAGI!"). Adit ada "Belum tahu?" ekstra (24.52). Satria "kumpul aja dulu" (script: "kumpul dulu"). Caption ikut yang diucapkan.
6. Storyboard shot 8 bilang Adit bertanya ke Pak RT, tapi kalimatnya Satria. Ikut script: Satria.
7. Durasi 96,6 s, target storyboard 60-90 s. Wajar untuk Shorts, tapi sedikit lewat.
8. Caption putih semua, tanpa warna per karakter. Pil nama berwarna di ep2 harus diganti putih/netral. Narasi tanpa label nama.
9. Pesan WhatsApp ikut dibunyikan (CHAT), jadi muncul sinkron dengan suara.

## Aset
Sudah ada: Satria, Adit, Reyhan, Budi, Pak RT (jadi "Bapak"), Pak Wowo, kampung, 92 klip gerakan, 20 ekspresi, motion IK, pipeline render 1080.
Dibuat hari ini (`web/gjbakso.js`, lihat `bakso_assets.html?s=a|b|c|d`):
- teras Adit: kursi merah, meja kecil, kopi beruap
- gerobak bakso hero (etalase kaca, panci uap, tenda belang, papan "BAKSO PAK AMBA", dingklik)
- mangkuk bakso uap untuk thought bubble, secarik kertas alamat, kartu insert alamat
- rumah Pak Amba eksterior (rumah hero warna dingin pudar, halaman, tenda terpal, kursi plastik, bendera kuning kecil, titik siluet kerumunan)
- interior Pak Amba: lorong redup dingin, pintu kamar setengah terbuka sebagai foreground, kamar gelap dengan jendela, `hangSlot` untuk model Pak Amba
- UI WhatsApp dark mode: pesan satu-satu, typing indicator, sentuhan layar, notifikasi

## Model dari Irav (1 Des)
- `web/lo/amba.glb` (Pak Amba, jas hitam, wajah Tripo sudah ada) dan `web/lo/masbakso.glb` (voxel boy). Mentah 2 juta segitiga -> ±140 ribu: `gltf-transform weld -> simplify --ratio 0.072 --error 0.0008 -> dequantize -> resize 1024 -> jpeg`. Keduanya menghadap +x, tanpa rig: `loadChar(n, { donor: 'satria', srcRotY: -Math.PI / 2 })`.
- `jrig.js`: loader donor sekarang menerima atribut interleaved/terkuantisasi (keluaran gltf-transform).
- Mas bakso: wajah `beam` (FACES.masbakso) dilukis mirip foto referensi Irav: kulit digelapkan (`skinTint`), alis tebal lurus, mata almond menyipit saat senyum, senyum lebar gigi atas, garis senyum. Ekspresi: default senyum lebar; serious/bored = mulut datar; surprised = mulut O; `open` = bicara. Uji: `exprsheet.html?n=masbakso&e=neutral,happy,serious,surprised,bored&fy=0.72`.

## Masih kurang (dari Irav)
1. (sudah) model Pak Amba dan mas penjaga.
2. (sudah) shot 1.
3. Keputusan poin 2 dan 3 di atas.
4. Nama grup WhatsApp (sementara "GajeLu Gang") dan apakah nama gerobak "BAKSO PAK AMBA" sudah benar.
5. Musik latar (storyboard minta ringan -> komedi -> misterius -> putus mendadak). SFX nanti pakai skill real-sound/openverse.

## Catatan konten
Shot 19 sensitif (sosok tergantung). Storyboard sudah aman: dari jauh, membelakangi, tanpa wajah/luka. Aku tetap ikut itu, siluet saja. Perlu diingat kebijakan YouTube soal adegan bunuh diri, walau ini komedi gelap dan tidak eksplisit.

## Status build (1 Des, malam)
- 6 scene: `web/ep3/s01..s06.js` (teras rumah kuning Satria, WhatsApp, Pak RT, gerobak, rumah Pak Amba luar, lorong dalam). Build: `bash scripts/build_ep3.sh all` -> `web/ep3_all.html`.
- Caption: narasi putih tanpa label; dialog berwarna sesuai baju (Satria biru muda, Adit abu-abu, Reyhan kuning mustard, Budi cokelat, Pak RT krem, Pak Wowo hijau helm, mas gerobak pink). Chat WhatsApp putih.
- Palet: oranye dilunakkan (langit pucat, matahari krem, grade lebih netral); makin dingin dan redup menuju rumah Pak Amba.
- Ending ikut VO/Final Script: berhenti di "bernyawa", hard cut hitam di 96.5 s. Sosok Pak Amba hanya siluet jauh dari belakang di ambang pintu, tanpa tali, wajah, atau detail.
- Render final: `bash scripts/render_ep3_final.sh 3 1080 1920 24` (resumable) -> `out/ep3_final_1080x1920.mp4` (VO saja; SFX dan musik belum dicampur).

## Pencahayaan ala Kacaurus (1 Des)
Resep dari `docs/ANALISA_KACAURUS.md`, diukur dengan statistik frame (kecerahan, kontras p95-p5, saturasi HSV, suhu R-B):
- grade matte pastel: hitam diangkat ke lavender-cokelat, putih ditekan, bayangan lavender, saturasi pastel (warna hangat/oranye dinaikkan paling kecil), vignette tipis, glow/halation lembut (bloom 0.32).
- rim light dingin `#A9B4FF` yang selalu mengikuti kamera dan berada di belakang subjek (garis terang tipis di rambut, bahu, topi).
- luar ruang: key krem lembut + ambient lavender; rumah Pak Amba: makin dingin dan redup, bayangan ungu.
- dalam lorong: ungu-biru dengan satu lampu hangat sebagai sumber cerita.
Hasil ukur siang: kecerahan 130-152 (target 130), kontras 115-149 (119), saturasi 64-74 (80), hangat +26 sampai +40 (+28). Detail ada di `_ep3_a.js` (blok "Kacaurus lighting recipe") dan `camera()` di `_ep3_b.js`.

## Audio: SFX + musik + ambience (1 Des)
- `sfx3/mix_ep3.py` -> `out/ep3_mix.m4a` (VO + bed + foley, master -15.9 LUFS, true peak -6.7 dBFS, 96.5 s). `scripts/mux_ep3.sh` memasangnya ke video tanpa render ulang -> `out/ep3_final_sfx_1080x1920.mp4`.
- Karakter bicara = tidak ada suara gumam/gibberish. Musik dan ambience otomatis turun >10 dB saat VO bicara (sidechain).
- Musik: ringan (0-3) -> komedi ringan (3-14) -> aktif untuk WhatsApp (14-30) -> komedi (30-52) -> komedi sedikit fals/janggal di gerobak (52-67) -> misterius (67-92.4) -> putus mendadak di 92.4 saat reveal.
- SFX utama: langkah (jalan, teras, rumput, lorong), gerbang dan pintu berderit, cangkir + aksen komedi saat kopi ditarik (6.05), seruput, bubble pop (10.55), saku HP + tap + notifikasi WhatsApp, sapu Pak RT, panci mendidih, mangkuk, kertas, whoosh kartu alamat, jam dinding dan sub-bass samar saat reveal.
- Sumber: musik dan sebagian SFX digenerate ElevenLabs (loop 22 s), sisanya earshot. Openverse kena batas rate saat dipakai, dan kuota ElevenLabs habis, jadi belum semuanya rekaman asli.
