# Resep cerita & retensi (analis, 5 Des 2026)

Data: 22 video K, ditambah ep4 P1–P3. Bukti ada di `analisa_ref/dalam/struktur/*.json`, `cerita_manual.json`, `contoh/hook_*.jpg`, `akhir_*.jpg`, dan `jeda_*.jpg`. Skrip: `scripts/ukur_dalam_analisa.py`. Tanda (t) = tafsiran.

## Angka
| Ukuran | K median (p10–p90) | ep4 P1/P2/P3 |
|---|---|---|
| Kata pertama terdengar | 0,34 s | 0,0 s |
| Kalimat pertama selesai | 4,5 s (2,8–14,9) | 3,0 / 2,2 / 0,8 |
| Potongan pertama | 2,9 s (1,9–5,0) | 2,6 / 0,9 / 2,5 |
| Kata 0–5 s | 13,5 | 16 / 13 / 11 |
| Potongan/menit per desil durasi | rata 17,8–21,5 (tanpa lonjakan) | P2 desil ke-4 = 73/menit |
| Kalimat per menit | ±17,5 | ±25 |
| Ganti pembicara/menit | 3,8 (0,8–9,7) | 14–16 |
| Kata isi baru per 10 s (awal → akhir) | 12,9 → 7,2 | P1 10,7 → 10,3 |
| Jeda ≥0,5 s/menit | 11,2 | 1,6–2,5 |
| Jeda ≥0,7 s yang diakhiri potongan (±0,4 s) | 2,6/menit; 98 % jeda | 0 |
| Potongan di AWAL jeda | 0 % (gambar ditahan selama jeda) | — |
| Jeda terpanjang | 1,15 s, posisi 0,7–0,94 durasi pada 17/22 | 0,6–1,3 s |
| Reset warna/latar besar (ΔE>15) | 10/menit, setiap 3,7 s | 9–15/menit |
| Ekor setelah kata terakhir | 4,6 s (kartu akhir) | 3,2 / 3,2 / 5,0 |

## Pola hook (koding manual 22 video, `cerita_manual.json`)
- A, **in media res** ("Gue lagi X, pas Y"): 9/22. Contoh 6f16 0,4 s: "...baru tiga jam, adiknya udah hilang satu."
- B, **hasil/twist dulu, lalu mundur**: 8/22. Contoh 219418f5: "Jam tiga pagi … ada yang ngitung duit", lalu "Mundur empat hari" di 7,1 s.
- C, **masalah + taruhan**: 5/22. Contoh 0ec5: banjir, lalu hadiah "bebas iuran setahun" di 4,2 s.
- Semua 22 menaruh **anomali/konflik dalam 1–2 kalimat pertama (≤ 8 s)**. Angka atau waktu konkret muncul di kalimat 1 pada 12/22.
- Visual hook: shot 1 = tokoh di situasinya. Di 1,5–3 s ada potongan ke **benda/insert** yang disebut (kaleng 219 4,0 s, papan tulis a3bf 4,0 s, layar HP faf6 3,0 s, buku kas b87 5,0 s).
- **Kartu judul 0–1 s** (2 baris putih + kuning): 8/22. Opsi, bukan aturan. Contoh 0ec5 "BANJIR / SEGANG", 90f7 "KAMAR GUE / DISEWAIN".
- **Rantai seri:** kalimat akhir satu video menjadi kalimat pembuka video berikutnya. Ada 6 pasangan: a3bf→6f16, 0ec5→8e75, 8e75→43e0, 219→c373, c373→431f, 61c4→1b9c. ep4 P1→P2 ("ternyata pipa" → "ini bukan pipa biasa") sudah memakai pola ini.

## Pola akhir (22 video)
- P, punchline satu kalimat (ironi/callback): 12 (2 di antaranya juga cliffhanger). F, cliffhanger: 6. E, hangat/emosional: 4.
- Kalimat akhir sering diucapkan di **shot wide yang ditarik mundur**, lalu ditahan (6f16 101 s, 8e75 82 s, a3bf 126 s, b6fa 112 s). Sesudahnya kartu "BERSAMBUNG… / Bagian N: <judul berikut>" atau "TAMAT / SERI NN · judul" di atas frame terakhir yang gelap dan buram (0ec5, 43e0, 6f16, 8e75, a830, b87).

## Lakukan / jangan
- **Lakukan:** naskah per menit memuat 2–3 "beat jeda". Formatnya: [kalimat setup] (jeda 0,7–1,2 s, gambar DITAHAN) → potong tepat di kata pertama berikutnya → [reaksi/punchline].
- **Lakukan:** jeda terpanjang (1–2 s) diletakkan di 70–95 % durasi, sebelum kalimat penutup.
- **Lakukan:** kalimat 1 ≤ 4,5 s dan berisi anomali, angka/waktu, atau twist episode sebelumnya. Kalimat akhir Part N menjadi kalimat awal Part N+1.
- **Lakukan:** informasi baru turun menjelang akhir (12,9 → 7,2 kata isi baru/10 s). Akhir video itu bayaran, bukan penjelasan baru.
- **Jangan:** dialog ping-pong 14–16 ganti/menit tanpa jeda (ep4). K: 3,8 ganti/menit, narator 83 % kata (t: narator memberi arah, dialog hanya bumbu).
- **Jangan:** lonjakan potongan (P2 ±82–84 s, 73/menit). Ritme K rata dari awal sampai akhir.

## Parameter pipeline
- Daftar beat ditulis di naskah sebagai `(jeda 0.9)`. Sound designer menyisipkan hening berisi room tone/ambience, bukan digital silence, ke VO sebelum render, lalu `words.json` digeser sesuai sisipan.
- `cam*.js`: shot A berakhir = awal kata pertama sesudah jeda, ±0,05 s. Shot A tidak boleh dipotong di awal jeda.
- Target QA (`scripts/ukur_dalam_analisa.py`): `jeda07_potong_di_akhir_jeda` ≥ 0,8; `jeda_05_per_menit` ≥ 8; `potong_per_menit_total` 17–23; `ganti_pembicara_per_menit` ≤ 8.

## Belum diketahui
- Transkrip v2 memakai whisper small (sebagian salah dengar; a830 awal rusak).
- "Gag per menit" tidak bisa diukur langsung. Proksinya beat jeda+potong 2,6/menit dan penanda twist ("ternyata/tapi/padahal/malah…") 1,3/menit (kita 1,5–2,9).
- Kurva retensi penonton tidak tersedia; angka di sini adalah struktur, bukan data retensi.
