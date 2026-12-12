# EP 3 — "Mesin yang Ngerti Irama" (±1:15, 9:16, 30 fps) — DRAFT v3 (fiksi murni, tanpa fakta)

Lanjutan EP2. Rafi narasi pakai "gw". **Ini perjalanan Rafi, bukan pelajaran sejarah/sains: tidak ada klaim fakta, tidak perlu dicek.** Tesla di sini cuma tokoh cerita (mentor pendiam yang ngerti "irama"). Alur (sesuai permintaan):
**Rafi lompat ke zaman Tesla → jelasin apa yang terjadi → Tesla ikut ke zaman Rafi → Tesla ngajak bikin mesin waktu yang konsepnya lebih bagus.**
Bayi Triceratops tetap muncul (komedi + interaksi tiga karakter). Format ikut `kamus-aksi-cahaya.md`: shot ±4 dtk, dissolve/zoom-through tiap pindah adegan, kamera dan karakter selalu bergerak, subtitle 1-3 kata y=70%, cahaya fokus (luminans rata-rata 0,2-0,3, sorot:latar ≥4).

## Busur perjalanan Rafi (inti emosi)
- **Mau:** Rafi pengin bisa pulang-pergi dengan aman, bukan nekat tiap kali (luka dari EP2: hampir nyasar).
- **Salah:** dia selama ini maksa, dobrak, habisin tetes. Tinggal satu = mentok.
- **Ketemu mentor:** Tesla, orang yang tidak maksa, tapi *mendengarkan*. Pertemuan pertama kaku, lalu Rafi cerita semuanya (momen Rafi terbuka).
- **Belajar:** bukan dorong lebih keras, tapi cari irama. Rafi gagal dulu (shot ayunan), baru bisa.
- **Bawa pulang:** Tesla ikut ke zaman Rafi, dunia Rafi jadi ajaib di mata orang lain (HP, lampu), Rafi lihat rumahnya dengan mata baru.
- **Bangun bareng:** pertama kali Rafi bukan sendirian bikin mesin. Hasilnya lebih bagus.
- **Kait:** ada yang menjawab dari tempat yang belum ada di peta. Perjalanan makin besar.

## Konsep mesin v2 — "Mesin Resonansi" (aturan dunia cerita)

Masalah mesin lama (dari EP1-EP2):
1. **Boros**: satu lompatan = tiga tetes, tetes tinggal satu.
2. **Buta arah pulang**: EP2 pulang cuma modal nekat.
3. **Dobrak pintu**: tiap lompatan memaksa menjebol waktu.

Tiga perbaikan, satu ide (hukum dunia seri, bukan sains): **waktu itu seperti ayunan — jangan didorong terus, ketuk di ritme yang tepat.**

| | Mesin lama | Mesin Resonansi |
|---|---|---|
| **Energi: Ayunan** | tetes cair habis tiap lompat | satu dorongan kecil di ritme yang pas, sisanya resonansi yang menumpuk. Tetes cuma jadi "pemicu", bukan bahan bakar |
| **Pulang: Jangkar** | tebak-tebak | kumparan ke-2 ditinggal di zaman Rafi, terus berdengung di nada yang sama. Mesin "mendengar"-nya dari zaman mana pun, seperti mercusuar yang bunyi |
| **Tujuan: Nada** | dial angka | tiap zaman punya nada. Dial diganti garpu tala + kumparan: putar sampai nadanya cocok, pintu membuka pelan tanpa ledakan |

Kenapa konsepnya kuat buat Shorts:
- Satu analogi yang bisa dilihat (ayunan) menjelaskan semuanya.
- Tiap perbaikan punya gambar sendiri: ayunan melonjak, dua kumparan berdengung, garpu tala bersinar.
- Tesla dipakai buat rasa (kumparan, petir, hening), bukan buat akurasi.
- Menutup masalah EP2 ("cara pulang") dan membuka pertanyaan baru (kait EP4).

**Kait akhir:** saat menyetel nada, terdengar **nada kedua** yang menjawab dari tahun yang tidak ada di dial. Ada orang lain yang juga punya jangkar. → BERSAMBUNG.

## Karakter
- **Rafi**, **bayi Triceratops** (suara = Rafi dinaikkan ±1,55).
- **Nikola Tesla** (model v3 sudah ada, `v3d/char/tesla.js`): kurus tinggi, kumis tipis, rambut klimis disisir ke belakang, jas hitam + dasi sempit + sapu tangan putih. Tenang, formal, bicara pelan. Suara = Rafi diturunkan (±0,85). Pose khas: tegak, tangan di belakang, tatapan fokus ke benda.

