# Audio final Ep1 "Dua Penonton" (Misi Jadi Terkenal): laporan ukuran dan cue

Sound designer, 6 Des 2026. Keluaran: `terkenal/audio/ep1_mix.wav` (stereo 48 kHz 24-bit, 7.485.024 sampel = **155,938 s** tepat), `terkenal/audio/ep1_mix.m4a` (AAC 192 kbps). Skrip: `sfxtk/mix_tk_ep1.py` (bangun), `sfxtk/measure_tk_ep1.py` (ukur), `scripts/mux_tk_ep1.sh` (tempel ke video). Data: `terkenal/audio/ep1_mix_cues.json` (100 kejadian SFX, 28 lapisan bed, klip, parameter), `ep1_mix_measure.json` (semua angka di bawah). Gambar ringkas level per detik: `docs/ref/terkenal_ep1_audio_overview.png`.

**Saya tidak bisa mendengar.** Semua di bawah ini adalah ukuran (ebur128, RMS per jendela, korelasi) dan pembacaan kode scene serta frame yang saya lihat. Tidak ada satu pun bunyi yang sudah didengar manusia. Daftar detik untuk Irav ada di bagian 7.

## 1. Ukuran vs referensi (Kacaurus) dan target tugas

| Ukuran | Hasil | Target / referensi K |
|---|---|---|
| Durasi audio | 155,938 s (7.485.024 sampel; m4a 155,938 s) | 155,938 s (3743 frame = 155,958 s: gambar 20 ms lebih panjang; mux tanpa `-shortest`) |
| LUFS terpadu | WAV -14,0 / m4a -14,0 | -14 (K -14,0) |
| True peak | WAV **-3,0 dBTP** (sebelum AAC); m4a **-3,1 dBTP** (diukur pada file AAC) | <= -3 sebelum AAC; <= -2 setelah (K -1,8) |
| LRA | **3,5 LU** (m4a 3,5-3,6) | ~3,6 (K 3,6; 3,1-4,1) |
| LUFS 3 s p5 / p50 / p95 | -16,9 / -14,3 / -12,7 (min -19,8, maks -10,2) | K -16,2...-12,8 |
| VO di atas bed saat VO bicara | **16,0 dB** terpadu; per jendela 10 s 14,1-19,5 (median 15,6); musik 19,3, ambience 18,7 | ~16 (K 16,2) |
| Ayunan bed | std level per 10 s 1,31 dB; per 1 s 2,84 dB; lompatan >= 12 dB per 1 s: 0; >= 8 dB: 2 (7 s: bed kembali setelah jeda A1; 131 s: malam masuk) | K std 2,8; tanpa pompa |
| Hening total di tengah | tidak ada jendela 50 ms < -55 dBFS yang berlangsung >= 100 ms; level master terendah per 100 ms -48.6 dBFS (di jeda J4) | K 0-2 per video |
| Jeda A (3 x 3,0 s) | VO nol; klip TakTok -16,9...-17,1 dBFS rms = 2 dB di bawah VO aktif (-14.7 dBFS); bed -40 dBFS (turun 14 dB) | narasi diam, klip jelas |
| Jeda J (7) | master -24 sampai -33 dBFS rms (bed/ambience jalan, bukan hening digital); terendah 100 ms: J4 -38,5 | bed tetap jalan |
| SFX | median +5,1 dB di atas bed (min -1,3, maks +15,4); median -11,4 dB di bawah VO aktif (maks -5,4); tidak ada SFX di atas VO aktif - 4 dB | di atas bed, di bawah VO |
| Akhir | musik terakhir 155,552 s (awal kata "berhenti."); sampai 155,938 s masih ada VO, ambience (-32,8 dBFS), getar HP + notifikasi; sampel terakhir bukan nol (potong keras, tanpa fade, tanpa ekor) | musik putus mendadak, lalu potong |
| Sinkron VO | korelasi silang VO di timeline vs VO mentah pada 10 titik: 0,94-1,00 dengan lag **0,0 ms** (VO tidak bergeser) | VO milik Irav tidak digeser |
| Limiter | 3.406 puncak di atas langit-langit (median pengurangan 1,3 dB, p90 3,4 dB, maks 9,5 dB) | PLR 11 dB (K 13,3): lebih padat dari K |

