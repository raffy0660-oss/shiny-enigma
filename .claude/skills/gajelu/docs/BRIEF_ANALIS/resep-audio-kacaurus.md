# Resep audio Kacaurus: analisis mendalam (5 Des 2026, analis video)

Sumber: 27 video Kacaurus unik (19 di `ref_video/v` tanpa salinan 86e02a8a, 8 di `ref_video/v2` tanpa salinan ba7e4601) dibanding `out/ep4_p1/p2/p3_final_hp.mp4` (audio dari `sfx4/mix_ep4.py`). Skrip: `scripts/ukur_audio_dalam.py` (resumable, maksimum 2 proses; tahap stt, cuts, ukur, kalibrasi, agregat, contoh). Data: `analisa_ref/audio_dalam/v/*.json` (per video, termasuk loudness per 5 s), `cal/*.json` (stem ep4), `cuts/*.json`, `_agregat.json`, `_tabel.md`, `_kalibrasi.json`, `_simulasi_vo_leveler.json`. Spektrogram yang saya lihat sendiri: `analisa_ref/audio_dalam/contoh/` (`montase_awal_akhir_K_1..3.png`, `hook_0-6s.png`, `akhir_6s.png`, `sfx_kelas_K.png`, `nada_tahan_K.png`, `sfx_ep4.png`, `kurva_loudness.png`, `jeda_trace_dan_spektrum_vo.png`).

Cara membaca angka: K = median 27 video Kacaurus (p10…p90). "Ours" = ep4 p1 / p2 / p3. Selisih kecil (< 1 dB, < 10 %) saya anggap sama. Yang bergantung pada cap waktu kata (jeda, sinkron potongan) memakai 16 video bertranskrip Scribe; transkrip whisper menutup jeda, jadi tidak dipakai untuk itu.

## Top 15 tindakan (urut dampak per kesulitan)

