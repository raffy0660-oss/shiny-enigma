# EP4 "Berburu Harta Karun": rencana aset (2 Des 2026, art director 3D)

Status: ANALISA + PROTOTIPE. Tidak ada browser yang dibuka (render ep3 jalan). Semua angka waktu render di bawah adalah PERKIRAAN dari angka ep1/ep3, belum diukur. Shader belum pernah dikompilasi di GPU/llvmpipe: hanya `node --check` dan uji JS di node (geometri, tekstur data, uniform, determinisme).

Bahan dibaca: naskah + storyboard Revisi v2 (`ep4_bahan/*.txt`), tiga MP3 (Part 1 186,2 s, Part 2 193,5 s, Part 3 192,2 s, total 571,9 s = 9,5 menit = ±13.700 frame pada 24 fps), buku pegangan, kantor produser, catatan perbaikan, brief AD 3D, analisa Kacaurus dan kamera, kode `_head5.js`, `_ep3_a.js`, `kampung.js`, `gjhouse.js`, `gajelu.js`.

## 0. Keputusan dan temuan yang mempengaruhi aset

1. **Format 9:16 (keputusan Irav, mengalahkan "16:9" di storyboard).** Air terjun dirancang TINGGI dan SEMPIT: tinggi 16 m, tirai 6 m, ngarai melengkung sehingga isi frame vertikal. Dari jarak 24 m (FOV vertikal 40 derajat) seluruh air terjun + kolam masuk satu frame; lebar frame hanya ±10 m, jadi tirai mengisi ±60% lebar. Reveal = tilt dari kolam ke puncak (lihat 1.9).
2. **Naskah vs storyboard soal lokasi pembuka.** VO: "nemu peta ... di gudang tua punya Pak Ambah". Storyboard v2: Scene 1 di interior rumah Satria, "bukan gudang Pak Amba", dan "jangan memindahkan mereka ke gudang". Rencana: gudang HANYA dibuat kecil (opsional, 1 diorama untuk detik 0-14 narasi, lihat 4). Mohon keputusan Irav lewat produser.
3. **Mawar belum siap.** Tidak ada `web/lo/mawar.glb`. Mentahnya (5 file "MAWAR (GEBETAN SATRIA)*.glb", ±2 juta segitiga) ada di folder scratchpad sesi lama (bisa hilang) dan di Drive Irav. Harus disederhanakan (weld, simplify, dequantize, resize 1024, jpeg, target 140k) dan dipasang lewat donor Satria. Ini blocker animator untuk Part 1 scene 4 dan seluruh Part 2-3. Ia butuh foto referensi wajah (`docs/ref/mawar_referensi.png` ada; cek apakah cukup).
4. **Tokoh "PEMILIK RUMAH"** (VO 01:55, Part 1) tidak punya model dan storyboard melarang karakter baru atau dialog tambahan. Usul: pinjam model yang ada (Pak Wowo) di ambang pintu, atau hanya suara + siluet di jendela. Perlu keputusan.
5. Ejaan: naskah "Pak Ambah", kode "Amba". Nama air terjun "Gujale" (naskah) diketik persis, bukan "Gajelu". Kata "Malang" tidak muncul.
6. Peti/emas **tidak ada** di cerita ("jangan mengubah harta karun menjadi emas"). Jadi tidak ada aset peti harta. Benda yang ada: botol + peta, pipa besi, kotak logam kecil, foto lama, dua kertas, selang hijau, batu simbol tiga gelombang.

## 1. Rencana teknis air terjun (three.js r186, WebGLRenderer + EffectComposer)

Prototipe: `web/gjwaterfall.js` (`buildWaterfall(opts)` mengembalikan `{ group, update(t, camera), parts, stats(), setTransparentVisible(v), setSun(dir), impact, lip }`). Bingkai lokal: asal = titik jatuh air di permukaan kolam (y=0), air terjun menghadap +z, tebing di -z. Pakai: `scene.add(WF.group)`, tiap `frame(t)` panggil `WF.update(t, cam)`; letakkan grup di dunia hutan terpisah (mis. x = 600, seperti diorama ep3 di x=300).

