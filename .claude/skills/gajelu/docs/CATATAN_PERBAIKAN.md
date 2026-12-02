# Catatan Perbaikan Staf GajeLu

Buku harian belajar kantor produksi. Setiap staf menambah satu entri di akhir tugas. Entri baru di bawah. Baca semua entri sebelum mulai kerja supaya kesalahan lama tidak berulang.

Format entri:

```
## <tanggal> · <staf> · <episode/tugas>
- Dicoba:
- Hasil (ukur atau lihat, bukan perasaan):
- Masih kurang:
- Perbaikan untuk berikutnya:
```

## 2026-12-01 · produser · ep3 "Bakso Tergantung" (catatan awal dari pekerjaan sebelumnya)
- Dicoba: bangun ep3 penuh (6 scene), cahaya gaya Kacaurus, mix audio tanpa gumam.
- Hasil: audio −15,9 LUFS, puncak −6,7 dBFS, 96,5 s. Render 1080x1920 sedang berjalan.
- Masih kurang: beberapa close-up menampilkan punggung atau topi, bukan wajah (akibat desain model dan susunan kelompok); beberapa shot terlalu dekat untuk 9:16; kemunculan Pak Amba terlalu halus; qaScan masih mencatat s01 13,25–13,75 (Adit menembus sesuatu), s03 32,75 (Satria menembus node Tripo), s04 52,5–53,25 (kamera menyentuh benda); musik hanya loop 22 detik, sebagian SFX sintetis.
- Perbaikan untuk berikutnya: periksa arah hadap karakter saat close-up; ukur angka grade render dibanding tabel target; ganti SFX sintetis dengan rekaman asli bila kuota atau Openverse tersedia; ukur audio 34 video referensi untuk menetapkan target mix.

## 2026-12-01 · analis video · audio 34 referensi + 8 brief staf
- Dicoba: ukur audio 34 video referensi (ffmpeg ebur128 + numpy, `scripts/ukur_audio_ref.py`, nice 19, satu proses per waktu; hasil `analisa_ref/audio/`), tulis 8 brief `docs/BRIEF_ANALIS/`, buat `scripts/ukur_video.py` dan uji pada Kacaurus 431f05b1.
- Hasil: semua referensi −14,0 LUFS (±1), puncak −2 dBTP, LRA Kacaurus 3,7. Bed Kacaurus rata dan terdengar: VO 18,5 dB di atas bed, naik-turun bed 2,9 dB; Kacaurus memberi 5,8 jeda VO ≥0,5 s per menit dan 14/19 punya jeda 1–3 s sebelum kalimat penutup; hening total di tengah video hanya 2/19. ep3 mix: −15,9 LUFS, puncak −6,7, VO 27,6 dB di atas bed (bed nyaris tak terdengar), std bed 11 dB (ducking memompa), 8 lubang hening (34,2–79,8 s), dua woosh (17,45 s, 65,7 s). Video 86e02a8a = audio sama dengan 77b2d48a.
- Masih kurang: earshot belum bisa mendengar (ekstra listen tidak terpasang; berat, tidak dipasang selama render), jadi isi bed/SFX hanya tafsiran dari spektrum. Ukuran gambar ep3 dan fase 2 (warna bayangan/rim per video) ditunda karena render ep3 berjalan (2 worker, load 9–11). Suhu R−B alat baru (+41,6 pada 431f05b1) belum dicocokkan dengan definisi buku (+28,6 rata-rata).
- Perbaikan untuk berikutnya: setelah render selesai, jalankan `ukur_video.py` pada ep3 final, ukur 3–5 video K untuk kalibrasi suhu, ukur warna bayangan dan rim per video, pasang ekstra listen earshot lalu dengarkan detik-detik di brief sound designer. Ubah target LUFS di buku dari −16 ke −14 bila produser setuju.

