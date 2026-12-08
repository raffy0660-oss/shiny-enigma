---
name: gajelu
description: Proyek animasi "Kampung GajeLu" milik Irav. Berisi karakter 3D Tripo (voxel), Kampung GajeLu 3D sesuai denah, kit aset Blender dan Tripo, sistem wajah animasi, rig dan retarget gerakan, pencahayaan sore ala Kacaurus, render vertikal 1080x1920, voice over, dan storyboard "Bang Jagang Bang". Pakai skill ini setiap kali Irav meminta video, adegan, latar, karakter, atau aset Kampung GajeLu. Jawab dalam Bahasa Indonesia.
---

# Kampung GajeLu: panduan kerja

Paket ini membawa seluruh proyek, jadi sesi baru bisa langsung lanjut tanpa membangun ulang.
Penggunanya Irav (Indonesia). Selalu jawab dalam Bahasa Indonesia. Dia biasanya chat dari HP.

## 0. Mulai di mesin baru

```bash
# kode + dokumen ada di repo ini (.claude/skills/gajelu). Model berat TIDAK di git:
#   web/lo/*.glb (karakter) dan web/tripo_env/*.glb (lingkungan) -> ekstrak dari PROYEK_GAJELU_SKILL.zip (gajelu/web/lo, gajelu/web/tripo_env)
#   Mentahnya (2 juta segitiga, belum disederhanakan) ada di Google Drive Irav: "PROYEK GAJELU.zip" (Asset Model + Asset Lingkungan).
cp -r .claude/skills/gajelu ~/gajelu && cd ~/gajelu     # lalu taruh web/lo + web/tripo_env di sini
bash scripts/setup.sh                 # three@0.186.0, pakai playwright bawaan kalau ada (cloud), ENV_list.json
bash scripts/serve.sh 8770            # serve web/ (WAJIB sebelum render)
node scripts/still.js latar.html /tmp/a.jpg "w=540&h=960&loc=A"   # tes: render latar A
```

Skill pendukung (three.js, Blender, hyperframes, gsap, dunia-3d, threejs-aaa-graphics-builder, video, YouTube) sudah terpasang di `.claude/skills/` repo ini.

Render memakai Chromium headless dengan WebGL lewat Mesa llvmpipe (`scripts/launch.js`), jadi tetap jalan tanpa GPU, termasuk di HP (Termux + PRoot Ubuntu ARM64). Kecepatannya sekitar 1 s/frame di 540x960 dan 6–7 s/frame di 1080x1920.

## 1. Gaya wajib (preferensi Irav)

- **Lokasi:** perkampungan Indonesia. **Cahaya: sore hangat (golden hour)**, kecuali Irav minta malam.
- **Grafik:** matte pastel ala Kacaurus. Hitam diangkat, putih lembut, bayangan lavender, sedikit kabut hangat, glow tipis, dan tidak terlalu tajam. Warna sedikit lebih hidup seperti video referensi berbahasa Inggris. Detail grading ada di `web/_post2.js`, dan angkanya di `docs/ANALISA_KACAURUS.md`.
- **Karakter harus menyatu:** bayangan matahari asli, bayangan kontak di kaki, dan AO. Arahkan matahari supaya bayangan terlihat dari kamera (`SUN_DIR` di `web/gajelu.js`). Bayangan yang tertutup badan membuat karakter terlihat melayang.
- **Format video:** 9:16, **1080x1920**. Caption boleh dipakai: Oswald kapital, bayangan lembut, label nama pembicara berwarna.
- **Hindari:** film grain (terlihat bintik-bintik di HP), lingkungan terlalu kosong, dan tanaman terlalu banyak. Irav pernah bilang "terlalu asri", jadi seimbangkan antara rumah yang padat dan tanaman sebagai aksen.
- Detail lain ada di `docs/style-defaults.md`.

## 2. Isi paket

| Folder | Isi |
|---|---|
| `web/lo/*.glb` | Karakter Tripo yang sudah disederhanakan (sekitar 135 ribu segitiga): adit, reyhan, satria, wowo, budi, wati, pakrt, ucup, plus motor_adit dan motor_rt |
| `web/tripo_env/*.glb` | Aset lingkungan Tripo dari Irav: rumah_satria (dengan Warung Mak Wati), rumah_budi, rumah_pak_rt, rumah_kecil, rumah_tingkat_npc, pos_ronda, pohon_gede, pohon_kelapa, pohon_pisang, tiang_listrik. Hasil potongan lembar: asset_jalanan_XX, asset_random_XX, asset_rumput_XX, asset_semak_XX, umkm_indonesia_XX |
| `web/assets/*.glb` | Kit buatan Blender (cadangan): rumah_kampung, pos_ronda, warung_mak_wati, patung_peluit, bengkel_standar, tiang_listrik, polisi_tidur, gerobak_bakso, rambu_zona, dan tanaman (pohon_mangga_1-3, pohon_pisang, pohon_kelapa_1-2, semak_*, pagar_tanaman, rumput, pot_bunga) |
| `web/gajelu.js` | Kampung GajeLu 3D yang dibangun dari denah, dengan matahari, langit dan env map. `focus(x,z,r)` mengikuti bayangan per shot |
| `web/gjtripo.js` | **Dipakai sekarang.** Menukar dunia ke aset Tripo: rumah (rumah_kecil / rumah_tingkat_npc untuk rumah umum; rumah_satria, rumah_budi, rumah_pak_rt untuk rumah bernama), pos_ronda, tiang listrik (pasangan tiang + kabel), pohon_gede/pisang/kelapa, asset_semak, gerobak bakso (umkm_04), rambu (jalanan_02), warung (umkm_09), plus dressing jalan (lapak UMKM, tabung gas, galon, motor parkir, cone, rumput). `DEFAULT_CLEAR` = lingkaran bebas pohon di titik kamera. Yang tidak punya versi Tripo tetap kit Blender: polisi tidur bertingkat, patung peluit, bengkel, rumah luar inti |
| `web/gjassets.js` | Versi lama (kit Blender saja) |
| `web/facegrid.html` | Render ortografis bergrid untuk mengukur kotak wajah (`?n=wati,pakrt&x0=&x1=&y0=&y1=`) |
| `web/_head5.js` + `_main5.js` | **Sampel 5 detik** di dunia Tripo dengan 8 tokoh + 2 motor. Gabungkan dengan `scripts/build_sample.sh` → `web/sampel5.html` |
| `web/jrig.js` | Pemuat karakter, **wajah lukis animasi** (`FACES`), pose aim/IK, retarget klip (`makeSource`/`clipPose`), rig untuk model tanpa tulang (`loadChar(name,{donor:'satria'})`), dan pemuat motor |
| `web/latar.html` | Render 5 latar (`?loc=A..E`), sudah memakai `gjtripo.js` |
| `web/_head2.js` + `_post2.js` + `_main3.js` | Adegan tes 9 detik "Bang Jagang Bang". Gabungkan dengan `scripts/build_scene.sh`, hasilnya `web/jagang9.html` |
| `web/capover.html` | Lapisan caption PNG transparan (ditumpuk dengan ffmpeg) |
| `blender/` | `rumah.py`, `props.py`, `veg.py` (kit aset), `envprep.py` (sederhanakan aset Tripo dan potong lembar aset), `dec.py` (sederhanakan karakter), `rigtransfer.py` |
| `denah/` | Denah Kampung GajeLu, keterangan 21 lokasi, denah rumah Satria, dan generatornya |
| `audio/vo_full.m4a` | Voice over episode 1 (81 detik) + `vo_words.json` (timestamp per kata) |
| `docs/` | Analisa 34 video referensi, storyboard, gaya, dan contoh tes video. **`docs/ANALISA_KAMERA.md`: cara bercerita dengan kamera dari 34 video "Referensi Detektif" + aturan kamera GajeLu (baca sebelum merancang shot)** |
| `tools/` | Alat analisa referensi: `camanalyze.py` (gerak kamera 60 fps per frame + potongan), `filmstrip.py` (1 frame/detik + panah gerak + kata), `aggregate.py`, `hooks.py` |
| `skills/` | Skill three.js, Blender, hyperframes, video dan YouTube yang dipakai proyek ini |