Leveler VO: jendela 1,5 s, attack 0,15 s, release 0,5 s, batas +12/-9 dB, koreksi k. VO mentah LRA 5,1; k = 1,0 membuat mix LRA 2,4 (terlalu rata), k = 0,6 memberi 2,9, **k = 0,2 memberi 3,5-3,6**, jadi k = 0,2 (rentang gain terpakai -1,1...+0,9 dB). Artinya VO Irav sudah cukup rata; LRA 3,5 sebagian besar berasal dari susunan bed, klip jeda A, dan limiter, bukan dari leveler.

## 2. Aturan keras: bagaimana diterapkan dan satu konflik

- **Tanpa gumam saat karakter bicara.** Di bawah VO hanya ada SFX aksi (kain, langkah, klik, air, kertas) dan bed. Tidak ada aset kerumunan/suara. Klip TakTok hanya terdengar di jeda A (VO nol) dan **padam 0,17 s setelah VO masuk** (tidak ada suara klip di bawah VO). Batas: musik (5 sumber) dan ambience tidak bisa dibuktikan bebas suara mirip bicara tanpa mendengarnya (earshot `listen` tidak terpasang); "tanpa vokal" hanya dari prompt/judul.
- **Musik dan ambience turun saat VO bicara.** Bed berduck 3 dB (attack 70 ms, release 0,5 s, bridging 0,15 s) di bawah VO, dan bed dikalibrasi 16,0 dB di bawah VO aktif. Saat jeda A bed turun tambahan 14 dB (total 17 dB). **Konflik yang perlu keputusan:** aturan keras kantor berbunyi musik/ambience turun *lebih dari 10 dB* saat VO bicara (sidechain); resep analis (diukur dari Kacaurus) meminta duck ringan 3-6 dB dan bed ~16 dB di bawah VO tanpa pompa. Saya mengikuti angka tugas dan resep: bed 16 dB **di bawah VO** (jadi lebih dari 10 dB di bawah VO saat bicara), tetapi kedalaman sidechain hanya 3 dB. Bila Irav mau sidechain >10 dB literal: `python3 sfxtk/mix_tk_ep1.py --duck=10` (bed akan memompa; tidak diukur terhadap referensi).
- **Ending.** Musik putus mendadak di 155,552 s (anti-klik 2 ms), mix berhenti keras di 155,938 s tanpa fade dan tanpa ekor. Pilihan saya: musik putus di awal kata terakhir "berhenti." (0,39 s sebelum akhir) lalu VO + ambience + getar HP sampai potong. Alternatif (musik putus tepat di akhir kata): `--music-end=155.938`.
- **Tanpa woosh.** Tidak ada woosh transisi. Transisi laptop ke teras (46,96-49,09) hanya pergeseran ambience kamar ke teras. Satu bunyi berbentuk "whoosh" ada: `firewhoosh` 104,97 s (api membesar saat mi gosong, earshot `fire/whoosh`, efek api bukan transisi). Matikan dengan `FIRE_WHOOSH=0 python3 sfxtk/mix_tk_ep1.py`.

## 3. Jeda yang disisipkan ke VO (peta_waktu.json)

VO 141,48 s dipakai utuh (file 141,636 s; 0,156 s hening di ekor dibuang; kata terakhir berakhir 141,48 s dengan energi -47 dBFS di sampel terakhir). Jeda disisipkan di sampel pos persis (panjang kelipatan 1/24 s, semua pos jatuh di hening digital VO -85 dB): A1 3,600 (+3,000 s) | A2 7,555 | A3 12,515 | J1 19,750 (+0,708) | J2 26,590 (+0,792) | J0 39,420 (+0,625) | J3 62,305 (+0,708) | J4 87,030 (+0,750) | J5 111,490 (+0,708) | J6 134,110 (+1,167). Jeda di video: A1 3,600-6,600, A2 10,555-13,555, A3 18,515-21,515, J1 28,750-29,458, J2 36,298-37,090, J0 49,920-50,545, J3 73,430-74,138, J4 98,863-99,613, J5 124,073-124,782, J6 147,402-148,568. Total 14,458 s.