**Aturan determinisme (sudah diuji di node):** tanpa `Math.random`, `Date`, `performance.now`, `Clock`. Semua acak dari `rng(seed)` (mulberry32) dan hash bilangan bulat; hasil dua kali build identik (diperiksa: jumlah vertex berbobot sama). Gerak air, spray, kabut, berkas cahaya dihitung di shader murni dari satu uniform `uT` = argumen `t` frame, tanpa state antar-frame, jadi frame acak dan render paralel 3 worker aman. Lapisan yang butuh "umur" (spray, busa mengalir) memakai `fract(seed + t/umur)` atau crossfade dua fasa, bukan integrasi.

### Lapisan (dari belakang ke depan)
| # | Lapisan | Teknik | Segitiga |
|---|---|---|---|
| 1 | Tebing batu berlumut | Heightfield 140x120 (ngarai U, undak strata, tonjolan fbm), warna vertex (batu lavender-hangat + strata oker + lumut hijau pastel di sisi atas/lembap), AO vertex; material `MeshStandardMaterial` + `onBeforeCompile` (`patchRock`): detail normal triplanar dari tekstur data batu, **basah** (atribut `aWet`: albedo x0,66, roughness 0,24 dekat tirai dan garis air), **kaustik** menyala di dinding sekitar garis air | 33.600 |
| 2 | Bongkahan batu | 44 ikosahedron detail 6, dipindah noise 3D, dilas (`mergeVertices`), digabung jadi satu mesh; lumut di normal-atas, basah di bawah; zona bebas (`opts.clear`) di tepi kolam tempat tokoh berdiri | 43.100 |
| 3 | Dasar kolam | Mangkuk -2,6 m, pasir/kerikil, kaustik animasi (fungsi 4 iterasi, tanpa tekstur) | 6.300 |
| 4 | **Tirai air** | 3 lembar `ShaderMaterial` (parallax, kecepatan beda) pada satu geometri 40x90; lintasan parabola (z = zLip + vh*sqrt(2s/g)), melebar ke bawah; shader: koordinat alur `g(s)=0,2*s^0,8` sehingga kecepatan naik ke bawah dan tidak ada distorsi menumpuk, 3 lapis noise memanjang (dua skala + halus) + gumpalan busa bergerak cepat, 4 aliran terpisah di bibir yang menyatu ke bawah, tepi bergerigi (alpha dari ketebalan - renda), normal diganggu streak untuk kilau, tembus cahaya bila matahari di belakang (`pow(dot(-V,L),3)`), fresnel, rim lavender, kilau matahari, memudar ke kabut di dasar | 21.600 |
| 5 | **Kolam** | `Reflector` (refleksi planar 512x512, tanpa MSAA; tokoh ikut terpantul) + shader air: gradasi kedalaman turkuois (peta kedalaman 128x128: tepi tidak bulat, dalam di titik jatuh), 3 normal-map skrol + cincin riak dari titik jatuh + turbulensi, fresnel, kaustik di dangkal, kilau matahari (pemicu bloom), **busa**: radial dari titik jatuh (crossfade dua fasa agar mengalir keluar tanpa melar) + busa tepi dari peta kedalaman, alpha 0 di tepi | 2 |
| 6 | Tanaman tropis | Pakis (14 pasang anak daun, busur) + daun keladi (cuping, tangkai), digabung, warna vertex, **ayunan angin** di vertex shader dari `uT` | 9.700 |
| 7 | Spray | 1.400 sprite instans, posisi balistik dihitung di vertex shader (lahir di cincin titik jatuh, lontar ke atas, gravitasi), alpha naik-turun per umur | 2.800 |
| 8 | Kabut air | 42 sprite besar 3,5-9 m naik pelan (8-14 s), alpha 0,11, lebih bercahaya bila kamera menghadap matahari (`uBack`) | 84 |
| 9 | Berkas cahaya | 10 berkas (2 bidang silang), aditif, gaussian melintang + fade ujung, modulasi "bayangan daun" yang bergerak pelan, memudar dekat kamera (tanpa tepi keras) | 40 |
| 10 | Pelangi tipis | Cincin 115 derajat, spektrum pastel dicampur putih 45%, aditif, opasitas 0,2, menghadap kamera di dalam kabut (artistik, bukan fisik) | 192 |
| | **Total** | | **±117.000** |