## 3. Tokoh

| Tokoh | File | Catatan |
|---|---|---|
| Satria (MC, narator) | satria.glb | Rig Tripo + **6 klip**: greet_03, laugh_01, look_around, run, sit, walk. Klip ini dipakai semua tokoh lewat `clipPose` |
| Reyhan | reyhan.glb (`rotY:-PI/2`) | Kepala TV. Layar TV bisa berekspresi, mata dan mulut ada di bawah TV. Saat teriak, **tangan di samping badan** |
| Adit | adit.glb | Berkacamata (mata digambar di lensa). Naik motor_adit |
| Pak Wowo (ayah) | wowo.glb (scale 1.95) | Helm tabung gas, wajah kocak (happyEyes, gigi tonggos) |
| Budi | budi.glb | Tanpa rig, jadi diberi tulang Satria: `loadChar('budi',{donor:'satria',srcRotY:-PI/2})` |
| Bu Wati, Pak RT, Ucup | wati / pakrt / ucup | Tanpa rig dan menghadap +x. Pakai cara donor yang sama. Wati galak, Ucup imut, Pak RT berwibawa dan diam-diam pendiri Komunitas Hihuu |

Wajah Wati, Pak RT, Ucup sudah diukur (29 Nov): Wati punya **kacamata model** (pupil digambar di lensa, `glasses:true`), kumis Pak RT menutupi mulut (mulut mengintip di bawahnya), poni Ucup menutupi alis (mata kecil tepat di bawah poni). Ketiganya memakai donor Satria dengan `srcRotY: -PI/2` (termasuk Ucup). Skala: Wati 1.68, Pak RT 1.8, Ucup 1.38. **Reyhan tanpa mata** (permintaan Irav): ekspresinya lewat layar TV + mulut saja.
Revisi Irav (29 Nov): **Budi** muka *plenger* sesuai referensi Irav: mata kotak putih besar, pupil kecil juling (`derp`, `pupilK`), mulut mangap satu gigi tonggos + iler di sudut (`defMouth:'derp'`), blush kecil di pipi luar (`blushAt`); mulut bawaan Tripo ditutup tambalan warna kulit (`cover`, warna diambil dari tekstur lewat `skinProbe`). **Ucup** memakai **set ekspresi chibi** dari lembar referensi Irav (`chibi:true`, `CHIBI` di `jrig.js`): normal, senang, ketawa, kaget, shock, marah, malu, lelah, sedih, kesal, bingung, curiga, cemas, sokkeren, putusasa → `setFace({ expr: 'ketawa' })`. Mata digambar **di kulit tepat di bawah poni**, jadi poni 3D asli yang menutupi bagian atas mata. JANGAN menempel mata/helai rambut palsu di depan rambut (Irav: "kerasa banget tempelannya"). Mata rata di atas (kelopak gelap), pupil menggantung dari kelopak; kelopak setengah = bagian putih dimulai lebih bawah, tanpa tambalan kulit. Tanda efek (urat, ?, Zz, keringat, kilau) di bidang depan rambut. Mulut kecil pink dekat dagu. Contoh: `docs/ekspresi_ucup.jpg`, uji: `exprsheet.html?n=ucup`. **Bu Wati** (emak) galak: `defBrows:'angry'`, `defMouth:'frown'`, alis tebal (`browW`), mulut tepat di bawah kacamata (y≈0,687).
Catatan teknis: raycast ke mesh hasil donor kadang meleset atau masuk ke rongga mulut model, jadi `probeY` harus di area kulit rata (Budi 0.632), dan ada cadangan `surf()` dari verteks bind-pose.

Wajah: model Tripo sengaja dibuat tanpa muka. `FACES` di `jrig.js` menentukan kotak wajah (x0..y1), posisi mata dan mulut, lalu `setFace({mouth, open, blink, look, brows, blush, ...})`. Jaga posisi mata dan mulut tetap wajar, karena Irav pernah mengoreksi mata dan mulut Satria yang terlalu tinggi. Untuk model baru, ukur wajah dengan render ortografis bergrid (`facegrid.html`). Gerak mulut mengikuti energi suara (`vo_env.json`, 24 fps).

### Pustaka gerakan (92 klip) — 29 Nov
`web/motions/mawar_motions.glb` (13 MB) = semua animasi dari Drive "PROYEK GAJELU/Asset Model/MAWAR (GEBETAN SATRIA) 1-5.glb" (dibuat `tools/mergemotions.js`: hanya kerangka + rotasi + translasi Hip). Kerangka 78 tulang **sama persis** dengan semua tokoh GajeLu, jadi `const M = await loadMotions(); clipPose(C, M, 'cheer', t)` bisa dipakai untuk siapa saja. Cek pose: `motionsheet.html?n=budi&m=cheer,sob`.
Klip: swim clap bow football_catch dance_01..06 cry swagger jump dribble hit_to_body_01/02 wait complain_01/02 sing_01..04 run cast_a_spell greet_01..04 make_a_call_01/02 front_kick_01/02 flee_01/02 basketball_shot box_01..03 scratch frightened turn scared_01/02 jump_rope_01/02 laugh_01/02 surf fire idle angry_01..03 fold_arms walk frustrated_01/02 football_pass hug agree depressed freaky run_upstairs lift_heavy dig climb afraid chop wave_goodbye_01/02 warm_up fall dive play_mobile_game crossover_dribble sob pitch_baseball defeat_02/03 sit hit_to_head standing_relax flip look_around slash jump_down cheer volleyball football_save press-up heart_pose.
**Mawar** (gebetan Satria) = tokoh baru; referensi `docs/ref/mawar_referensi.png` (topi kucing, rambut panjang, rok gelap). Mesh aslinya 2 juta segitiga — perlu disederhanakan (`blender/dec.py`) sebelum dipakai di adegan.
**Set 20 ekspresi** (Satria + Budi, `exprStyle:true`, `EXPR` + `drawExprFace` di `jrig.js`): neutral cool smug bored annoyed surprised shocked happy laughing sly serious determined thinking confused embarrassed sad crying angry tired excited → `C.setFace({ expr: 'smug', open: bicara })` (`open` > 0,15 pada ekspresi bermulut datar = mulut bicara). Uji: `exprsheet.html?n=satria&e=neutral,cool,...&fy=0.66`. Pose tangan di lembar (bored = tangan di pipi, thinking = tangan di dagu, tired = tangan di mulut, excited = kepal) dibuat di adegan dengan IK.
Referensi wajah: `docs/ref/ekspresi_satria.png` (20 ekspresi Satria), `docs/ref/ekspresi_ucup_ref.png`, `docs/ref/ekspresi_budi.png`, `docs/ref/budi_plenger_ref.png`.