## 4. Klip TakTok (jeda A)

Audio hanya dari `terkenal/clips/{kotak,joget,kucing}.wav` (sintesis `tools/terkenal/synth_clips.py`: musik, hujan, langkah, mesin mainan, dua meong sintetis). `kotak_asli_narasi_JANGAN_DIPAKAI.wav` tidak disentuh. Tiap klip mulai di awal jeda A, level dibuat rata = VO aktif - 2 dB (rms bagian jeda), penuh selama 3,0 s, padam 0,17 s setelah jeda. Dampak: meong kedua klip kucing (21,47-21,89 s) jatuh tepat di akhir jeda A3 sehingga ikut terpotong (hanya meong pertama 19,67 s terdengar). Bed (musik + ambience) turun 14 dB selama jeda A supaya klip menjadi latar depan.

## 5. Cue SFX (waktu = detik video; semua dari kode scene `web/tk/*.js` atau frame yang saya lihat)

Tiap cue terikat peristiwa di layar. Gambar yang saya periksa sendiri (contact sheet frame 1080x1920): klik lampu (frame 38,55 gelap, 38,65 terang), BYUR 1 (140,85 Ucup di ember, 141,0 caption BYUR!), kesandung (143,55) dan BYUR 2 (144,74 Ucup masuk ember), swipe TakTok (10,3-10,95), bangun/duduk J2, kompor/api (102,9-105,9), HP di kasur (152,9-155,9), lampu REC (148,0). Koreksi setelah melihat frame: Mawar baru terlihat di tepi kanan sekitar 79,9 s (langkah 78,4-79,9 diperlakukan sebagai suara dari luar bingkai: level naik -6 dB sepanjang masuk dan pan kanan ke tengah); setelah 39,9 s kamera INS ke layar laptop (langkah/duduk di luar bingkai: -6 dB / -3 dB); tabrakan Budi-Reyhan (105,5-106,2) terjadi di luar INS panci (diturunkan 3-4 dB). Langkah dihitung dari jarak tempuh (rumus `walkPhase` yang sama dengan ep4: 4 kontak kaki per siklus {LEN0 0,8706 x skala tokoh}), bukan dari frame kaki.