Anggaran segitiga ±117k (di bawah 140k satu karakter). Beban lain: 1 Reflector pass (render ulang scene ke 512x512, hanya bila kolam terlihat), 2 tekstur noise 256x256 + 2 tekstur normal + 1 peta kedalaman.

### Perkiraan waktu render (BELUM DIUKUR)
Dasar: ep1/ep3 1080x1920 ±6-7 s/frame (GTAO 2,1 s, Bokeh 1,5 s, bayangan 0,8 s). Tambahan air terjun pada shot lebar penuh: fragmen tirai 3 lapis (±0,5 s), kolam + refleksi (±0,5 s untuk shader, ±0,3 s untuk pass refleksi), sprite kabut/spray overdraw (±0,4 s), berkas (±0,15 s), geometri (±0,2 s) = **+1,5 sampai +2,5 s/frame, jadi 8-9,5 s**. Shot dekat tokoh (air terjun hanya latar) lebih ringan. Air terjun terlihat ±150 detik (Part 3 dari 00:42) = ±3.600 frame, ±9 jam satu worker, ±3 jam dengan 3 worker. Pengukuran wajib begitu render ep3 selesai (lihat 6).

Pengungkit penghemat: `quality` (0,5 = separuh bongkahan/tanaman/sprite/berkas), `reflect:false` (matikan pass refleksi, fresnel jadi warna dasar), `reflectRes` 384, sembunyikan grup di shot yang tidak melihatnya (`group.visible=false`), `parts.mist` dikurangi lewat `instanceCount`.

### Integrasi dengan pipeline kita (penting)
- **GTAOPass dan BokehPass menggambar ulang scene dengan material depth/normal**, jadi tirai/spray/kabut/berkas terbaca sebagai dinding padat (halo AO, DOF salah). Bungkus keduanya: `wrap(ao); wrap(dof)` dengan `WF.setTransparentVisible(false)` sebelum dan `true` sesudah `render` (kode contoh ada di komentar akhir file). Akibat yang diterima: DOF tidak memburamkan tirai menurut jaraknya sendiri.
- Fog scene (`Fog #ebdcc8` di ep3) dipakai tirai dan kolam. Di hutan sinematografer sebaiknya mengganti ke kabut lavender-putih mendekati air terjun (kabut makin pekat bersama suara air, sesuai storyboard).
- `grade` pass yang ada (lavender shadows, creamy highlights, hitam diangkat) langsung berlaku karena semua material menulis warna linear dan melewati OutputPass.
- Bayangan matahari: tebing dan bongkahan menerima/mengecor bayangan dari `WORLD.sun`; `focus(x,z,r)` harus diarahkan ke area tokoh, bukan ke air terjun.
- Jangan panggil `update` dengan waktu nyata; hanya `frame(t)`.

### Risiko jujur
1. Shader belum dikompilasi: kemungkinan ada galat GLSL kecil. Tes pertama di browser (setelah render ep3 selesai) dengan halaman uji `ep4_wf.html` + `tools/ep2/sheet.js`.
2. Sprite kabut/spray tanpa soft-particle: garis potong tepi saat memotong tebing. Mitigasi sekarang: alpha rendah + fade jarak. Perbaikan: target depth setengah resolusi (+0,3 s/frame).
3. Tirai hanya "transparan", belum membiaskan latar. Bagian belakang tirai tampak karena alpha; cukup untuk gaya kita.
4. God rays adalah berkas palsu (bukan volumetrik/post radial). Pilihan lebih mahal: radial blur 24 sampel setengah resolusi (+0,4 s) bila berkas kurang terbaca.
5. Pelangi bersifat artistik; hanya dipakai bila cocok (matikan `rainbow:0`).