## 2026-12-01 · sound designer · ep3 audit SFX + mix ulang (−14 LUFS)
- Dicoba: audit semua aksi di layar terhadap kode scene (web/ep3/s01-s06.js, _ep3_b.js) dan frame render; tulis ulang `sfx3/mix_ep3.py` (foley dirender numpy, level relatif VO, bed dikalibrasi sebagai satu blok); target baru dari analis: −14 LUFS, puncak ≤ −2 dBTP, bed ±19 dB di bawah VO, duck 3–6 dB, tanpa lubang hening, tanpa woosh.
- Hasil (ukur): sebelum → sesudah. LUFS −15,9 → −14,0; puncak −6,7 → −3,3 dBTP (m4a, setelah AAC); VO−bed (analis) 27,6 → 19,8 dB (integrasi VO vs bed ter-duck, stem); naik-turun bed std 11,0 → 2,5 dB, lompatan ≥12 dB 14,3/mnt → 0; duck saat VO bicara median 5,2 dB (3,3–6,8); lubang hening total 8 → 0; cue 73 → 231 kejadian (67 SFX aksi/foley satu-per-satu + 164 langkah yang diletakkan pada kontak kaki klip 'walk'); durasi 96,5 s. Foley yang menimpa kata VO: 219 dari 231, selisih terkecil 17,3 dB di bawah kata VO (median 25,9).
- Temuan penting: mix lama tidak terdengar. Aset dipakai dengan level mentah, jadi musik −31 s/d −64 dB, langkah −57 s/d −64 dBFS, ambience ±48 dB di bawah VO; `sit_chair` mengetuk 1,65 s setelah cue (jatuh di scene 2), 'cup_slide' berbunyi saat cangkir di udara, broom/bowl_clink/ladle tidak punya aksi di layar (dibuang). pre.wav ditulis 16-bit sehingga VO (+3 dBFS) terpotong. AAC menambah ±2,3 dB puncak sejati: loudnorm biasa menghasilkan −1,3 dBTP, jadi dipakai gain tetap + alimiter.
- Masih kurang: saya tidak bisa mendengar; semua keselarasan dihitung dari kode dan angka. Musik masih loop 22 dtk ElevenLabs (mystery punya lubang −71 dB di 14–16 dtk loop, dihindari dengan dua lapis). Langkah = irisan dari loop ElevenLabs (sintetis), bukan rekaman asli; cloth/cup/tap/kertas dari earshot (dipelajari dari rekaman domain publik); cangkir ada 2 rekaman asli CC0 (Freesound 568757, 389432). ElevenLabs 401 quota_exceeded, Openverse 429. 8 detik hening lama sekarang tertutup bed. Amb 'crowd' (67–88 dtk) tetap berupa dengung generatif: periksa tidak terdengar seperti gumam.
- Perbaikan untuk berikutnya: ukur level tiap aset sebelum memberi angka gain (hit50 + referensi VO); selalu tulis pre-mix float; cek puncak setelah encode AAC, bukan sebelum; bandingkan foley dengan frame kode scene sebelum menambah cue (jangan buat cue dari komentar).