| Waktu video (s) | Cue (peristiwa di layar; sumber waktu) | Berkas | Sumber | Lisensi | vs VO aktif (dB) |
|---|---|---|---|---|---|
| 2.85 | ketuk ikon TakTok (CFG_A.openAt 2.85) | tap_icon0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -6.3 |
| 10.50 | swipe TakTok kotak->joget (s0 10.35, +0.55 s; di bawah ujung VO, jeda A2 mulai 10.555) | swipe_g0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -8.2 |
| 18.50 | swipe TakTok joget->kucing (s0 18.35; A3 mulai 18.52) | swipe_g1 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -7.8 |
| 26.12 | scroll cepat "Gw heran" (CFG_B swipe) | swipe_f0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -10.3 |
| 26.52 | scroll cepat "Gw heran" (CFG_B swipe) | swipe_f1 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -9.4 |
| 26.87 | scroll cepat "Gw heran" (CFG_B swipe) | swipe_f2 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -9.4 |
| 27.92 | scroll cepat "Gw heran" (CFG_B swipe) | swipe_f3 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -9.2 |
| 28.27 | scroll cepat "Gw heran" (CFG_B swipe) | swipe_f4 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -9.5 |
| 30.42 | scroll sesekali S07 (CFG_B swipe) | swipe_g2 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -11.5 |
| 31.92 | scroll sesekali S07 (CFG_B swipe) | swipe_g0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -11.1 |
| 33.45 | HP diturunkan ke kasur (33.0-33.8) | cloth_rustle1 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -14.6 |
| 33.78 | HP menyentuh kasur | thump_s0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -14.9 |
| 35.75 | HP diangkat lagi (35.5-36.2) | cloth_swipe1 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -13.9 |
| 36.62 | duduk di tepi kasur (J2, VO diam) | cloth_rustle0 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -5.4 |
| 36.92 | kasur berderit (J2) | bedcreak0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -6.8 |
| 37.22 | berdiri dari kasur (37.15-37.55) | cloth_rustle2 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.1 |
| 37.59-38.28 (5x) | langkah tile | fs_tile | FS (CC0, ep3/ep4; sfx3/credits.txt) | CC0 | -10.2 |
| 38.60 | KLIK sakelar lampu (s02.js LAMP_T 38.6; frame 38.55 gelap, 38.65 terang dilihat) | light_switch | FS 423512 "Light Switch Click On and Off" SomeoneCool15 | CC0 1.0 | -9.0 |
| 38.84-40.49 (11x) | langkah tile | fs_tile | FS (CC0, ep3/ep4; sfx3/credits.txt) | CC0 | -11.7 |
| 40.60 | duduk di kursi laptop (c1 40.5) | sit_chair | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -15.0 |
| 61.15 | Adit mengeluarkan catatan (GN 61.0) | paper_slide | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -10.9 |
| 64.95 | Adit menulis (wr 64.8-67.8) | pen_write | FS 337086 "writing - pen 01.wav" Anthousai | CC0 1.0 | -11.8 |
| 66.75 | Adit mengeluarkan HP (hp 66.6) | cloth_swipe2 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.1 |
| 78.44-80.15 (8x) | langkah tile | fs_tile | FS (CC0, ep3/ep4; sfx3/credits.txt) | CC0 | -17.5 |
| 80.30 | Mawar berhenti (80.2) | cloth_rustle1 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -14.1 |
| 102.80 | klik kompor + api menyala (fireK 102.7) | stove_ignite | FS 525273 "Turning on Gas Stove.wav" TheSupremeMuffinPooter | CC0 1.0 | -10.9 |
| 103.25 | air/mi ke panci (boil 102.8-103.6) | water_pour | FS 585516 "Pouring Water Into Metal Pot or Kettle" ahriik | CC0 1.0 | -11.3 |
| 104.97 | api membesar saat mi gosong (burn 104.9-105.7; efek api, bukan transisi) | firewhoosh | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -9.0 |
| 105.05 | semua mundur kaget (pan 104.95-105.35) | cloth_swipe0 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -9.0 |
| 105.20 | semua mundur kaget | cloth_rustle2 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -10.9 |
| 105.88 | Budi menabrak Reyhan (s06.js 105.5-106.2) | thud_h0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -11.4 |
| 105.90 | Reyhan terdorong (105.8-106.4) | cloth_rustle0 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.4 |
| 113.85 | Adit menjepit kerupuk (gK 113.7) | paper | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.9 |
| 117.50 | kerupuk diangkat (117.4-118.6) | cloth_swipe1 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -14.2 |
| 121.90 | Ucup terkulai tidur (asleep 121.3-122.4) | cloth_rustle1 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -14.4 |
| 125.77 | scroll malas (s08.js) | swipe_g1 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -12.1 |
| 126.77 | scroll malas (s08.js) | swipe_g2 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -11.4 |
| 127.77 | scroll malas (s08.js) | swipe_g0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -11.5 |
| 138.20 | Satria tersentak (138.15-138.4) | cloth_swipe2 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.7 |
| 139.95 | kabel menegang (setCableTaut 139.7-140.0) | scratch | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.8 |
| 140.00 | kaki tersangkut kabel | thump_s1 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -11.8 |
| 140.85 | BYUR 1 (splash A 140.85; frame 140.85 Ucup di ember, 141.0 caption BYUR!) | bucket_b | FS 416496 "Water splash, emptying a bucket 4" wormer2 | CC0 1.0 | -10.0 |
| 141.99-143.37 (11x) | langkah earth | fs_ext/es_grass | earshot make (take baru dari rekaman domain publik) |  | -13.9 |
| 143.42 | kabel menegang (setCableTaut 143.3-143.55) | scratch | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -8.6 |
| 143.54 | langkah earth | fs_ext/es_grass | earshot make (take baru dari rekaman domain publik) |  | -8.6 |
| 143.55 | kaki tersangkut kabel (trip 143.55) | thump_s1 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -8.6 |
| 144.74 | BYUR 2 besar (splash B 144.74; frame 144.74 Ucup masuk ember) | bucket_a | FS 415668 "Water splash, emptying a bucket 1" wormer2 | CC0 1.0 | -14.5 |
| 144.78 | cipratan/tumpah (spill 144.84-146.3) | bucket_c | FS 417752 "Water splash, emptying a bucket 6" wormer2 | CC0 1.0 | -12.4 |
| 145.70 | bip REC halus (opsional) saat cut ke kamera REC | rec_beep | earshot make (take baru dari rekaman domain publik) |  | -14.4 |
| 146.15 | tetes air dari ember (jeda J6 147.40-148.57 lebih jelas) | drip0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -15.2 |
| 146.95 | tetes air dari ember (jeda J6 147.40-148.57 lebih jelas) | drip2 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -18.2 |
| 147.75 | tetes air dari ember (jeda J6 147.40-148.57 lebih jelas) | drip1 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -10.3 |
| 148.35 | tetes air dari ember (jeda J6 147.40-148.57 lebih jelas) | drip3 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -12.4 |
| 149.60 | tetes air dari ember (jeda J6 147.40-148.57 lebih jelas) | drip0 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -16.4 |
| 150.70 | tetes air dari ember (jeda J6 147.40-148.57 lebih jelas) | drip2 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -16.8 |
| 151.80 | tetes air dari ember (jeda J6 147.40-148.57 lebih jelas) | drip1 | earshot make (take baru dari rekaman domain publik) | bebas, tanpa kredit | -17.5 |
| 152.79 | HP bergetar tanpa henti (s11.js vib 4.3 Hz) sampai ujung (potong keras) | phone_vib | FS 537738 "iPhone Vibrate on Wood Table" steeltowngaming | CC0 1.0 | - |
| 153.00 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -16.2 |
| 153.62 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -16.1 |
| 154.12 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.2 |
| 154.50 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.2 |
| 154.55 | Satria terbangun/menoleh (154.4-155.2) | cloth_swipe1 | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.2 |
| 154.82 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -11.9 |
| 155.08 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -9.5 |
| 155.30 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -9.2 |
| 155.48 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -8.2 |
| 155.64 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -8.2 |
| 155.78 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -8.2 |
| 155.90 | notifikasi HP menumpuk makin rapat (S39) | msg_recv | aset ep1-3 (earshot / ElevenLabs sg) | bebas, tanpa kredit | -8.5 |