### 1.9 Reveal dan komposisi 9:16 (usul untuk animator/sinematografer)
- Matahari: pertahankan `SUN_DIR` film. Beri kamera reveal berada di sisi matahari (matahari di belakang-kiri kamera) supaya turkuois, batu dan wajah tokoh berwarna kaya; berkas cahaya tetap terlihat menyilang di foreground berdaun.
- Urutan: (a) foreground daun + suara air naik, (b) sepotong air terjun di sela batang (vertikal sempit: sangat cocok di 9:16), (c) tilt naik dari kolam ke puncak selama 10-12 s, ≤ 0,1 tinggi-frame/s (aturan kamera pelan), (d) tarik mundur ke shot lebar saat narasi "Sampai akhirnya...". Dari jarak 14 m frame setinggi ±10 m: tilt 12 m dalam 12 s memenuhi batas.
- Foto grup: kamera di tepi kolam (z +9), 6 tokoh dua baris, air terjun di belakang; tokoh berdiri di zona bebas `clear` (default x 0, z 7, radius 3,4).
- Tokoh kecil (±1,6 m) dibanding air terjun 16 m: skala itu sendiri yang membuat "wow".

## 2. Serasi dengan dunia GajeLu (tanpa bertabrakan)

Prinsip: **bentuk realistis, warna dan kontras bergaya.** Air terjun harus terasa "Unreal" dari gerak, lapisan, cahaya, dan skala, bukan dari kontras atau saturasi yang berbeda dari karakter.
1. Satu pipeline cahaya: key hangat `#ffe2c2`, hemisphere lavender `#c7b6e2` (diteruskan ke shader air sebagai `uSkyCol`), rim `#a9b4ff` (`uRim`, fresnel pada tirai dan kolam), bayangan lavender dari `grade`. Sama dengan karakter.
2. Palet pastel: air `#8fe3d2` / `#35a8b0` / `#17687f` (turkuois adalah elemen paling jenuh di frame; ukur saturasi ≤ 105), busa krem bukan putih murni, batu lavender-abu + oker + lumut `#7fa150`. Tidak ada oren menyala.
3. Frekuensi tinggi dibatasi: streak berfrekuensi menengah, tanpa noise per-piksel (bintik terlihat di HP dan merusak kompresi H.264). Tekstur batu memakai bump halus (`uBump 0,55`), bentuk berat dan membulat (selaras kotak/voxel karakter).
4. Hitam tidak mati: AO vertex minimum 0,62; celah tergelap diharapkan luma ≥ 0,11. Highlight: hanya kilau matahari dan puncak busa yang boleh melewati 0,82 dan memicu bloom (threshold 0,88); sisanya p98 ≤ 0,82.
5. Karakter menyatu dengan air: refleksi planar di kolam, busa/riak dekat kaki, kabut lavender-putih mewarnai karakter lewat fog yang makin pekat, rim fresnel karakter tetap (`addRim`).
6. Materi sederhana + kepadatan: batu, lumut, pakis, keladi sebagai aksen; jangan "terlalu asri" (catatan Irav): kurangi `quality` atau `ferns` bila frame terlalu hijau.

## 3. Aset Tripo yang layak (maksimal dua), dengan prompt

Pemilihan: yang paling meningkatkan kualitas dan paling sulit dibuat prosedural. Air terjun TIDAK menunggu Tripo (tebing dan bongkahan sudah prosedural); Tripo hanya menaikkan.

### A. Pohon beringin tua (prioritas 1)
Alasan: lokasi hero Part 1 (VO 02:14 sampai 03:05 ditambah penggalian, ±1 menit di layar), dibandingkan "skala pohon vs karakter", "akar gantung, batang besar" disebut storyboard. Prosedural: batang yang terbentuk dari banyak akar menyatu dan tirai akar gantung mudah terlihat generik/palsu; Tripo kuat di bentuk organik berbelit. Peta di naskah memuat gambarnya, jadi bentuknya harus ikonik.
Ukuran nyata: tinggi total 14 m, diameter tajuk 20 m, batang utama 3,5 m lebar, 140k segitiga setelah pipeline (weld, simplify, dequantize, resize 1024, jpeg), taruh di `web/tripo_env/pohon_beringin.glb`.
Prompt (Inggris):
> A giant ancient banyan tree (Ficus benghalensis, Indonesian "beringin"), one wide gnarled main trunk made of many fused vertical root strands, thick buttress roots spreading over the ground, dozens of long thin hanging aerial roots forming curtains down to the soil, two aerial roots thickened into secondary trunks, a broad dense umbrella canopy of glossy oval green leaves, slightly asymmetric, mossy bark in warm brown and grey tones. Stylized semi-realistic game asset, chunky simplified shapes, soft matte colors, same style as a voxel-like cartoon village. Single object, centered, no ground plane, no background, front facing +Z.