| # | Tindakan | Parameter konkret | Bukti terukur | Sulit |
|---|---|---|---|---|
| 1 | **Ratakan level VO** (penyebab utama LRA ep4 lebar) | di `sfx4/mix_ep4.py` tepat setelah `VOM` dimuat dan sebelum `VO_REF`/`duck_gain`: gain riding lambat pada frame bicara: jendela 1,5 s, target = median level bicara, koreksi 70 % selisih, batas +12 / −9 dB, attack 0,15 s, release 0,5 s | LRA K 3,6 (3,1…4,1), ours 6,5 / 5,4 / 8,5. LUFS 5 s p5…p95: K −16,2…−12,8, ours −19,0…−12,0 / −17,1…−11,5 / −21,1…−11,7. Akar: VO stem sendiri berayun −10…−27 LUFS per 5 s (p3 5–20 s ≈ −26,7; p3 190–195 s −10,1; p1 5–15 s ≈ −23; p1 115–120 s −12,4). Simulasi luring pada stem (belum limiter): LRA 8,7→3,7 / 7,1→2,9 / 11,2→4,5, rentang 5 s 8,3→3,4 / 7,3→2,3 / 12,3→4,7 | rendah |
| 2 | **Naikkan bed 2,5 dB** (setelah #1, kalau tidak bed menutup VO yang pelan) | `BED_BELOW = 19.0` → `16.5` | estimator sama di campuran: VO−bed K 16,2 (11,1…18,2); ours 19,1 / 19,6 / 17,9 dan nilai benar dari stem 19,0 (estimator meleset ≤ 0,6). Level isi jeda terhadap LUFS: K −17,1, ours −20,9 / −21,2 / −19,8 | rendah |
| 3 | **Bed lebih rendah-gelap-tonal, kurangi ambience tinggi** | di `beds_ep4_pN.py`: lowpass bus ambience 4,5 kHz (`lp=4500` pada `amb`/`ambc` burung, jangkrik); turunkan ambience −3 dB, naikkan musik +3 dB (jumlah tetap); hindari panggilan burung/jangkrik diskret saat VO | bed K: 43 % energi < 250 Hz (18…75), centroid 913 Hz (712…1807), flatness 0,035, energi > 4 kHz 2,1 %. Ours: 22 / 9 / 5 %, 2202 / 1946 / 1755 Hz, 0,11 / 0,14 / 0,12, 4,8 / 11,6 / 9,2 %. Spektrogram K: bed berupa pita noise/pad kontinu, ours: busur burung diskret 3–8 kHz | sedang |
| 4 | **Bed lebih tenang antar-adegan** | di `musc`/`ambc`: ayunan kurva ≤ 4 dB per perpindahan (sekarang mis. `(54.4,-9)→(58,+2)`); swell hanya di klimaks | std level bed per 10 s: K 2,8 (2,2…4,4), ours 4,7 / 4,1 / 3,8 | rendah |
| 5 | **Ducking lebih ringan** | `DUCK_DB = 4.5` → `3.0`, release `0.9` → `0.5` s | K tidak menunjukkan bed naik setelah kata: level isi jeda 0,4–0,7 s minus 0,25–0,4 s = −0,06 dB, ≥ 0,7 s +0,6 dB; kenaikan bed 0,38–0,5 s vs 0,12–0,27 s median −0,6 dB (n=441). Kedalaman dan attack/release K TIDAK terukur dari campuran (lihat batas); ini perkiraan tingkat keyakinan rendah | rendah |
| 6 | **Beri VO jeda (rekaman Irav, bagian berikutnya)** | tidak dari mix (VO tidak digeser). Minta jeda ≥ 0,5 s setelah tiap kalimat dan ≈ 0,35 s di koma | jeda ≥ 0,5 s per menit: K 12,0 (Scribe, n=16) / 13,7 (VAD, n=27); ours dari stem VO benar 0 / 1,2 / 0,3. Median jeda K 0,43 s (akhir kalimat 0,505, koma 0,38), ours stem 0,25 / 0,27 / 0,26. Waktu bicara K 68 %, ours 81 % | di Irav |
| 7 | **Potongan gambar di awal frasa** (tim kamera/animator) | batas shot 0,05–0,07 s SEBELUM awal frasa VO; jangan potong di tengah frasa | potongan dalam 0,15 s dari awal frasa: K 89 % (VAD, n=27), ours 44 / 47 / 35 %. Potongan jatuh saat bicara aktif: K 13 %, ours 54 / 16 / 46 %. Gambar mendahului suara 55 ms (K, VAD) vs 80 / 137 / 182 ms | sedang |
| 8 | **Ekor akhir lebih padat** (tanpa suara baru) | ambience setelah musik putus naik +5 dB pada ±4 s terakhir (`ambc` kurva di ujung `END`), tetap tanpa fade, potong keras | level ekor median: K −30,8 dBFS (−34,6…−24,0), ours −37,8 / −37,2 / −39,7. LUFS 3 s terakhir: K −26,9, ours −30,7 / −30,6 / −32,3 | rendah |
| 9 | **Aksen denting di jeda** (2 per menit, hanya di jeda VO) | `earshot make "a single soft bell ting"` atau `kit` `notify mid_tine`, +10 dB di atas bed, di celah ≥ 0,5 s, bukan di bawah kata | nada tahan di luar bicara: K 2,1/menit (0,3…4,0; spektrogram: dering banyak-parsial, kelip naik), ours 0 / 0 / 0,3 | rendah |
| 10 | **Aksen foley di sebagian potongan** (bukan woosh) | `cues_ep4_pN.py`: ketuk/kertas/kain pendek di +60 ms setelah ±25 % potongan | kejadian audio ≤ 0,1 s dari potongan: K 25 % (peluang acak 16 %), selisih tengah +0,066 s (n=1004); ours 28 / 22 / 28 % (acak 30 / 27 / 30 %, tidak lebih baik dari acak) | sedang |
| 11 | **Hook 0–5 s lebih bersih** | maksimum 2 kejadian non-VO di 0–5 s; level 0–5 s = program ±1 dB | K median 1 kejadian (0…12), LUFS 0–5 s program +0,4 (−0,9…+1,6); ours 5 / 5 / 1 kejadian, −1,3 / −1,3 / +1,9 | rendah |
| 12 | **EQ VO (opsional, keyakinan rendah)** | high-shelf −2 dB @ 10 kHz; bell −1,5 dB @ 220 Hz, Q 0,8 | stem VO ours vs campuran K: 150–300 Hz +2,8 / +4,8 / +4,3 vs +1,9; 9,6–15,5 kHz −23,9 / −23,0 / −23,1 vs −25,7. Presence 2,4–4,8 kHz −6,9 / −7,8 / −6,9 vs −8,0; sibilance sama. Selisih ≤ 3 dB dan sebagian karena timbre suara | rendah |
| 13 | **Ceiling TP p3** | limiter p3 longgar sampai hasil AAC −2,0 dBTP | TP K −1,8 (−2,1…0,0); ours −1,7 / −2,1 / **−3,1** | rendah |
| 14 | **Tambah QA ke `measure_ep4.py`** | gagal bila LRA > 4,5 atau LUFS 5 s p95−p5 > 5 atau std bed 10 s > 3,5 | semua dari tabel di atas | rendah |
| 15 | **Dengarkan dulu (verifikasi manusia)** | daftar detik di bagian "Dicek Irav" | semua angka dari campuran, bukan stem K | di Irav |

Tidak diadopsi / tidak perlu diubah:
- **Sting penutup K**: 16/27 video punya tonjolan ekor ≥ 3 dB di 0,8–3,2 s setelah kata terakhir (puncak median 1,64 s, 8,6 dB di atas median ekor), di spektrogram sekitar 19/27 jelas berbentuk kipas harmonik naik-turun (±1 s) lalu meluruh ke hening 0,3 s. Aturan keras Irav (musik putus, potong tanpa suara tambahan) melarangnya, jadi hanya dicatat.
- Kompresi dan dinamika VO sudah sama dengan K (crest per kata K 12,8, ours 13,0 / 12,4 / 12,5 dB; PLR 13,3 vs 13,1 / 12,1 / 12,6): jangan kompres lebih.
- LUFS −14 (K −14,0, ours −14,1 / −14,0 / −14,0), stereo hampir mono (korelasi L/R K 0,994, ours 0,99), hening di tengah 0, stinger 0,36 vs 0,3–0,9 per menit, perubahan musik 0 per menit: sama.
- J-cut/L-cut: K hampir tidak memakainya (lihat bawah). Jangan menambah.

## Gap analysis

| Dimensi | Kacaurus | Kita (p1 / p2 / p3) | Selisih | Dampak | Tindakan |
|---|---|---|---|---|---|
| LUFS terintegrasi | −14,0 (−14,1…−13,2) | −14,1 / −14,0 / −14,0 | 0 | nol | tetap |
| True peak (dBTP) | −1,8 | −1,7 / −2,1 / −3,1 | p3 −1,3 | kecil | #13 |
| LRA (LU) | 3,6 (3,1…4,1) | 6,5 / 5,4 / 8,5 | +1,8…+4,9 | tinggi: VO pelan tenggelam, adegan keras menyentak | #1, #14 |
| LUFS 5 s p95−p5 | 3,4 (2,5…5,1) | 7,0 / 5,6 / 9,4 | +2,2…+6,0 | tinggi | #1 |
| VO di atas bed (dB, estimator sama) | 16,2 (11,1…18,2) | 19,1 / 19,6 / 17,9 (benar 19,0) | +2,7 | sedang: bed terlalu pelan | #2 |
| Bed di jeda vs LUFS | −17,1 | −20,9 / −21,2 / −19,8 | −3,5 | sedang | #2 |
| Std bed per 10 s (dB) | 2,8 | 4,7 / 4,1 / 3,8 | +1,4 | sedang | #4 |
| Bed: energi < 250 Hz / centroid / > 4 kHz | 43 % / 913 Hz / 2,1 % | 22, 9, 5 % / 2202, 1946, 1755 Hz / 4,8, 11,6, 9,2 % | bed ours terang dan tipis di bawah | sedang | #3 |
| Ducking (kedalaman, attack, release) | tidak terukur; isi jeda tidak naik setelah 0,3 s | tetap 4,5 dB, 70 ms / 0,9 s (benar) | tidak bisa dipastikan | rendah | #5 |
| VO spektrum 150–300 / presence / sibilance / udara (dB vs 600–1200 Hz) | +1,9 / −8,0 / −2,5 / −25,7 | campuran +4,2, +5,9, +6,0 / −6,9, −7,8, −6,9 / −5,0, −3,0, −2,6 / −22,6, −20,7, −20,3 | warmth +2…+4, udara +3…+5 (sebagian dari bed ambience) | rendah | #12 |
| Low-cut VO (30–80 vs 300–600) | −16,6 | −15,5 / −16,1 / −18,0 | 0 | nol | tetap |
| Crest per kata / rentang 50 ms / PLR | 12,8 / 17,5 / 13,3 dB | 13,0, 12,4, 12,5 / 19,2, 18,6, 20,3 / 13,1, 12,1, 12,6 | ≈ 0 | nol | tetap |
| Ruang VO (waktu jatuh 9 dB dari puncak akhir kata) | 0,05 s (0,04…0,06): kering | stem 0,08 / 0,035 / 0,07 s, campuran 0,065 / 0,045 / 0,09 | sama (kering) | nol | tetap, tanpa reverb |
| Jeda ≥ 0,5 s per menit | 12,0 (Scribe) / 13,7 (VAD) | stem benar 0 / 1,2 / 0,3 | −12 | tinggi: VO terasa mengebut | #6 (Irav) |
| Median jeda / p90 | 0,43 / 0,67 s | 0,25 / 0,27 / 0,26 / 0,39–0,43 s | −0,17 | sedang | #6 |
| Waktu VO aktif | 68 % (63…72) | 81 / 82 / 81 % | +13 poin | sedang | #6 |
| Napas | tak terdeteksi (0/menit) | tak terdeteksi | tidak diketahui | | tidak bisa dipastikan |
| Potongan gambar per menit | 18,6 (16,7…20,9) | 25,1 / 16,8 / 14,1 | p1 +6,5 | rendah | #7 |
| Potongan dalam 0,15 s dari awal frasa | 89 % | 44 / 47 / 35 % | −45 poin | sedang: gambar dan suara tidak berpapasan | #7 |
| Potongan saat VO aktif | 13 % (Scribe 5,5 %) | 54 / 16 / 46 % | +30 poin | sedang | #7 |
| Pergantian penutur (n=180, label Scribe): potong keras di jeda / J-cut / L-cut / tanpa | 87 % / 5 % / 3 % / 5 % (suara mulai 0,09 s setelah potongan) | tidak dapat dibandingkan (tanpa label penutur ep4) | | | tidak perlu J/L |
| Kejadian audio ≤ 0,1 s dari potongan | 25 % (acak 16 %) | 28 / 22 / 28 % (acak 30 / 27 / 30 %) | ours tak lebih baik dari acak | rendah | #10 |
| Kejadian non-VO di jeda per menit | 8,7 (4,3…13,5) | 7,9 / 7,3 / 8,6 | ≈ 0 (tapi lihat batas: di ep4 hanya 16–79 % cocok SFX asli, sisanya musik/ambience) | tidak pasti | |
| Kelas kejadian di jeda per menit (pop/klik, benturan, foley pendek, ding, sapuan) | 4,7 / 3,0 / 2,5 / 0,63 / 0,22 | 5,0 / 0,8 / 1,5 / 0,62 / 0 (rata-rata) | benturan ours lebih sedikit | rendah | |
| Nada tahan (dering) per menit | 2,1 (0,3…4,0) | 0 / 0 / 0,3 | −2 | rendah | #9 |
| Hook: kata pertama / bicara 0–5 s / LUFS 0–5 s vs program / kejadian non-VO | 0,37 s (Scribe) / 84 % / +0,4 / median 1 | 0,0 s / 93, 81, 59 % / −1,3, −1,3, +1,9 / 5, 5, 1 | p1, p2 hook pelan dan ramai | rendah | #11 |
| Akhir: ekor setelah kata terakhir | 4,6 s (4,0…5,9) | 3,3 / 3,2 / 5,0 | −1,3 | rendah | tetap |
| Akhir: level ekor median / LUFS 3 s terakhir | −30,8 dBFS / −26,9 | −37,8, −37,2, −39,7 / −30,7, −30,6, −32,3 | −7 dB | sedang | #8 |
| Akhir: sting ekor / hening terakhir | 16/27 terukur (≈ 19/27 di spektrogram), puncak 1,64 s setelah kata; hening 0,32 s | tanpa sting, hening 0,02 s (potong keras) | by design | | tidak diadopsi |
| Jeda VO ≥ 0,8 s di 12 s terakhir | 17/27 | 1/3 | | rendah | #6 |
| Hening di tengah | 0/27 | 0/3 | 0 | nol | tetap |
| Stereo (korelasi L/R) | 0,994 | 0,99 / 0,994 / 0,99 | 0 | nol | tetap |
| Kodek | AAC 131 kbps (16/27), 52–64 kbps (11/27), potong 15,2 kHz | AAC 192 kbps, 16 kHz | | tidak berlaku | |

## Temuan inti per topik (ringkas)

**Loudness dan kurva.** Semua K di −14 LUFS dengan kurva 3 s yang menempel di −16…−12,5 (lihat `contoh/kurva_loudness.png`); ep4 merah turun −21 di 5–25 s p1 dan p3 dan naik −10 di p1 115 s dan p3 190 s. Penyebabnya level VO, bukan musik: stem VO di segmen itu −26 LUFS vs bed −36, jadi VO−bed lokal di p3 5–20 s hanya sekitar 10 dB (K sekitar 16).

**Ducking dan bed.** Kedalaman duck, attack, release K tidak bisa diukur dari campuran. Bukti tidak langsung: bed K tidak naik di jeda panjang. Ep4 tidak punya cukup jeda panjang untuk kalibrasi (kenaikan bed ep4 n=9, tidak konklusif). Bed K gelap, tonal, berat di bawah 250 Hz.

**VO.** EQ dan kompresi sudah dekat K (tabel). Ruang: keduanya kering (jatuh 9 dB dalam 0,03–0,09 s). Warmth dan udara kita sedikit lebih besar.

**Jeda.** Pola K: tiap kalimat diakhiri jeda sekitar 0,5 s, koma 0,38 s, dan 63 % video punya jeda ≥ 0,8 s sebelum kalimat penutup. VO ep4 berjalan rapat (jeda ≥ 0,8 s hampir tidak ada).

**SFX.** Di jeda, kelas terbanyak K: pop/klik kecil, benturan, foley pendek. Dari spektrogram: kicau meluncur naik pendek (±0,1 s, 0,5–2 kHz, mirip "bloop"), dering banyak-parsial yang meluruh ±1 s, tangga harmonik nada petik, satu kasus riser harmonik yang berhenti tepat di potongan (4c5c89ef 89,4–90,0 s). Woosh rutin tidak terlihat, tapi satu riser ada (dilarang Irav, tidak ditiru). Ambience K = pita noise/dengung kontinu (a8306360, 4cbca7ef, 219418f5); ambience ep4 = busur burung dan garis jangkrik diskret. SFX di bawah VO TIDAK terukur untuk K (lihat batas).

**Musik.** Ada di semua K sebagai bed rendah-gelap-tonal (flatness 0,035). Tempo K tidak dapat dipastikan: estimator saya salah di campuran ep4 (benar 77 BPM dari stem; campuran memberi 150 / 125 / 77) jadi median K 103 BPM (58…162) tidak boleh dipakai. Kunci dari isi jeda: margin tonalitas rendah (mis. 431f05b1 G minor 0,55 vs G mayor 0,53), tidak dilaporkan. Mood hanya tafsiran spektral: gelap, hangat, tonal. Perubahan musik di titik cerita: 0 kejadian per menit di K dan ep4 (chroma 10 s); level bed 12 s terakhir vs median: K +0,8 dB (−5,0…+5,3), ours −2,7 / −1,8 / −6,1 (bed kita turun di akhir, K tidak).

**Transisi audio.** K memotong keras di jeda (87 %), gambar mendahului suara sekitar 55–90 ms. J-cut hanya 5 % (median 0,70 s) dan L-cut 3 % (median 0,74 s). Tidak ada whoosh transisi.

## Dicek Irav dengan headphone (saya tidak bisa mendengar)
- K 431f05b1 118,8–123,3 s dan faf6bea0 71,5–75,9 s: sting penutup (kipas harmonik) dan ekor.
- K 4c5c89ef 89,4–90,1 s: riser yang berhenti di potongan.
- K f8bf7f4e 47,2–51,5 s: dering, kicau meluncur, nada tahan.
- K 4c5c89ef 33,3 s dan faf6bea0 54,0 s: nada tahan (dering).
- K 90f7fa0e 55,26 s: perpindahan bed di potongan.
- Ours p3 5–20 s dan p1 5–15 s (VO pelan, bed terlalu dekat); p1 115,8 s dan p3 190 s (puncak keras).
- Setelah #1 dan #2 diterapkan: p3 5–20 s harus terdengar jelas tanpa menaikkan volume.

## Batas dan hal yang tidak dapat dipastikan
- Semua dari campuran AhaTik (AAC 52–131 kbps, potong 15,2 kHz); kompresi YouTube/AhaTik tidak dapat dipisahkan dari kompresi aslinya. Tanpa stem K: kedalaman duck, isi bed (musik vs ambience), SFX di bawah VO tidak terpisahkan.
- Kalibrasi pada ep4 (stem diketahui): estimator VO−bed benar (≤ 0,6 dB). VAD pada campuran melebihkan jeda ≥ 0,5 s ep4 sekitar +1,3…+4,0 per menit dibanding stem (K bias sama atau lebih kecil karena VO-nya rata), maka jeda K 13,7 hampir pasti dilebihkan sedikit; angka Scribe 12,0 dan estimator lama 5,8 sama-sama jauh di atas ours 0,5. Detektor SFX di campuran ep4: pada jeda hanya 16 / 79 / 18 % deteksi cocok log SFX asli, recall 26–38 % (SFX asli cuma 7 % jatuh di luar bicara), jadi jumlah SFX per menit TIDAK bisa dibandingkan; hanya kehadiran kelas di jeda. Dentum sub-bass di luar jeda dibuang dari hitungan SFX: di p1 asalnya 27 % VO, 18 % musik, 19 % SFX, 5 % ambience, 32 % tak jelas (diperiksa lewat stem).
- Pemisahan penutur: label Scribe (16 video); f0 hanya presisi 0,5, recall 0,38, dipakai bukan untuk angka di atas.
- Cap waktu kata ep4 adalah hasil whisper + alignment naskah (±0,1 s); sudah diimbangi dengan VAD audio untuk jeda dan potongan.
- Dering/riser/kicau diklasifikasi dari bentuk spektrogram dan fitur onset, belum didengar.
- Saya TIDAK mengubah mix atau scene. Simulasi pelurusan VO hanya pada stem pra-master di folder kerja (tanpa limiter, loudnorm dua pass); hasil nyata akan sedikit berbeda.