Sumber Openverse (semua CC0, tidak ada CC BY, jadi tidak ada kredit wajib di deskripsi): lampu, kompor, air, desis, api, ember (3 rekaman wormer2), getar HP, pena, dan musik "Ukulele Intermezzo". Baris kredit ada di `sfx4/credits.txt` (bagian "Ep1 Misi Jadi Terkenal, 6 Des") dan `sfxtk/credits_new.txt`. ElevenLabs sound-generation tidak dipakai (kuota karakter 10.000/10.000 habis, direset 25 Des). Openverse tidak terkena batas pada sesi ini (satu kali 429 per ~3 pencarian beruntun; diulang dengan jeda).

## 6. Bed: musik dan ambience (kurva dB di `ep1_mix_cues.json`, kunci `bed`)

Musik per cue peta: pembuka deadpan tipis `mus_uke_interm` (CC0 nyata, C mayor) 0-31 s, menipis di "viral?" 28,6 s; dorongan `mus_light` (ElevenLabs loop 22 s) 35,3 s, optimis dari S10 43,18 s, **putus di S17 70,55 s** (kering, Budi) dan kembali tipis di Mawar 78 s; aksen misteri-komedi `mus_mystery` 66,7-70,2 s; `mus_active` 87,9 s (montase), puitis berlebihan `mus_parallel` (CC0 nyata, pad) 91,7-95,3 s lalu **berhenti canggung di 95,30 s** dan jeda J4 tanpa musik; tutorial memasak `mus_active` 99,7 s (turun saat gosong 105 s); investigasi `mus_mystery` 111,6 s, **berhenti 0,34 s di 117,31-117,65** sebelum "pesan" dan berhenti di "menit." 120,73 s; montase lesu `mus_light` diperlambat 0,88x 125-131 s; malam emosional minimal `mus_parallel` 130,7 s, hampir hilang di 135,8 s, padam 139 s; naik perlahan `mus_parallel` 148,6-155,552 s (putus). Semua musik di C mayor/A minor (dicek chroma) supaya silang 0,4-1 s tidak bentrok. Ambience selalu ada (kamar malam + jangkrik, kamar terang, teras pagi, kebun pisang, dapur + api, ruang gelap, halaman malam, kamar pagi), semua lowpass 4,5 kHz kecuali api/desis/air (9 kHz); di bagian tanpa musik ambience dinaikkan 3-4 dB supaya bed tidak jatuh.

