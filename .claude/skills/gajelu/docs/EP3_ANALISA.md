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
1. **Shot 1 (environment) tidak punya waktu.** VO langsung bicara di 0.12 s. Usul: geser seluruh VO +2.0 s (total ±98,6 s), 2 s awal = ambience + wide kursi merah/meja/kopi.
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

## Masih kurang (dari Irav)
1. Model 3D Pak Amba (untuk shot 19; ditaruh di `hangSlot`, membelakangi kamera, kaki tidak menyentuh lantai).
2. Model 3D mas penjaga gerobak (remaja).
3. Keputusan poin 1, 2, 3 di atas.
4. Nama grup WhatsApp (sementara "GajeLu Gang") dan apakah nama gerobak "BAKSO PAK AMBA" sudah benar.
5. Musik latar (storyboard minta ringan -> komedi -> misterius -> putus mendadak). SFX nanti pakai skill real-sound/openverse.

## Catatan konten
Shot 19 sensitif (sosok tergantung). Storyboard sudah aman: dari jauh, membelakangi, tanpa wajah/luka. Aku tetap ikut itu, siluet saja. Perlu diingat kebijakan YouTube soal adegan bunuh diri, walau ini komedi gelap dan tidak eksplisit.