## 4. Dunia dan latar

- Rumus denah ke 3D: `X(mx)=(mx-800)*0.035`, `Z(my)=(my-1300)*0.035` (meter). Jl. Jagang Raya membentang di sumbu z (x=0). Gang Mawar di z=-16.8, Gang Melati di z=5.6.
- 5 latar episode 1 (`latar.html?loc=`):
  - **A** Jl. Jagang Raya: polisi tidur bertingkat, pos ronda (prank dan ending)
  - **B** Gang Mawar depan rumah Satria + Warung Mak Wati (narator)
  - **C** Tiang listrik miring + Bengkel Spesialis Standar ("kantor" Budi)
  - **D** Depan rumah Pak RT + patung peluit raksasa (konfrontasi)
  - **E** Pemandangan udara kampung
- **Sudah (29 Nov 2026):** bangunan & tanaman `gajelu.js` ditukar ke aset Tripo lewat `gjtripo.js`. Aset Tripo ±1 unit, **depan = +z** (cek `gallery.html?yaw=0`), dipusatkan lalu diskala ke meter (`PROP_H` = tinggi target). Rumah dipaskan ke petak (`w`, `d` dari `house()`), rumah umum dicerminkan acak supaya tidak kembar. Aset rusak/terpotong, jangan dipakai: umkm_indonesia_05, umkm_indonesia_06, asset_random_01, 05, 07, 08. Tulisan di model Tripo sering kabur, jadi timpa dengan papan teks kanvas kalau terlihat dekat.
- rumah_tingkat_npc sudah membawa pohon voxel di halamannya; bisa menutupi tokoh, jadi cek framing.

## 5. Alur render video

```bash
bash scripts/build_scene.sh
node scripts/render.js jagang9.html out/frames 0 9 24 1080 1920
node scripts/render.js capover.html out/cap 0 9 24 1080 1920        # caption (PNG transparan)
ffmpeg -i audio/vo_full.m4a -ss 0 -t 9 vo.wav
ffmpeg -framerate 24 -i out/frames/f_%05d.jpg -framerate 24 -i out/cap/f_%05d.png -i vo.wav \
  -filter_complex "[0][1]overlay=format=auto,format=yuv420p[v]" -map "[v]" -map 2:a -c:v libx264 -crf 20 -r 30 -c:a aac -shortest out.mp4
```

Pembagian voice over episode 1: 0–3,0 detik teriakan Reyhan "Bang, jagang bang!… HIHUU!" (suara asli dari klip), mulai 2,94 detik narasi Satria "Entah siapa yang memulainya…". Pemetaan narasi lengkap ke latar ada di `docs/storyboard.txt` dan di bagian 4.

### Animasi 20 detik "Bang Jagang Bang" adegan 1–3 (`bjb20.html`, 29 Nov)
```bash
bash scripts/build_20.sh                                   # _head5.js + _main20_a.js (cast/helper) + _main20_b.js (adegan)
node web/_speedcheck.mjs                                   # (dari web/, NODE_PATH=../node_modules) cek kamera pelan
node scripts/render.js bjb20.html out/f20 0 20.6 24 1080 1920
ffmpeg -ss 0 -t 20.6 -i audio/vo_full.m4a -af "afade=t=out:st=20.2:d=0.4" vo20.wav
```
- Struktur: hook (flash-forward prank) 0–2,95 → Satria narasi di pos ronda (Budi mengintip) → menunjuk jalan, kamera ikut → ulangan prank yang dijelaskan narasi → HIHUU di 16,88 (jeda hening sebelumnya) → Adit **wheelie + asap knalpot** (ide Irav) → "satu kampung langsung tertawa".
- Kamera: `web/cam20.js` (keyframe) lewat `web/camtrack.js`; 3 potongan bersih saat ganti pembicara, tanpa whip.
- Dua kejadian prank diparameterkan (`E1`, `E2`: waktu teriak, berhenti, cek standar, tendang, HIHUU, gas). Wheelie = grup `WH` berporos di kontak ban belakang. Asap = sprite yang posisinya dihitung murni dari waktu (aman untuk render paralel). Asap memudar kalau dekat kamera (`ss(0.8, 2.2, jarak)`) — tanpa itu, asap wheelie pertama melayang ke depan kamera Satria dan frame jadi gelap.
- `vo_env_full.json` = energi VO 81 detik (yang lama hanya 9 detik).

### Cahaya (revisi 29 Nov)
Irav: "jangan terlalu terang" lalu "hawanya tetap oranye kayak Kacaurus". Jadi: **hangat oranye, tapi tidak silau**.
Matahari `#ffbb7a` x3,5 (dulu x5 = silau), hemisphere lavender/hangat x0,95, langit sore oranye dengan cakram matahari diredam, awan `#ffd9b8`, kabut `#f0c79f`, exposure 0,92, bloom 0,2/0,5/0,88, grading hangat 1,06/1/0,9, saturasi 1,25.
Hasil ukur: kecerahan 131, kontras 140, hangat +45, 0% piksel mentok putih. Cek ulang angka ini (`hooks.py`/skrip ukur di `tools/`) tiap kali cahaya diubah.

### Sampel 5 detik (`sampel5.html`)
```bash
bash scripts/build_sample.sh
node scripts/render.js sampel5.html out/frames 0 5 24 1080 1920      # ±10 s/frame di 4 core
ffmpeg -ss 0 -t 5 -i audio/vo_full.m4a -af "afade=t=out:st=4.55:d=0.45" vo5.wav
ffmpeg -framerate 24 -i out/frames/f_%05d.jpg -i vo5.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -shortest sampel5.mp4
```
Shot: 0–1 Reyhan teriak (mulut ikut VO) · 1–1,75 kaki Adit ke standar · 1,75–2,95 HIHUU (Reyhan, Wowo, Wati, Ucup lompat; Adit blush) · 2,95–5 Satria narasi depan pos ronda, Pak RT diam di belakang, Budi mengintip. Caption digambar di halaman (`captions=0` untuk mematikan). **Mulut** semua yang bicara/teriak mengikuti energi VO (`talk(t)` dari `vo_env.json`). **Tangan** lewat IK (`arm`, `at`, `pointAt`, `handsOnHips`, `armsCrossed`, `clap`, `rubHands` di `_main5.js`): Wati kacak pinggang lalu acung kepalan, Wowo menunjuk Adit + pegang perut, Ucup tepuk tangan, Reyhan menunjuk kaki Adit (saat teriak tangan tetap di samping badan), Adit tutup muka malu, Satria tangan terbuka + menunjuk jalan pakai tangan kanan (sisi jalan), Pak RT melipat tangan, Budi menggosok tangan. Tangan yang menunjuk harus dari sisi yang sama dengan targetnya, jangan menyilang badan. Debug kamera: `?cam=x,y,z,tx,ty,tz,fov&raw=1`.