| Jenis | Aset | Mulai-akhir (s) |
|---|---|---|
| ambience | amb_room | 0.0-48.0 |
| ambience | amb_crickets | 0.0-39.6 |
| ambience | amb_forest | 47.3-100.6 |
| ambience | amb_wind | 47.3-100.6 |
| ambience | birds_tree | 48.8-91.0 |
| ambience | amb_room | 98.8-125.4 |
| ambience | amb_room | 124.6-128.4 |
| ambience | amb_forest | 127.6-131.4 |
| ambience | amb_wind | 127.6-131.4 |
| ambience | amb_room | 130.4-153.4 |
| ambience | amb_crickets | 130.4-153.4 |
| ambience | amb_wind | 138.2-153.0 |
| ambience | amb_room | 152.5-155.9 |
| ambience | amb_forest | 152.5-155.9 |
| ambience | simmer | 103.0-106.0 |
| ambience | fire_crackle | 102.7-111.8 |
| ambience | sizzle | 104.9-111.8 |
| musik | mus_uke_interm | 0.0-31.0 |
| musik | mus_light | 35.3-70.8 |
| musik | mus_mystery | 66.7-70.2 |
| musik | mus_light | 78.0-88.4 |
| musik | mus_active | 87.9-92.3 |
| musik | mus_parallel | 91.7-95.5 |
| musik | mus_active | 99.7-112.2 |
| musik | mus_mystery | 111.6-120.9 |
| musik | mus_light | 125.0-131.0 |
| musik | mus_parallel | 130.7-139.2 |
| musik | mus_parallel | 148.6-155.6 |

## 7. Dicek Irav dengan headphone (detik video)