### B. Gugus batu basah berlumut (prioritas 2)
Alasan: dipakai ulang di semua lokasi (tepi kolam, saluran air tua, jalan bambu, sekitar beringin); permukaan berundak yang tidak bisa diperoleh dari heightfield. Tebing utama dan bibir air terjun tetap prosedural (harus pas dengan tirai).
Ukuran: gugus 4 m x 3 m x 2,8 m, 80k segitiga.
Prompt:
> A cluster of five to seven large rounded grey-lavender basalt boulders stacked together with a few flat ledges and small overhangs, dark wet lower parts, soft green moss and small ferns on the upper surfaces, no water, no ground plane. Stylized semi-realistic game asset, chunky bevelled shapes, matte colors, tropical Indonesian stream bank, single object centered.

(Batu simbol tiga gelombang sengaja prosedural: satu kanvas simbol dipakai ulang di peta, saluran, dan batu air terjun agar identik, sesuai storyboard.)

## 4. Daftar lokasi/aset yang kurang (urut prioritas)

| # | Aset | Dipakai | Cara | Catatan |
|---|---|---|---|---|
| 1 | **Air terjun Gujale** (kolam, tirai, tebing, spray) | Part 3, ±150 s | Prosedural (prototipe ada) | Prioritas utama Irav |
| 2 | **Mawar** (`mawar.glb` disederhanakan) | semua part | Pipeline model | Blocker; lihat 0.3 |
| 3 | **Hutan/lereng + rute** (terrain berbukit, jalan setapak, tanah-daun, kanopi, berkas cahaya) | Part 1 akhir sampai Part 3 | Prosedural (heightfield + spline `ROUTE` satu jalur untuk beringin, bambu, saluran, air terjun agar kontinu) | Perlu tekstur tanah (lihat 5) |
| 4 | **Pohon beringin** | Part 1 scene 8-10 | Tripo (3A); cadangan prosedural: batang silinder bercabang + tirai akar tube | Tanda silang, lubang galian berparameter `dig(u)` |
| 5 | **Saluran air tua** (batu berlumut, air tipis mengalir, batu simbol, tulisan petunjuk 2) | Part 2 scene 8-10, Part 3 | Prosedural: spline + sisi batu, air memakai shader kolam versi datar | Simbol tiga gelombang: satu kanvas |
| 6 | **Rumpun bambu** (batang bersambung, daun, tanah kering, jalan menyempit) | Part 2 scene 4-6 | Prosedural InstancedMesh (batang bersegmen + cincin ruas, kartu daun) | Perlu atlas daun (lihat 5) |
| 7 | **Peta dalam botol** (botol kaca, gabus, gulungan yang terbuka, kanvas peta: beringin dengan X, simbol 3 gelombang, gambar lokasi) | Part 1 scene 1-3 | Prosedural (lathe + `MeshPhysicalMaterial`; gulungan = bidang dengan parameter `unroll(u)`; kanvas kertas tua) | Isi peta jangan membocorkan air terjun: usul jalur putus-putus ke tepi kertas |
| 8 | **Pipa besi + kotak logam + foto lama + 2 kertas** | Part 1 scene 10, Part 2 s1-2, Part 3 s1 | Prosedural (silinder 16 cm x 1,2 m, tutup ujung yang bisa dibuka, karat kanvas; kotak berengsel; foto sepia dengan siluet; kertas dengan teks persis dari naskah) | Teks kertas harus tajam dan persis |
| 9 | **Selang hijau "ular"** | Part 2 scene 7 | Prosedural (TubeGeometry melingkar S, ujung nozel) | Dari jauh harus mirip ular |
| 10 | **Interior rumah Satria untuk Part 1** (meja, rak, botol) | Part 1 scene 1-3 | Pakai `buildLiving` di `gjrooms.js` + prop botol | Cek tidak ada pintu/gerbang yang menutup kamera (jebakan ep2) |
| 11 | **Jalan kampung + rumah warga** | Part 1 scene 6-7 | Sudah ada (`gajelu.js`, `gjtripo.js`) | Pemilik rumah: keputusan Irav |
| 12 | **Gudang tua Pak Ambah** | Part 1 detik 0-14 (hanya narasi) | Prosedural kecil: rak, peti kayu, debu, sinar celah | Hanya bila Irav mau; storyboard melarang tokoh di sana |
| 13 | **Sekop/cangkul** | Part 1 scene 9-10 | Prosedural (kayu + besi berkarat) | Dipakai Satria, Ucup, Reyhan |
| 14 | **Overlay foto grup** (polaroid, flash, shutter) | Part 3 akhir | Pasca-proses 2D (editor caption), bukan aset 3D | Bingkai dari frame render beku |
| 15 | **Overlay "BERSAMBUNG..."** | akhir Part 1, 2 | Editor caption | Tidak di Part 3 |