## 6. Jebakan yang sudah ketemu
- **Mulut tidak bergerak** (keluhan Irav di sampel5, hook Reyhan): `drawFace` dulu memaksa mulut 'shout' minimal 85% terbuka, jadi env suara tidak terlihat. Sekarang minimal 10% ('shout') / 25% (lainnya), dan `talk(t)` = volume x getaran suku kata (~6/detik). Selalu cek bukaan mulut per frame (crop wajah) sebelum render.
- Irav: jangan kebanyakan transisi/potongan; utamakan pergerakan kamera.
- Irav: kurangi transisi whip yang pakai suara "woosh" (tidak nyaman).
- Irav: **SFX pakai skill Sonilo (`video-to-sfx`) — HANYA untuk video full, jangan untuk sampel.** Di versi full: setiap aktivitas yang seharusnya bersuara diberi suara (mesin motor mendekat/idle/geber, rem, klik standar, langkah, tepuk tangan, tawa/sorakan warga, ban berdecit, knalpot meletup, ambience kampung), pakai `segments` berwaktu sesuai aksi. **Suaranya harus jelas terdengar**: campur di bawah VO tapi jangan tenggelam (SFX ±-14 dB saat narasi, ±-6 dB saat HIHUU/aksi tanpa narasi). Sonilo sudah tersambung lewat proxy (`SONILO_API_KEY=sk-dummy sonilo ...`, cek gratis: `sonilo account`); jatah gratis video-to-sfx tinggal 1 (per 29 Nov), panggilan berikutnya berbayar.
- Irav: **watermark "GajeLu"** ("Gaje" putih + "Lu" oranye `#ffa630`, tanpa spasi, Montserrat 900, kiri atas) — bukan "KAMPUNG GAJELU". Caption: label nama berupa pil berwarna dengan teks gelap, cukup besar, dan **diberi jarak** dari teks caption (`pill()` + `watermark()` di `_main20_b.js`; selalu `save/restore` atau set `textAlign` supaya perataan tidak bocor ke frame berikutnya).
- Irav (feedback sampel 20 dtk): tokoh jangan cuma diam (beri aksi/jalan/gestur); narasi = adegan lain (mis. Satria jalan-jalan sambil cerita); kamera **diam dulu, beberapa kata kemudian zoom jelas ke pembicara** (bukan zoom kecil monoton); zoom out cepat di punchline; jangan ada shot yang diam lama atau zoom lama — selalu berganti ala Kacaurus/video Inggris; wheelie Adit diambil **dari depan** supaya wajah malunya terlihat; penjelasan ulang kejadian = **flashback hitam-putih**.
- Irav: **gambar mengikuti narasi kata per kata**: kata "motor" → gambar motor; narasi ganti topik → gambar ikut ganti (potongan bersih atau gerak kamera yang enak); jangan lama di satu adegan. Boleh POV orang pertama (mis. Adit di atas motor yang standing), lalu pindah ke orang ketiga dari depan untuk wajahnya. Susun dulu daftar shot per kata dari `audio/vo_words.json` sebelum menulis keyframe.
- Irav: **semua tulisan harus tajam & benar** (Tripo membuat huruf buram / salah, mis. "POS KONSA"). Papan dicari otomatis (`signspecs.json` → `signfit.html` deteksi warna + 5 raycast untuk posisi/kemiringan → `signs.json`), lalu `gjtripo.js` menimpanya dengan panel warna 100 % + teks kanvas 1024 px (`SIGN_TEXT`). Teks sekarang: POS RONDA, JADWAL RONDA, WARUNG BU WATI (rumah Satria), NASI GORENG, ES TEH, BAKSO, WARUNG BU SRI, menu SEDIA, ZONA RAWAN HIHUU / AWAS! RAWAN HIHUU. Papan baru: tambah entri spec (region kasar dari `signgrid.html?f=tripo_env/<aset>.glb`) + teks, jalankan `tools/getresult.js ... signfit.html web/signs.json`.
- Irav: kerumunan "20 orang" = 5 tokoh utama di depan + **siluet hitam berlari** di belakang (bukan klon tokoh).
- Jalan: tekstur aspal 1 ubin = 4 m, di-tile per ruas (`tiled()` di `gajelu.js`); dulu 1 ubin direntang ±73 m sehingga terlihat belang.
- Irav: **gerak kamera jangan cepat-cepat** (lihat aturan 0 di `docs/ANALISA_KAMERA.md`).
- Irav: **kalau tokoh bicara, kepalanya ikut bergerak sedikit** (angguk per suku kata, miring per frasa, sedikit menoleh) — pakai `speakHead(C, t, amt, seed)` di `_main5.js`, jangan kepala diam kaku. Aturannya **1 kata = 1 gerak mikro** (angguk/miring/menoleh kecil, arah beda tiap kata, naik ±70 ms lalu meluruh ±200 ms), dipicu waktu mulai kata dari `audio/vo_words.json` + lonjakan volume untuk teriakan yang tidak tertranskrip. Di dalam kata ada **denyut suku kata** yang lebih kecil (±1/3, jumlah suku kata = kelompok vokal, disebar sepanjang durasi kata). Mulut + kepala + tangan bergerak bersama saat bicara.

- Server `http.server` sering mati setelah sesi berganti. Jalankan lagi `scripts/serve.sh`.
- Jangan `pkill -f` dengan pola yang ikut cocok dengan perintah sendiri, karena shell-nya ikut terbunuh. Pakai `pgrep` lalu `kill <pid>`.
- GLB Tripo memakai **EXT_meshopt_compression** yang tidak bisa dibuka Blender versi ini. Buka dulu lewat three.js (`decode.html` + `decode.js`), lalu sederhanakan dengan `blender/dec.py` atau `envprep.py`.
- Lembar aset Tripo menyusun baris gambar bertumpuk. Pisahkan dengan konektivitas mesh + pengelompokan kotak batas (`envprep.py ... split`).
- Bayangan VSM gagal di llvmpipe, jadi pakai PCF. Rim light directional ikut menerangi tanah, jadi pakai rim fresnel di material karakter (`addRim`).
- Halaman berat (5 karakter + kampung) butuh 1–3 menit untuk dimuat. Timeout skrip sudah 900 detik. Di cloud Claude Code (4 core) sampel5 dimuat ±25 detik.
- Konektor Google Drive hanya bisa unduh file ≤10 MB. Zip Drive yang dibagikan lewat link bisa diunduh langsung: `curl -L "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`.
- Lembar aset Tripo dan rumah: jangan pakai InstancedMesh untuk aset berat (tidak bisa di-cull); `gjtripo.js` memakai clone per objek supaya frustum culling jalan.