1. **3,6-6,6 / 10,56-13,56 / 18,52-21,52** (jeda A): klip jelas, tidak ada musik bed di bawahnya; 21,5-21,7 klip padam saat VO masuk (ada klik/terpotong aneh?); meong 19,67 terdengar, meong kedua terpotong.
2. **10,4-10,9 dan 18,4-18,9** bunyi swipe jari (earshot kain halus) cocok dengan geseran layar? **26,1-28,3** scroll cepat (5 swipe) terlalu samar/terlalu ramai?
3. **28,75-29,46 (J1), 36,3-37,09 (J2), 49,9-50,5 (J0), 73,4-74,1 (J3), 98,9-99,6 (J4), 124,1-124,8 (J5), 147,4-148,6 (J6)**: bed dan ambience di jeda terasa bernapas, bukan lubang? J2: kain + derit kasur terlalu jelas?
4. **38,60** klik lampu tepat di frame (diukur tepat; apakah terdengar "tempelan"?). Langkah 37,6-38,3 dan 38,8-40,5 (tempo cepat sesuai gerak kartun, 5 dan 11 langkah).
5. **43,2** musik optimis masuk, **70,55** musik putus (kering untuk Budi), **78-80,2** langkah Mawar dari luar bingkai.
6. **91,7-95,5** musik puitis lalu putus canggung **95,3**; apakah pad `mus_parallel` terdengar "agak berlebihan tapi lucu" atau cuma sedih?
7. **102,8-111** klik kompor, api (crackle ikut kurva api), desis gosong, **104,97** api membesar (satu-satunya bunyi bergaya woosh), tabrakan 105,9; apakah api menutupi VO ("Mi-nya gosong...")?
8. **111,6-120,7** musik investigasi dan jeda 0,34 s di **117,3** sebelum "pesan"; "putar berulang komik" S30 (118,7-120,7) TIDAK dibuat (musik jalan terus).
9. **125,8 / 126,8 / 127,8** swipe malas; **131-139** musik emosional tipis dan hilang.
10. **139,86-141,0** teriakan VO "Waaa-! Byur!" + BYUR 1 (140,85): SFX air tidak menutupi kata "Byur!"? **143,4-146,3** kabel menegang, kesandung, BYUR 2 besar (144,74) dan tumpahan; **145,70** bip REC sangat pelan (opsional: `REC_BEEP=0`).
11. **148,7-155,9** musik naik, getar HP, notifikasi makin rapat di bawah VO "Paginya, HP gw bunyi nggak berhenti."; **155,55** musik putus; **155,94** potong keras (klik di ujung?).
12. Seluruh musik dan ambience: ada suara yang terdengar seperti orang bicara/gumam? (tidak bisa saya buktikan.)

## 8. Batas yang diketahui

- Musik: 3 dari 5 sumber adalah loop ElevenLabs 22 s (`mus_light`, `mus_active`, `mus_mystery`, dari ep3; API musik berbayar) yang diulang dengan silang 1 s; dua lainnya rekaman CC0 nyata (`mus_uke_interm`, `mus_parallel`). Bukan komposisi 156 s. Pergantian antar-lagu hanya silang 0,3-1 s; keselarasan tempo tidak diukur.
- SFX: 10 rekaman nyata CC0 baru dari Openverse (lampu, kompor, air tuang, desis, api, 3 ember, getar HP, pena) ditambah langkah tile/tanah dari ep3-ep4; sisanya earshot (swipe, ketuk, derit kasur, tetes, kain, kertas, tumpukan notifikasi) = take baru dari rekaman domain publik, belum didengar siapa pun. Bip REC adalah satu-satunya bunyi sintetis kode (sinus 1760 Hz 90 ms). "BYUR" adalah rekaman *menuang ember* (wormer2), bukan orang jatuh ke ember. Kabel menegang = gesekan `scratch` diperlambat 0,8x + thump (tidak ada rekaman kabel di earshot/Openverse yang saya cari).
- Tidak dibuat (tidak terlihat atau opsional): dengkuran Ucup (aturan tanpa suara mulut), suara presentasi Adit memudar, musik "putar berulang komik" S30, ketukan tangan/lompat Ucup di S13, suara layar laptop/ketik.
- Jumlah langkah dan fase kaki dihitung dari rumus, belum dicocokkan dengan kaki di frame (footqa).
- VO dipotong di 141,48 s (kata terakhir), sisa file 0,156 s hening dibuang. Frame video 3743 = 155,958 s; audio 155,938 s.

## 9. Cara ulang

```
python3 sfxtk/mix_tk_ep1.py [--k=0.2] [--bed=16] [--duck=3] [--aduck=14] [--lift=4] [--music-end=155.552]   # ~50 s
python3 sfxtk/measure_tk_ep1.py                                                                            # angka + out/terkenal_work/ep1_overview.png
bash scripts/mux_tk_ep1.sh 1080 1920                                                                       # frame + m4a -> out/terkenal_ep1_final_sfx_1080x1920.mp4 (TEST=12 hanya 12 s pertama)
```
Uji mux 12 s (frame asli dibaca saja): video 288 frame 24 fps 12,000 s, audio AAC 12,01 s (jeda priming AAC).