Prioritas 1-3 menentukan kualitas; 4-9 hampir semuanya prosedural dan bisa selesai tanpa kiriman Irav.

## 5. Tekstur dari Irav (opsional, tapi paling terasa)

Kantor tidak mewajibkan kiriman Irav; semua di bawah punya cadangan prosedural. Berikut yang paling meningkatkan hasil (urut):
1. **Batu basah berlumut, seamless, 2048x2048** (albedo sRGB + normal OpenGL Y+ + roughness, JPEG q85, tanpa pencahayaan terbakar). Dipakai tebing, bongkahan, saluran. Saat ini warna dari vertex + detail normal prosedural, tajamnya terbatas pada jarak dekat.
2. **Tanah hutan berdaun kering, seamless, 2048x2048** + varian lumpur basah 1024x1024. Beringin, penggalian, jalan bambu (Mawar takut lumpur: harus terbaca).
3. **Atlas daun tropis RGBA 2048x2048** (keladi, pakis, pisang, daun bambu; PNG dengan alpha, latar transparan). Untuk kartu bambu dan tanaman close-up.
4. **Dinding batu bata/batu tua berlumut 1024x1024 seamless** (saluran air tua).
5. Kulit kayu beringin 1024x1024 vertikal (hanya bila Tripo gagal), karat besi 1024x1024 (opsional), font tulisan tangan TTF untuk kertas petunjuk (bebas lisensi, mis. keluarga yang sejenis "Caveat"; jika tidak ada, kantor memakai Oswald yang sudah ada).

## 6. Langkah berikut dan cara menerima
1. Setelah render ep3 selesai: halaman uji `ep4_wf.html` (build dari `_head5.js` + modul ini), kompilasi shader, ukur waktu per frame di 3 shot (lebar, tilt, foto), `qaScan` bersih, lalu `ukur_video.py` pada frame sampel: kecerahan ±130, kontras ±119, saturasi 80-105, suhu +28, titik tergelap ≥ 0,11, p98 ≤ 0,82 di luar kilau.
2. Uji determinisme: render frame t=150 dua kali (dan setelah frame lain) lalu bandingkan md5 piksel.
3. Bandingkan dengan referensi lewat frame, bukan dari kode (tidak ada referensi air terjun di 34 video; minta analis video memilih 2-3 foto/video air terjun asri dari Drive Irav bila ada).
4. Urutan kerja berikutnya: terrain+rute, saluran air, peta+botol, pipa+kotak, bambu, beringin (Tripo atau cadangan), baru tuning air terjun.

## 7. Yang perlu dikirim Irav (daftar pendek)
1. Keputusan: gudang tua dibuat atau tidak; pemilik rumah (siapa/siluet); isi peta (apakah menampilkan air terjun).
2. Model Tripo: **pohon beringin** (prompt 3A) dan, bila sempat, **gugus batu** (3B). File mentah ke folder baru, saya yang menyederhanakan.
3. Foto/video referensi air terjun yang Irav suka (1-3 gambar) untuk mencocokkan warna dan komposisi.
4. Tekstur (opsional, urutan 1-3 di bagian 5).
5. Foto referensi wajah Mawar versi final (jika `docs/ref/mawar_referensi.png` bukan yang dimaksud) dan model Mawar mentah bila folder lama hilang.