## Update 29 Nov 2026 (malam)
- **Kepala kaku (donor rig)**: `loadCharFromDonor` di `web/jrig.js` mencari leher asli tiap model (irisan tersempit di sekitar sendi Head donor), mengukur lebar muka, lalu semua verteks di atas leher dan di dalam lebar muka (ditambah semua yang di atas sendi kepala) 100% ikut tulang Head. Pulau mesh yang mayoritas ikut kepala juga dikunci utuh. Verteks yang dekat tulang lengan di bawah sendi kepala tidak ikut dikunci, supaya bahu tidak jadi "sayap". `?nolock=1` di motionsheet mematikannya untuk perbandingan. Close-up cek: `motionsheet.html?n=pakrt&close=1.8&m=...`.
- **Pak RT tanpa emote/klip**: semua gerak manual (IK). Jalan = langkah IK prosedural + bob + ayunan tangan (`performPakRT`).
- **Kerumunan = satu massa hitam** (ref Irav): 24 siluet (MeshBasic #0b0a0e, tanpa wajah) dalam formasi rapat 3 baris (jarak 0,34 m, bahu tumpang tindih), di belakang 4 karakter utama, berlari bersama sebagai satu rombongan; kaki memudar transparan (shader `vWY`). Jangan pakai clone berwarna.
- **Budi ngintip tiang Gang Mawar**: tiang asli di (-2,70; -16,50), 0,2 m. Budi berdiri 0,62 m di belakang tiang (menjauhi Satria) dan condong ke samping; jangan pakai `GM.pole` lama.
- **View culling (`web/cull.js`)**: tiap frame, dari kamera yang benar-benar merender: objek kampung di dalam frustum (FOV ×1,12) digambar; di luar frustum tapi bayangannya bisa jatuh ke layar = hanya ke shadow map (layer 2); sisanya tidak digambar. Dihitung ulang tiap frame, jadi kamera cepat aman. Hasil identik piksel (selisih 0,00), 5–13% lebih cepat. `?nocull=1` untuk mematikan. Biaya per frame 1080x1920: GTAO ±2,1 s, Bokeh ±1,5 s, bayangan ±0,8 s.
- **Close-up di 9:16**: FOV horizontal sempit, jadi `face()` memakai jarak ×1,55 (kepala ±40% lebar layar saat punch-in). `scripts/diag.js` = raycast oklusi + ukuran kepala per shot tanpa render.
- **Pipeline semalam**: `scripts/pipeline_ep1.sh` (render 3 proses bisa dilanjut → encode → Sonilo `video-to-sfx` dengan `sfx/segments.json` (29 segmen) → mix VO -16 LUFS + SFX -19 LUFS dengan ducking ringan → `out/ep1_final.mp4`).
- **Retarget proporsi (fitSkeletonToBody, jrig.js)**: model tanpa rig (pakrt, budi, wati, ucup: 0 skin) meminjam skeleton Satria, tapi sendinya disetel ke tubuh masing-masing: bahu = titik di mana badan berhenti turun ke pinggang (diukur di bawah kepala, aman untuk rambut afro dan lengan baju gembung), pergelangan = titik lengan berubah jadi telapak pipih, siku = proporsi donor, pinggul = rasio lebar panggul, pergelangan kaki = telapak. Orientasi tulang tetap milik donor, jadi retarget rotasi rest-delta (`clipPose`) tidak berubah; bind inverse dihitung ulang; tidak ada scale tulang yang disalin. Kunci: tangan dan kaki kaku, perut tidak boleh ditarik tulang lengan, lengan tidak ditarik badan, kepala/telinga kaku. `?nofit=1` untuk membandingkan.
- **Mix SFX (ep1, 29 Nov)**: Sonilo menghasilkan SFX yang rentang dinamikanya lebar (motor bebek lewat -41 dB, sorakan -18 dB). Sebelum mix, SFX diratakan dengan `dynaudnorm` (g=11, m=14), lalu loudnorm -18 LUFS, ducking ringan di bawah VO (ratio 2), dan VO -16 LUFS. Hasil total -14,6 LUFS, peak -3 dBFS, dan SFX pelan tetap terdengar.

## Anti-glitch (30 Nov, dari analisa video ep1) — WAJIB untuk episode berikutnya
Temuan di ep1: 15 frame "nyelip", ±60 sentakan pose, dan getaran di 838 frame. Aturannya:
1. **Tidak boleh ada celah antar-shot.** `shotAt(t)` = shot terakhir yang `t0 <= t` (jangan cari `t < t1`). Celah 0,02 s saja sudah cukup membuat 1 frame memakai shot terakhir video.
2. **Batas Nyquist 24 fps = 12 Hz.** Semua osilasi (guncangan kamera, gemetar, getar motor, chatter) harus di bawah ±6 Hz (`sin(t*k)` dengan k ≤ ±35). Guncangan memakai campuran 2 sinus pelan.
3. **Tidak ada transisi 1 frame.** Pulse kepala per kata/suku kata naik minimal 0,1 s. Perubahan arah badan/pose memakai `ss()` atau `lerpAng()`, bukan `t > X ? a : b`.
4. **Penghalus pose temporal** (`poseAt(t)` di `_mainFull_b.js`): pose = rata-rata berbobot 1-4-6-4-1 dari t±2 frame. Murni fungsi t, jadi render paralel tetap aman. Teleport > 0,5 m, perubahan visibility, dan pengendara di atas motor tidak di-blend. Kamera dihitung setelah filter. `?nofilter=1` untuk membandingkan.
5. Prop yang menempel ke tangan (peluit) diposisikan setelah filter (`placeWhistle`).
6. **Label penutur caption dikunci ke baris caption**: `speakerAt(t0 + 0.05)` dengan t0 = waktu caption muncul, bukan `speakerAt(t)`. Di ep1, 9 baris (62 frame) ekornya berganti jadi SATRIA karena jendela bicara (SPK) berakhir sebelum caption berikutnya, misalnya BUDI "IYA, PAK.".
7. **Perpindahan status harus dianimasikan** (turun/naik motor, duduk-berdiri, masuk/keluar adegan): penghalus pose sengaja tidak mem-blend lompatan > 0,5 m (supaya teleport tidak meluncur), jadi transisi seperti Pak RT turun motor (ep1 54,38 s) wajib diberi animasi ±0,5 s di aksinya.
8. QA sebelum render final: `tools/qa/` (lihat README). Hasil ep1 setelah perbaikan: celah shot 0, sentakan ±60 → 4 (hanya di cut atau saat naik/turun motor), segmen getaran 333 → 55.

## Rumah hero (30 Nov, ide Irav)
Rumah yang DIPAKAI adegan dibuat prosedural (`web/gjhouse.js` → `buildHeroHouse`): tekstur kanvas tajam (plester, genteng, keramik, kayu), **lubang pintu sungguhan + daun pintu berengsel** (`setDoor(u)`), ruang dalam berlampu hangat, teras bertiang, pagar dengan **gerbang besi berengsel** (`setGate(u)`), plus `knobWorld()` dan `gateBarWorld()` untuk IK tangan. Rumah latar tetap model Tripo. Cara pakai: di `gajelu.js` beri `house(..., { hero: 'nama' })` (gjtripo melewati rumah hero), lalu `_head5.js` membangunnya ke `HERO.nama`. Contoh: rumah Satria (No.7) di Gang Mawar.

## Rig akurat: tangan vs lengan vs kaki (30 Nov)
Pemicu: peluit Pak RT terlihat dipegang di lengan, karena prop ditempel ke **sendi pergelangan**, padahal telapak kartun Pak RT ada 9 cm lebih ke luar (tangannya 16 cm).
- **Socket telapak dan telapak kaki untuk SEMUA karakter** (`addSockets` di `jrig.js`): `L_Palm`/`R_Palm` = pusat vertex yang ikut tulang Hand + jari, `L_Sole`/`R_Sole` = pusat kaki diturunkan ke vertex terbawah. Jadi Object3D anak tulang, ikut semua pose. **Prop yang dipegang → `R_Palm`/`L_Palm`, bukan `R_Hand`.**
- **`armPalm(C, 'R_', target, ...)`** (`_main20_a.js`): IK yang membuat TELAPAK mencapai target (gagang pintu, peluit, gerbang, setang baru). `arm()` lama menaruh pergelangan di target.
- **Sendi terukur** (`ARM_FIX` di `jrig.js`, diukur dengan penggaris di `armview.html`): Wati bahu 0,17 / siku 0,29 / pergelangan 0,355 (dulu bahunya di ujung lengan baju), Ucup bahu 0,19 / siku 0,24 / pergelangan 0,285 (dulu pergelangannya di ujung jari). Pak RT dan Budi sudah tepat lewat deteksi otomatis.
- Dada tidak boleh ikut tulang bahu (|x| < 0,6 × lebar badan): sebelumnya seluruh dada kaus Ucup ikut bahu.
- Cek rig setiap ada karakter baru: `tools/qa/rigrun.js` + `web/rigview.html` (lihat `tools/qa/README.md`).
- Jarak sendi pergelangan → telapak: satria 3–6 cm, reyhan 4 cm, wowo 5 cm, adit 4–5 cm, pakrt 9 cm, budi 5 cm, wati 4–6 cm, ucup 2,5 cm.

## Kit interaksi (30 Nov): bawa barang, ambil dari kepala, tarik-menarik, dorong
`web/gjinteract.js` + halaman uji `web/interact.html?scene=a|b` (A = Wati bawa kopi jalan lalu menyesap; B = Pak RT mengambil bebek dari kepala Wati, direbut, didorong dua telapak, bebek terlempar, diambil lagi dan dipasang kembali). QA: `tools/qa/iqa.js`.
- **Temuan penting: lengan karakter chibi sangat pendek** (bahu → pergelangan: Pak RT 22 cm, Wati 31 cm, sementara bahu setinggi 0,9 m dan kepala 0,6 m). Mulut Wati 45 cm di depan bahunya, tidak mungkin sampai tanpa trik. Karena itu `reachPalm` memakai **lengan melar ala kartun** (`stretchArm`, siku dan pergelangan digeser keluar sampai ×3, mesh di zona sambungan ikut memanjang, tangan tetap kaku). Panggil `resetStretch(C)` di awal tiap frame.
- `reachPalm(C,'R_',target,{n,f,pole,stretch})`: TELAPAK sampai target, muka telapak ke arah `n` (cangkir tetap tegak: selisih 0,006° saat jalan), jari ke arah `f`. Mengembalikan selisih jangkauan (m).
- `gripCurl(C,P,amount)`: jari melengkung (hanya rig asli: satria, reyhan, wowo, adit; tangan donor satu blok kaku).
- Prop: `placeInPalm`, `headTopPose` (socket `HeadTop` di kepala), `blendPose`, `ballistic` (lemparan analitik + pantulan), `makeDuck`, `makeCup`. Perpindahan kepala → telapak → tanah memakai interpolasi pose, tidak pernah melompat (QA: nol lompatan > 35 cm/frame).
- Collider (`buildCollider`, panggil sekali saat pose bind): bola kepala + kapsul badan. `keepOutPoint`, `depthInside`, `separateRoots`, `avoidHands` (telapak yang masuk badan lawan dikeluarkan).
- Dorong: `pushHands(pusher,target,u)` (dua telapak di dada target), reaksi: klip Mawar `hit_to_body_01` + geser badan + `leanSpine`.
- Klip Mawar yang dipakai: walk, idle, standing_relax, angry_02, hit_to_body_01. Yang siap dipakai lagi: hit_to_head, box_01..03, front_kick_01/02, fall, hug, lift_heavy, football_catch.
- Batas yang diketahui: aksesori yang menyatu dengan mesh (topi kerucut, bebek di TV Reyhan) tidak bisa diambil, harus prop terpisah; collider hanya bola+kapsul (tembus sesekali ≤ 6 cm); belum terhubung ke `poseAt` (penghalus pose) di `_mainFull_b.js`, jadi kontak perlu di-solve ulang setelah penghalus bila dipakai di episode.

## Rumah Budi versi three.js (30 Nov)
`buildBudiHouse()` di `web/gjhouse.js`: replika prosedural dari `tripo_env/rumah_budi.glb`, diukur dari render ortografis berpenggaris (`web/glbview.html?f=...&ruler=1`, model diskalakan ke tinggi 4,2 m). Kampung memakai versi ini (`house(..., { hero: 'budi' })`, skala 1,1, plot sama dengan versi Tripo). Perbandingan: `docs/ref/rumah_budi_replika_vs_tripo.jpg`.
- Badan 3,5 × 5,45 m, dinding hijau sage dengan noda pink-coklat di bawah, lantai beton 27 cm; atap limasan dengan genteng melengkung satu per satu (InstancedMesh, warna oranye bervariasi, 3 genteng tambalan pucat), bubungan dan jurai bertutup, lisplang kayu.
- Muka (+z lokal): 2 jendela kembar berkisi + ventilasi jalusi, pintu kayu berposter **berengsel** (`setDoor(u)`, `knobWorld()`), ventilasi di atas pintu.
- Teras: lantai beton, 2 tiang kayu bersiku, atap seng bergelombang (geometri bergelombang sungguhan) di bawah tepi genteng, tembok rendah di ujung sepeda, 2 anak tangga di ujung belakang.
- Prop: bangku kayu, kursi dengan toa, sepeda biru, bola pantai merah-putih, kolam ikan bundar dengan ikan oranye, galah bambu bersandar, antena TV kayu di tepi atap, keran + ember biru, tong sampah, pagar kayu lapuk tidak rata, papan nama (`sign1`/`sign2`, default "RUMAH BUDI" karena tulisan di model Tripo tidak terbaca).
- Bandingkan dengan `glbview.html?proc=budi` (8 tampilan) vs `glbview.html?f=tripo_env/rumah_budi.glb&h=4.2`.

## Episode 2 "Ikan Satria Hilang" (30 Nov): bahan + progres
- **VO**: `audio2/vo_ep2.mp3` (117,3 s) + transkrip Scribe `audio2/ep2_stt.json` (kata + audio_event) -> `web/audio2/ep2_words.json` (`[mulai, selesai, teks]`) dan `web/audio2/ep2_env.json` (envelope 24 fps). `_main20_a.js` memuat keduanya bila URL memakai `?ep=2`. Peristiwa suara: pintu 43,96-44,94 s, "MING" ±45,0-45,95 s, "MIAW" ±46,35-47,45 s, motor 65,28-68,12 s; kata kucing menoleh 47,64 s.
- **Aset baru (Tripo, dari Irav)**, disederhanakan dengan `npx gltfpack -si 0.07 -noq`: `web/lo/kucing.glb` (kucing voxel cokelat+krem, 24 tulang, 136 rb segitiga), `web/lo/budi2.glb` (Budi TANPA ikan, T-pose menghadap +x seperti karakter lain, rig lewat donor Satria), `web/lo/vario.glb` (Honda Vario, depan = -z, 0,98 m). File asli 1,9 juta segitiga + meshopt tidak dipakai langsung.
- **Kucing** (`web/gjcat.js`, uji `cattest.html`): rig Tripo janggal (badan miring ±35° dari +z, `faceDir`), klip jalan bawaan RUSAK (badan penyok) jadi tidak dipakai. `poseCat(C,{t,headYaw,headPitch,tail,ears,crouch,meow,hop})`: kepala menoleh, ekor, napas, meow = kepala mendongak + badan meregang, pergi = lompat-lompat (`hop` 0..1 per lompatan). Overlay mulut dimatikan: posisi hidung dari skinning CPU tidak cocok dengan GPU; sampling tekstur glTF memakai baris = `v * tinggi` (flipY=false), BUKAN `1 - v`.
- **Ruangan Satria** (`web/gjrooms.js`): `buildLiving()` (ruang TV: sofa bapak, TV animasi, kipas angin berputar, jam dinding, rak, toples, lampu gantung), `buildBedroom()` (kamar tidur BERISI akuarium dengan siluet ikan hitam berkedip, kasur terpisah untuk diangkat, ember biru, lemari; pintu ke ruang TV di dinding kanan z=+0,8), `buildKitchen()` (potongan kamar mandi | dapur | kulkas, pintu kamar mandi, rak bawah kompor, pintu kulkas berengsel dan lampu dalam). Semua cahaya hangat (#ffb866). Ekspor helper tekstur dari `gjhouse.js`.
- **Sisa**: adegan, kamera, caption, gelembung pikiran (Budi2 + ikan hidup), teleport angin, Vario, rumah Budi, render + SFX (Sonilo trial habis -> pakai ElevenLabs sound-effects). Rencana timeline lengkap: lihat `docs/EP2_PLAN.md`.


## Episode 2: adegan per scene (30 Nov, sesi storyboard docx)
Storyboard master: `docs/EP2_STORYBOARD.txt` (17 scene). VO: `audio2/vo_ep2.mp3` (117,3 s). **Satu file per scene** (catatan produksi Irav: perbaikan satu adegan tidak boleh membangun ulang semuanya):
`web/ep2/s01.js ... s17.js` + kerangka `web/_ep2_a.js` (panggung: pemeran, ruangan, motion library) + `_ep2_b.js` (caption dari transkrip, kamera, overlay FX, helper akting) + `_ep2_z.js` (frame loop).
```bash
bash scripts/serve.sh 8771                           # JANGAN 8770: server lama dari sesi sebelumnya bisa masih hidup di port itu dan melayani folder lain (404)
bash scripts/build_ep2.sh 07                         # -> web/ep2_s07.html (satu scene)   |   bash scripts/build_ep2.sh all -> web/ep2_all.html
PORT=8771 node tools/ep2/sheet.js ep2_all.html "40,44,46" out/x.jpg "w=360&h=640"      # contact sheet beberapa waktu, 1x muat halaman (±16 s)
PORT=8771 node scripts/render.js ep2_all.html out/f 0 117.3 24 1080 1920              # render penuh (JANGAN > 3 proses paralel: 4 halaman = OOM 16 GB)
PORT=8771 node tools/ep2/cams.js ep2_all.html 71.0 out/c.jpg "x,y,z,tx,ty,tz,fov;..."   # kamera bebas untuk debug framing
PORT=8771 node tools/ep2/probe.js ep2_all.html "<js>"                                  # baca nilai di halaman (sat, budi, cam, SH, BH, ... diekspor ke globalThis)
```
Pembagian scene (detik VO): 01 0-2,7 akuarium+siluet ikan+"?" | 02 2,7-8,3 memanggil bapak (teks gelombang, hard cut CU, "CARI SENDIRIII!!") | 03 8,3-12,2 Satria frustrasi | 04 12,2-21 periksa akuarium (POV batu hias, kamera dari DALAM tank) | 05 21-25,65 kamar mandi, teleport (spiral angin putih) ke dapur, kulkas (POV dalam kulkas) | 06 25,65-38,5 kulkas, kasur Hulk, ember (POV dari atas) | 07 38,5-56,3 kucing (pintu, MING, MIAW, kucing pergi, dicuekin) | 08 56,3-61,35 bubble ingatan Budi (render kedua dipotong lingkaran, zoom masuk) | 09 61,35-68 bubble pecah, naik Vario, time skip, rem | 10 68-75,6 "BUUUD!", Budi keluar bawa es teh | 11 75,6-87 ciri ikan (ilustrasi ikan 3D mengikuti kata) | 12 87-94,2 tilt-up reveal | 13 94,2-103 DOF rack focus, curiga -> kaget | 14 103-105,4 "ITU KAN IKAN GUE!" snap zoom | 15 105,4-109,4 mencoba mengambil ikan, "EH JANGANLAH!" | 16 109,4-114,1 "topi absurd" | 17 114,1-117,3 punchline, freeze, cut to black.
Isi tambahan: `web/gjfish.js` (ikan oranye prosedural), `sfx/ep2_cues.json` (83 cue SFX berwaktu per scene, siap dikirim ke ElevenLabs sound-effects; Sonilo trial habis).
Jebakan ep2: (1) **rumah Satria**: pintu di (-7,84; -13,58), muka -z, pagar+tiang gerbang menutupi kamera di z < -15,2, jadi kamera luar harus di teras (z -14,7). (2) **rumah Budi** menghadap +x, pintu (-9,42; -28,7), pagar picket + papan "RUMAH BUDI" menutupi kamera rendah: pakai kamera lebih tinggi / dari sisi z. (3) **Vario**: origin model di tengah dan sumbu depan tidak pasti: `measureVario()` (s09) mendeteksi depan lewat titik tertinggi (spion), menaruh roda di y=0 dan mengukur jok/setang/footboard. (4) Kamera yang sejajar garis Satria-Budi tembus lengan/tangan yang menjulur: pakai `camSide` (tegak lurus) atau `ang` besar. (5) `keys` kamera boleh fungsi (dihitung sekali setelah `setup`), tapi JANGAN bergantung pada setup scene lain (halaman `all` diakses acak). (6) Props yang digerakkan per scene harus didaftarkan di `RESETS` supaya tidak bocor ke frame lain.
**Belum rapi (butuh iterasi Irav)**: beberapa framing CU Satria miring/terlalu dekat (s13-s17), tangan Budi yang menjulur menutupi lensa di beberapa shot s10-s11, adegan kasur/ember belum pakai jari menggenggam, SFX belum dibuat/di-mix, render penuh 1080x1920 belum dijalankan (±2800 frame x 6-7 dtk).

### Revisi ep2 dari Irav (30 Nov, sesi 2) - sudah dikerjakan
- **Dapur**: kamera DI DALAM dapur (samping kulkas), dapur sekarang ruangan tertutup (dinding depan + jendela + plafon), pintu kamar mandi pindah ke dinding samping (menghadap dapur), kulkas lebih penuh (sayur, wortel, tomat, susu, wadah, botol di pintu). "Jangan-jangan ... masuk ke kulkas" = shot over-shoulder ke DALAM kulkas.
- **Pintu**: ruang TV punya pintu depan berengsel (`LV.setFrontDoor`), Satria membuka gagangnya; gerbang rumah Satria dibuka saat lari ke motor; Budi keluar dari DALAM rumah lewat pintu yang terbuka, menyeberang teras, keluar lewat celah pagar picket (z -27,7..-24,7) ke rumput. Dialog s10-s17 di rumput di luar celah pagar (`DLG`).
- **Lantai teras ditinggikan** (~0,3 m): `place()` otomatis menaruh tokoh di atas teras/porch (`gYs`, raycast ke rumah hero). Tanpa ini kucing & Satria tenggelam ke lantai.
- **Motor**: jalur menghindari tiang (`PATH` di `_ep2_b.js`), kamera tracking di sisi dalam jalan.
- **TV Pak Wowo**: `audio2/tv_clip.mp4` dari "Gila kamu!" (detik 3,6) -> `bash scripts/tv_frames.sh` (frame ke `web/tv/`, tidak di-commit); waktu klip = 3,6 + (t - 2,7). Audio klip dicampur sangat pelan (volume 0,07) hanya saat ruang TV tampil (2,7-8,3 & 38,5-44). `window.frame` sekarang async (menunggu gambar TV).
- **Rebutan ikan (s15)**: pergumulan nyata - tangan Satria (rubber-hose, `reachWeighted` dari `gjinteract.js` + `buildCollider`) menempel di kantong ikan yang ikut tulang kepala Budi (`bagW`), Budi miring/memutar/mendorong dada, gelas goyang; kamera jauh (two-shot penuh), s14/s16/s17 over-the-shoulder (`camOTS`) supaya dua tokoh selalu terlihat.
- **Kamera rumah Budi** semua mundur 30% (`CAMK`). Kucing diperkecil (0,42). Layar hitam di akhir dihapus, flash dilemahkan. GTAO/DOF dilunakkan (frame "kresek-kresek").
- **QA tanpa render**: `PORT=8771 node tools/ep2/qa.js ep2_all.html 0 117.3 0.0833` -> kamera di dalam geometri / di dalam kepala / tokoh menembus dinding (raycast). Jalankan sebelum render.
- **Jebakan**: jangan menyisipkan komentar `//` di tengah baris saat mengedit dengan skrip (sisa baris ikut jadi komentar -> halaman mati diam-diam). `build_ep2.sh` sekarang menjalankan `node --check`. Keys kamera yang bergantung pose dihitung dengan memanggil `perform(t)` scene itu sendiri (aman untuk render paralel/acak).
- **Hook s01**: 1 detik tenang, lalu push-in tegas (lebih dekat tapi tidak menempel), lalu arc pelan. **Cahaya lebih tegas**: kain tokoh lebih glossy (roughness 0,42 + envMap 1,3), rim hangat 0,95; Budi tetap matte (kantong ikannya jadi putih kalau glossy). Sun outdoor x1,15, hemi x0,85; indoor sun 0,4.
- **Render final**: `bash scripts/render_ep2_final.sh 3` -> `out/ep2_final_1080x1920.mp4` (bisa dilanjut kalau crash: frame yang sudah ada dilewati; maksimal 3 worker).

## Series "Kampung GajeLu - Misi Jadi Terkenal" (Ep1 "Dua Penonton" selesai, 6 Des 2026)
Irav takjub dengan kualitas Ep1. **Baca dulu `docs/PELAJARAN_TERKENAL_EP1.md`** (hasil akhir, preferensi Irav, teknik yang berhasil, kegagalan, daftar periksa Ep2/Ep3). Ringkas:
- Build/render: `bash scripts/build_terkenal.sh` -> `web/terkenal_ep1.html`; `bash scripts/serve.sh 8771`; `bash scripts/render_terkenal.sh 3` (resumable, 3863 frame, 24 fps 1080x1920); audio `terkenal/audio/ep1_mix*.m4a` (`sfxtk/mix_tk_ep1.py`), mux `scripts/mux_tk_ep1.sh`.
- Overlay Remotion GREENSCREEN di `terkenal/remotion/` (T1-T3, BYUR, BERSAMBUNG), hasil kecil di `terkenal/hasil/`. Irav menempel sendiri; kirim potongan terpisah, jangan gabung kecuali diminta.
- Cahaya: tiru CARA cahaya menerangi (key terarah, rim, bayangan tegas, bounce, falloff) dari klip Kacaurus beruang, bukan warnanya; fog lama dikurangi ~40% (`fogify`); cahaya HP satu kesatuan (kolam + berkas lembut 2D).
- Hook: kamera mulai jauh bergerak terus, lewat normal bidang wajah (`faceFrame()`), OTS bahu, lalu POV layar HP. Klip kotak-kotak Kacaurus boleh dipakai utuh (hanya TikTok), audio sintetis.
- Hemat token: minta referensi di awal, gabungkan koreksi, batasi putaran perbaikan, ukur sebelum melapor, kirim hanya yang diminta.


## Episode 2 "Viral Banget" (Misi Jadi Terkenal 2) - dibuat 8 Des 2026 (satu sesi malam)
Catatan lengkap + alur ulang dari nol: **`docs/PELAJARAN_TERKENAL_EP2.md`**. Ringkas: `bash scripts/build_tk2.sh` -> `web/terkenal_ep2.html` (15 scene `web/tk2/s*.js`, set `tk2/sets2.js`: lapangan kampung diorama x=600, 2 warung, heli, wajan, meja, hujan, langit siang/badai); uji cepat lewat daemon `tools/terkenal/rpc.cjs` + `scripts/rpc.sh` (muat halaman sekali); render `bash scripts/render_tk2.sh 250` (1 worker, ±4,3 s/frame, 3736 frame); audio `python3 -I sfxtk/mix_tk_ep2.py`; mux `bash scripts/mux_tk2.sh` -> `out/ep2_final_1080x1920.mp4`.
- Tokoh baru **Tuan Buas** (MrBeast, topi jerami, ungu) dan **Koh Wilim** (topi ayam, mata sipit): `web/lo/tuan_buas.glb`, `koh_wilim.glb` (dari 7z Irav, gltfpack), wajah lukis di `FACES` (jrig.js).
- Jebakan baru: `stage()` mengosongkan `OVER` tiap frame -> overlay level-berkas harus `overlayP(...)` (persisten, digambar di `_tk2_z.js`); kubah langit harus opaque; 1 halaman = ±7 GB RAM (jangan 2 halaman sekaligus); karakter chibi pendek (pakai `fcp(C)` = pusat bidang wajah; `CUW` untuk arah kamera absolut).
