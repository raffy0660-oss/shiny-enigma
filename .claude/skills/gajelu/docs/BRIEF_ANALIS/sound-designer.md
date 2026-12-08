# Brief analis · Sound designer (1 Des 2026)

Sumber: ukuran audio baru 34 video referensi (`analisa_ref/audio/RINGKASAN_AUDIO.md`, angka mentah per video `analisa_ref/audio/*.json`, alat `scripts/ukur_audio_ref.py`). K = Kacaurus (19 unik; 86e02a8a salinan 77b2d48a), E = Inggris (14). ep3 = `out/ep3_mix.m4a`. Angka "VO di atas bed" adalah perkiraan dari campuran (lantai energi di sela kata), bukan stem. Kalibrasi: VO ep3 saja (tanpa bed) terbaca 29,5 dB, jadi itu batas atas "tanpa bed".

## Aturan terukur dari referensi
1. **Loudness −14 LUFS, puncak −2 dBTP.** K median −14,0 (−14,2…−13,0), E −14,1; puncak K −1,9, E −2,1. Semua 33 video unik dalam ±1 LU. LRA K 3,7 LU (3,0…4,1, kecuali f8bf7f4e 8,3), E 2,2.
2. **Bed (musik/ambience) selalu terdengar, tipis dan rata.** K: bed 17,3 LU di bawah loudness, VO 18,5 dB di atas bed (16,8…23,7). E lebih padat: 15,1 LU / 15,1 dB. Naik-turun bed antar jendela 2 s hanya 2,9 dB (std); lompatan bed ≥12 dB median 0 per menit. Artinya: tidak ada ducking yang memompa.
3. **Jeda bicara dibiarkan bernapas (K), bukan hening.** K punya 5,8 jeda VO ≥0,5 s per menit (jeda terpanjang median 1,5 s), dan bed tetap jalan di jeda itu. E: VO tanpa jeda sama sekali (0 jeda ≥0,5 s).
4. **Hening total hampir tidak pernah.** Hening total (VO dan bed sama-sama hilang) di tengah video hanya di 2/19 K dan 0/14 E. Contoh langka: f8bf7f4e bed putus 48 s lalu hening pendek 48,4–50,9 s menjelang akhir; 4c5c89ef hening 53,3 s tepat sebelum musik baru masuk 56 s.
5. **Jeda sebelum penutup/punchline = jeda VO di atas bed, bukan potong musik.** 14/19 K punya jeda VO ≥0,8 s di 12 detik terakhir: 8e754a24 85,6 s (2,9 s), a3bf889d 129,8 s (2,3 s), 77b2d48a 130,2 s (2,1 s), faf6bea0 73,6 s (2,0 s). Lalu 14/19 K berakhir dengan hening sekitar 0,4 s; loudness jangka pendek turun ke −25…−30 LUFS di 3 detik terakhir. E (0/14) berhenti mendadak pada level penuh.
6. **Musik jarang putus atau masuk mendadak.** Median 0 kejadian per menit. Kejadian yang ada: 6f162fc1 86 s dan 88 s, d625afb7 452 s (penutup), Why Sailors 8 s, Pink Prison 26 s. Ini bukan aturan, hanya alat sesekali.
7. **Isi jeda K bertonal (tafsiran: musik lembut), E lebih bising.** Kerataan spektrum isi jeda K 0,05, E 0,25. Transien (kandidat SFX) hanya ada di 8 % jeda K. Tafsiran: Kacaurus hampir tidak memberi SFX di sela bicara; belum dicek dengan telinga.

## ep3 kita dibanding referensi (terukur)
| | Referensi K | ep3 | Selisih |
|---|---|---|---|
| LUFS / puncak | −14,0 / −1,9 | −15,9 / −6,7 | 1,9 LU terlalu pelan, headroom terbuang 4,8 dB |
| VO di atas bed | 18,5 dB | 27,6 dB | bed sekitar 9 dB terlalu pelan, nyaris sama dengan VO tanpa bed (29,5) |
| Naik-turun bed (std) | 2,9 dB | 11,0 dB | sidechain ratio 9 / release 450 ms memompa: 14,3 lompatan ≥12 dB per menit |
| Hening total di tengah | 2/19 video | 8 lubang | 34,2 · 38,8 · 52,2 · 67,2 · 70,8 · 71,7 · 75,4 · 79,8 s |
| Jeda VO ≥0,5 s | 5,8/menit | 0 (terpanjang 0,34 s) | VO terlalu rapat untuk gaya K |
| Woosh | dilarang Irav | `whoosh` 17,45 s, `card_whoosh` 65,7 s di `sfx3/mix_ep3.py` | melanggar preferensi |

## Tiga perbaikan teratas
1. Naikkan bed sekitar 9 dB dan ganti ducking keras dengan duck tetap 3–6 dB (ratio ≤3, release ≥800 ms) supaya VO−bed sekitar 18 dB dan std bed ≤4 dB. Lubang hening di 8 detik di atas harus terisi bed atau ambience.
2. Master ke −14 LUFS, puncak sejati −1,5 sampai −2 dBTP (bukan −16). Ubah angka di `BUKU_PEGANGAN_STAF.md` setelah disetujui.
3. Hapus atau ganti dua woosh (17,45 s dan 65,7 s) dengan suara benda nyata (HP diletakkan, kertas). Untuk "putus mendadak" di 92,4 s: boleh (ada contoh langka di referensi), tapi isi sisa 4 s dengan ambience ruang, bukan hening total.

## Belum diketahui
- Isi jeda yang sebenarnya (musik, ambience, atau SFX): ekstra `listen` earshot belum terpasang (butuh torch + 2 GB model, CPU berat) dan tidak boleh dipasang selama render. Daftar detik di atas perlu didengar Irav atau dicek earshot setelah render selesai.
- Rasio musik vs ambience di dalam bed, dan SFX yang tertutup VO: tidak bisa dipisah tanpa pemisahan stem.
- Genre/instrumen musik referensi.

## Update 5 Des 2026 (analisa dalam, `gap-analysis-kacaurus.md`)
- Jeda beat 0,7–1,2 s disisipkan ke VO sebelum render (2–3/menit), diisi room tone/ambience, bukan hening digital. Jeda terpanjang 1–2 s di 70–95 % durasi. Lalu geser `words.json` sesuai sisipan.
- Tanpa woosh di punchline; aksen cukup potongan + CU.