## Naskah suara (± 185 kata, ±75 dtk)
1. Tetesnya tinggal satu. Satu lompatan lagi, lalu habis.
2. Jadi gw butuh orang yang ngerti listrik, lebih dari gw. Tahun 1899.
3. Gw buka mata. Gelap. Dan ada petir… di dalam ruangan.
4. Di tengah kilat, ada pria berjas. *"Jangan sentuh itu."* Nikola Tesla.
5. Gw cerita semuanya. Mesin waktu. Tetes. Dinosaurus. Cara pulang yang cuma modal nekat. Baru kali ini gw ngomong ke orang.
6. Dia diem lama. Lalu: *"Mesinmu mendobrak pintu. Tiap lompatan. Itu boros."*
7. *"Waktu itu seperti ayunan. Jangan didorong terus. Dorong sekali, tepat di iramanya."*
8. *"Aku mau lihat mesinmu."* Dan dia ikut gw ke tahun gw.
9. Lab gw. Dia ngeliat lampu. HP gw ngecas tanpa kabel. *"Itu… mimpiku."*
10. Gw: catatan gw dimakan dia. *"Aku tak butuh catatan. Kubangun dulu di kepala."*
11. Kumparan pertama di mesin. Kumparan kedua jadi jangkar, berdengung di nada yang sama. Jadi gw gak bakal nyasar lagi.
12. Satu dorongan. Gak ada tetes. Pintunya kebuka pelan… kayak nada.
13. Ini jauh lebih baik dari mesin gw.
14. Tapi ada nada kedua. Dari tahun yang gak ada di dial. Seseorang… menjawab.
15. BERSAMBUNG.

## Tabel beat (30 fps). Aksi dikunci ke kata: aksi di ±0-5 f dari kata, reaksi +5-15 f
| # | Waktu | Lokasi / plat | Aksi (beat) | Kamera (selalu gerak) | Transisi keluar | Cahaya |
|---|---|---|---|---|---|---|
| 1 | 0:00-0:04 | Lab `lb_dial` | Tabung 1 tetes redup di tangan Rafi. Bayi tidur ngunyah kertas. Rafi menghela napas (squash 8 f) | push-in x1,3 / 54 f, ease-out kuadrat | dissolve 9 f | spot sempit di tabung, sisa ≤0,08 |
| 2 | 0:04-0:08 | Lab `lb_side` | Rafi putar dial ke 1899 (antisipasi 12 f tepat di kata "1899"). Dial menyala | tilt-up + roll 3° | zoom-through ke cahaya dial (15 f ease-in kubik x9) + kilat 4 f | spot hangat dari dial, bayangan dingin |
| 3 | 0:08-0:12 | Colorado `co_wide` | Muncul dari cahaya (pull-out x8→x1,2, 20 f). Petir menyambar, Rafi mundur kaget (+8 f setelah "petir") | pull-out lalu drift pan | dissolve 10 f | sumber = petir + lampu minyak, luminans 0,12-0,2 |
| 4 | 0:12-0:16 | Colorado `co_med` | Siluet Tesla di balik kilat, jalan pelan ke kamera, tangan di belakang. Plat nama "NIKOLA TESLA" masuk dari kiri | dolly x1,15 / 1,5 dtk + whip kecil saat kilat | foreground-wipe: Tesla lewat lensa (12 f) | rim biru petir, wajah hangat lampu |
| 5 | 0:16-0:22 | Colorado `co_two` | **Penjelasan.** Rafi cerita sambil gerak tangan; 4 kilas balik 0,5 dtk (EP1 10 detik, tetes, dino, portal EP2) muncul di sebelah kepalanya sebagai bingkai kecil; Tesla miring kepala | orbit pelan -15° / 4 dtk + push | dissolve 10 f | spot di Rafi; bingkai kilas balik lebih terang (jadi fokus) |
| 6 | 0:22-0:27 | Colorado `co_two` close | Tesla menatap tabung, ambil, putar di cahaya. Tabung bergetar di tangannya (dia mendengar sesuatu). Bicara "mendobrak pintu" | push-in ease-in kubik x1,6 ke wajah/tabung | match-cut bulat: tabung → ayunan | rim, wajah hangat |
| 7 | 0:27-0:33 | Colorado `co_swing` | **Ayunan.** Tesla dorong ayunan kecil sekali, tepat saat kembali; ayunan melonjak tinggi dengan jejak cahaya. Rafi coba dorong terus-menerus: ayunan kacau (lucu) | push-in x1,6 + roll -4° | iris ke kumparan (12 f) | sorot sempit ayunan, vinyet 2x |
| 8 | 0:33-0:38 | Colorado `co_coil` | Tesla nyalain kumparan; busur listrik tumbuh, lampu & botol menyala tanpa kabel. Tesla: "Aku mau lihat mesinmu." Ambil kumparan kecil | punch x2 / 18 f saat petir, pull-out x0,5 | zoom-through ke dial (12 f) | busur = sorot utama; kilat 0,58→0,89 / 4 f |
| 9 | 0:38-0:43 | Lab `lb_end` | Mendarat (Tesla berdiri tegak, tangan di belakang). Lampu LED, HP Rafi ngecas tanpa kabel menyala; Tesla mematung lalu menyentuh HP pelan, "Itu… mimpiku." | pull-out + roll 2°, lalu push ke HP | dissolve 10 f | spot di Tesla & HP; lab ≤0,1 |
| 10 | 0:43-0:49 | Lab `lb_face` | Bayi ngendus kaki Tesla, Tesla jongkok, ulurkan tangan; bayi sundul tangan. Rafi: "catatan gw dimakan dia." Tesla: "Aku tak butuh catatan." Ketuk pelipis | push ke wajah Tesla x1,8 / 40 f | dissolve 9 f | spot di wajah, rim cyan |
| 11 | 0:49-0:56 | Lab `lb_dial` | **Rakit.** Montase 4 potong @0,8 dtk, tiap potong 1 aksi: (a) Tesla pasang kumparan ke mesin, (b) Rafi cabut tabung & taruh di meja, (c) kumparan kedua ditaruh di rak sebagai jangkar, berdengung, (d) dua kumparan berpendar sama, getarannya terlihat sebagai cincin | orbit + push x1,5; tiap potong sudut beda | dissolve 10 f | sumber = kumparan; latar 0,1 |
| 12 | 0:56-1:02 | Lab `lb_side` | Satu dorongan: Tesla ketuk garpu tala, kumparan ikut bergetar, dial berputar sendiri, pintu cahaya terbuka pelan tanpa ledakan; bayi nyundul → petir kecil, semua loncat 6 f, rambut bayi berdiri (komedi) | getar 2D 6 f saat petir, lalu stabil; punch x1,5 | dissolve 10 f | portal = sorot tunggal, hangat |
| 13 | 1:02-1:07 | Lab `lb_end2` | Rafi terpana, Tesla tersenyum tipis, bayi dengan rambut berdiri. "Ini jauh lebih baik." Tahan 1 dtk (hanya Tesla diam) | drift lambat + roll | dissolve 12 f | rim kontur, vinyet |
| 14 | 1:07-1:12 | Lab `lb_dial` | **Kait.** Garpu tala berdenging; lalu nada kedua (lebih tinggi) menjawab. Dial menyorot tahun yang tidak ada angkanya, hanya "??". Rafi & Tesla saling pandang | push cepat ke dial x2,5 | tahan | gelap, simbol "??" menyala |
| 15 | 1:12-1:15 | kartu akhir | "BERSAMBUNG" + nada kedua memudar | statis + sedikit drift | — | gelap |