## 2026-12-02 · art director 3D · ep4 "Berburu Harta Karun": rencana aset + prototipe air terjun
- Dicoba: baca naskah, storyboard v2, 3 MP3 (186,2 / 193,5 / 192,2 s = 9,5 menit), dokumen kantor; tulis `docs/EP4_ASET_RENCANA.md`; prototipe `web/gjwaterfall.js` (`buildWaterfall`, tinggi 16 m sempit untuk 9:16, 10 lapisan: tebing, bongkahan, dasar, tirai 3 lapis, kolam Reflector, tanaman, spray, kabut, berkas cahaya, pelangi). Tanpa browser (render ep3 jalan).
- Hasil (ukur di node, bukan render): `node --check` lolos; build 0,67 s; total 117.406 segitiga (tebing 33,6k, bongkahan 43,1k, tirai 21,6k, tanaman 9,7k, dasar 6,3k, spray 2,8k); 0 vertex NaN; dua build identik (deterministik); tidak ada `Math.random`/`Date`/clock. Waktu render +1,5-2,5 s/frame HANYA perkiraan; shader belum pernah dikompilasi.
- Temuan: (1) storyboard 16:9 tetapi Irav memutuskan 9:16; (2) VO bilang gudang Pak Ambah tapi storyboard v2 melarang pindah ke gudang; (3) `mawar.glb` belum ada di `web/lo` (mentah 2 juta segitiga); (4) PEMILIK RUMAH tidak punya model, karakter baru dilarang; (5) BokehPass dan GTAOPass menggambar ulang scene dengan material depth/normal sehingga objek transparan terbaca padat: harus dibungkus `setTransparentVisible`; (6) `UniformsUtils.merge` dan `Reflector` menggandakan nilai uniform: waktu tidak ikut terbagi, harus disetel per material; (7) baris `#include` shader harus di awal baris.
- Masih kurang: semua belum dilihat sebagai gambar; sprite tanpa soft-particle; pelangi artistik; aset lain (terrain, bambu, saluran, peta+botol, pipa, beringin) belum dibangun.
- Perbaikan untuk berikutnya: begitu render ep3 selesai, buka `ep4_wf.html`, kompilasi shader, ukur s/frame dan 6 angka grade pada 3 shot, bandingkan dengan target tabel; minta analis video mencari referensi air terjun dari Drive Irav.

## 2026-12-02 · penulis-storyboard (analis) · ep4 "Berburu Harta Karun" (analisa, belum ada scene)
- Dicoba: baca naskah + storyboard (±5300 kata) + 3 VO (186,2 / 193,5 / 192,2 s); timing kata. ElevenLabs Scribe dicoba dulu: HTTP 401 `quota_exceeded` ("0 credits remaining, 207/215/214 credits required") di ketiga part. Cara lain: faster-whisper small (CPU, 1 thread, nice 19, tanpa browser) lalu alignment Needleman-Wunsch ke naskah -> `audio4/part{1,2,3}_words.json` (+ `_lines.json`, `_words_raw.json`). Hasil ditulis ke `docs/EP4_ANALISA.md` (71 shot, 12 bagian).
- Hasil (ukur): 98% kata naskah cocok langsung dengan STT (426/435, 454/462, 435/448). Cek silang dengan energi suara 10 ms: awal kata median selisih 0,045 / 0,045 / 0,075 s, p90 0,09 / 0,14 / 0,22 s. Tempo 2,34 / 2,39 / 2,33 kata/detik (Kacaurus 2,2). Jeda VO >= 0,5 s: 1,3 / 2,2 / 2,5 per menit (Kacaurus 5,8; ep3 0). Nada dasar per tokoh konsisten di tiga part (Adit 123-131 Hz, Ucup/Mawar 250-271, pemilik rumah 302), mendukung atribusi naskah. Rencana 7,4 shot/menit vs Kacaurus 17,5. Perbedaan VO-naskah: 5 (ekstra "Aku ikut" 28,3 s, "Atau uang. Banyak uang." 152 s, teriakan "Hah? Mana!" 83 s P2, "Semua," 190 s P3, "Cuk"/"Cup").
- Masih kurang: Scribe tidak tersedia, jadi pembicara per baris dari naskah dan sambungan tanpa jeda boleh meleset 0,3-0,5 s; tidak ada yang bisa didengar (3 titik perlu telinga Irav). Model Mawar belum ada di `web/lo`; air terjun, beringin, bambu, saluran, pipa dll belum ada. Format 9:16 diputuskan Irav (storyboard salah tulis 16:9).
- Perbaikan untuk berikutnya: kalau kuota Scribe pulih, jalankan ulang Scribe dan bandingkan dengan `part*_words.json` (format sama). Untuk STT lokal: `av` versi di venv menolak `metadata_errors`, jadi beri faster-whisper array float32 16 kHz hasil ffmpeg, bukan path file. Minta Irav menuliskan jeda 0,6-1,5 s sebelum jawaban lucu pada naskah/VO berikutnya (brief analis).