## 8. API hutan + air terjun Part 3 (sinematografer, 4 Des 2026; `web/gjforest.js`)
```js
import { buildForestWaterfall, timeOfDay, FOREST_GRADE, applyForestGrade, TOD_KEYS } from './gjforest.js';
const F = await buildForestWaterfall({ scene, renderer, quality: 1, seed: 7, beringin: true, beringinHeight: 9, shadow: 2048, shadowR: 30, keys: TOD_KEYS });
scene.add(F.group);                                              // bingkai lokal: titik jatuh (0,0,0), tirai menghadap +z, tebing di -z, jalur setapak datang dari +z
const grade = new ShaderPass(FOREST_GRADE());                    // pasang SEBELUM OutputPass (grade resep ep4, deterministik)
// tiap frame(t), t = detik VO Part 3:
const T = F.update(t, camera, focusVec3);                        // matahari, hemisphere, rim, kabut, langit, env, tirai, kabut hutan, berkas cahaya, serbuk, daun jatuh: SEMUA fungsi t
renderer.toneMappingExposure = T.exp;  applyForestGrade(grade.uniforms, T);
// GTAO / Bokeh: bungkus sekali: p.render = (...a) => { F.setTransparentVisible(false); r(...a); F.setTransparentVisible(true); }
```
Bagian lain API: `F.heightAt(x,z)` (tinggi tanah; JALUR NAIK ke +2 m, kamera/tokoh wajib relatif ke sini), `F.pathX(z)` (poros setapak; z=80 awal, z=30 gerbang, z=10 tepi kolam), `F.gateZ` (30,5), `F.symbolStone` ({x:5.6,z:7.4}, batu tiga gelombang), `F.WF` (air terjun: `lip`, `wallZ`, `parts`), `F.timeOfDay(t)`, `F.stats()`, `F.sun/hemi/rim`. Zona berdiri tokoh = lingkaran bebas `clear` (x 0, z 10,6, r 3,6); kamera kolam di z 12-24.

`timeOfDay(t)` (kunci di `TOD_KEYS`, interpolasi smoothstep, murni t; nilai ukur): t <= 42,64 PAGI (el 13, az +62 timur-depan, #ffe6cf x2,5, kabut #cdd3ee 3..56 m pekat, mist 0,95, god rays 0,55, exp 0,66) -> 47,5 SIANG (el 58, kabut tipis 0,25) -> 51,5 SORE AWAL (el 33, az -52, #ffd8a6) -> **54,86 SORE PEAK** (el 19, az -128 kiri-belakang tirai, #ffb676 x3,3, hemisphere #a8b2ff x1,0, kabut #e6c8c6 9..66 m, mist 1,0, god rays 1,0, glow tirai 1,0, exp 0,72) -> 90 PEAK lanjut (el 16) -> 124,34 SENJA (el 11, #ff9e66 x2,8). Azimut 0 = matahari di +z (belakang kamera), -90 kiri, 180 di belakang tebing.

Isi: tebing berundak + sungai atas bibir, tirai 3 lapis (variasi aliran, bagian tipis, alur gelap, buih), kolam + buih cincin, 3 beringin Tripo, ~38 pohon tinggi berlapis, semak, pakis (220), keladi, bambu (7 rumpun), batu berlumut (26), batang tumbang, akar, liana, serasah 5200, kabut hutan 70 sprite, serbuk cahaya 420, daun jatuh 24, berkas cahaya 16. Daun dekat lensa (< 3,6 m) memudar berdither (tak ada daun raksasa menutup frame). Segitiga total ±755 rb (beringin 3 x 140 rb). Uji: `web/ep4_forest.html` (`?still=1..6&t=`, `?cam=` bebas, `?off=nama_mesh`), `scripts/forest_still.js`, `forest_cams.js`, `forest_probe.js`.