(15 shot; di v1 ada 15 juga, jadi beban render sama. Shot 5 dan 11 yang paling padat, dibangun dari klip kecil.)

## Aturan dunia cerita (fiksi, bebas, tidak dicek ke sumber)
- Tesla = tokoh cerita pendiam dan tenang. Boleh bilang hal yang tidak pernah dia bilang di dunia nyata.
- "Ayunan", "jangkar", "nada tiap zaman" = hukum seri ini. Konsisten di EP4+ saja.
- Tahun 1899 = hanya latar. Tidak ada klaim sejarah/angka di naskah.
- Kalau mau aman dari "ini salah fakta" di komentar: tulis di deskripsi "cerita fiksi, terinspirasi tokoh sejarah".

## Aset
1. **Tesla** — model v3 ada. Tinggal: tabel ekspresi Tesla di `acting2.js`, pose khas, uji bayangan/cahaya di adegan.
2. **Plat Blender Colorado**: `co_wide`, `co_med`, `co_two`, `co_swing`, `co_coil` (gudang kayu gelap, menara kumparan, ayunan, lampu minyak). Draft ±12 dtk, final ±2,5 mnt/plat.
3. **Plat lab**: ada (`lb_dial`, `lb_side`, `lb_face`, `lb_end`, `lb_end2`, `lb_eras`). Tambahan kecil: rak jangkar, meja HP.
4. **Efek**: busur listrik, kilat 2-nyala-1-mati, cincin getar resonansi (BARU), garpu tala bersinar (BARU), jejak ayunan (BARU), bingkai kilas balik (BARU), partikel atom (ada).
5. **Audio**: dengung kumparan, petir, nada garpu tala (dua nada: menjawab lebih tinggi), Tesla pitch 0,85, bayi 1,55.
6. **Kode**: timeline 30 fps, beat jadi data (kata→frame), skrip `lightcheck`.

## Rencana kerja
1. Konfirmasi naskah v2. 2. Rekam suara Rafi (15 baris), olah pitch Tesla/bayi. 3. Integrasi Tesla ke pipeline + uji draft. 4. Plat Colorado (draft dulu). 5. Timeline 15 shot + 5-6 still per shot. 6. Render 30 fps (±12 mnt). 7. Mix audio.

## Risiko
- Shot 5 (kilas balik) dan 11 (rakit) padat; mitigasi: bingkai kecil dari klip EP1/EP2 yang sudah ada, bukan render baru.
- Busur listrik harus terbaca di 9:16: glow tebal + 2-3 cabang.
- Komedi bayi + petir lucu, bukan menakutkan: petir kecil, rambut berdiri.
- Penjelasan jangan kepanjangan: satu analogi (ayunan), satu demonstrasi, selesai; emosi Rafi lebih penting dari penjelasan.
