# Ringkasan audio 34 video referensi

Kacaurus 19 video unik (86e02a8a = salinan 77b2d48a, dibuang), Inggris 14. ep3 = `out/ep3_mix.m4a`. Alat: `scripts/ukur_audio_ref.py` (ffmpeg ebur128 + numpy, tanpa pemisahan stem). Angka "perkiraan" diturunkan dari campuran, bukan stem.

| Ukuran | Kacaurus median (rentang) | Inggris median (rentang) | ep3 kita |
|---|---|---|---|
| LUFS terintegrasi | -14.0 (-14.2 … -13) | -14.1 (-15.1 … -14) | -15.9 |
| Rentang loudness (LU) | 3.7 (3 … 8.3) | 2.15 (1.7 … 3.2) | 3.4 |
| Puncak sejati (dBTP) | -1.9 (-2.1 … 0.5) | -2.1 (-3.5 … -1.9) | -6.7 |
| Porsi jendela 2 s berisi bicara | 0.97 (0.654 … 0.981) | 1.0 (0.939 … 1) | 1.0 |
| VO di atas bed (dB, perkiraan) | 18.5 (16.8 … 23.7) | 15.05 (12.2 … 17.2) | 27.6 |
| Bed relatif LUFS (LU) | -17.3 (-22 … -16.2) | -15.1 (-16.6 … -12.5) | -27.1 |
| Naik-turun bed antar jendela (dB, std) | 2.9 (1.9 … 6.2) | 3.25 (2.4 … 3.9) | 11.0 |
| Bed lompat ≥12 dB per menit | 0.0 (0 … 2.25) | 0.0 (0 … 0.93) | 14.3 |
| Jeda VO ≥0,5 s per menit | 5.8 (1.6 … 11.8) | 0.0 (0 … 0) | 0.0 |
| Jeda VO terpanjang (s) | 1.5 (0.59 … 2.88) | 0.32 (0 … 0.47) | 0.34 |
| Isi jeda relatif LUFS (LU) | -16.2 (-18.9 … -14.6) | -8.15 (-10.4 … -7.6) | -22.5 |
| Kerataan spektrum isi jeda (0 tonal … 1 bising) | 0.05 (0.015 … 0.793) | 0.25 (0.207 … 0.311) | 0.111 |
| Porsi jeda yang berisi transien | 0.08 (0 … 0.19) | 0.0 (0 … 1) | 0.25 |
| Denyut suku kata per detik (proksi) | 3.83 (3.18 … 3.95) | 3.96 (3.82 … 4.02) | 3.27 |
| Kata per detik (transkrip) | 2.24 (2.04076 … 2.33607) | 3.74 (3.51288 … 3.90217) | 2.4 |

- Kacaurus dengan jeda VO ≥0,8 s di 12 detik terakhir: 14/19. Berakhir dengan hening ~0,4 s: Kacaurus 14/19, Inggris 0/14.
- Video dengan hening total (VO dan bed sama-sama turun >30 dB) di tengah video: Kacaurus 2/19, Inggris 0/14; ep3 kita: 8 lubang hening (34.24, 38.78, 52.16, 67.21, 70.84, 71.68, 75.42, 79.77 s).

## Per video

| Video | dur | LUFS | LRA | TP | VO−bed | bed std | jeda≥0,5/mnt | jeda akhir (t, s) | hening tengah | kata/s |
|---|---|---|---|---|---|---|---|---|---|---|
| AhaTik_kacaurus_0ec5ae22-0955-44bf | 109 | -14.0 | 3.3 | -2.0 | 18.2 | 3.3 | 5.5 | [107.05, 1.27] | 0 | - |
| AhaTik_kacaurus_219418f5-8ed1-4d1e | 169 | -14.1 | 4.0 | -2.0 | 18.2 | 2.3 | 3.2 | [167.78, 0.88] | 0 | - |
| AhaTik_kacaurus_431f05b1-9c14-40b7 | 124 | -14.2 | 3.6 | -1.5 | 18.5 | 1.9 | 5.8 | - | 0 | 2.24 |
| AhaTik_kacaurus_43e088d8-080f-4c46 | 112 | -13.9 | 3.6 | -1.8 | 18.4 | 2.5 | 1.6 | - | 0 | - |
| AhaTik_kacaurus_4c5c89ef-0137-43ed | 539 | -14.0 | 3.9 | -0.5 | 22.5 | 3.7 | 7.6 | [536.4, 0.89] | 2 | - |
| AhaTik_kacaurus_562d1202-35ff-4bdd | 323 | -14.0 | 3.5 | -2.0 | 20.0 | 3.3 | 6.7 | [320.83, 1.7] | 0 | 2.25 |
| AhaTik_kacaurus_6f162fc1-6114-44a3 | 107 | -13.0 | 3.7 | 0.5 | 21.4 | 3.5 | 8.4 | [105.26, 1.33] | 0 | - |
| AhaTik_kacaurus_77b2d48a-6f7b-42da | 135 | -14.0 | 4.1 | -2.1 | 20.0 | 3.0 | 5.8 | [133.02, 1.67] | 0 | - |
| AhaTik_kacaurus_8b5df92b-b513-4987 | 150 | -13.8 | 4.1 | -1.9 | 18.4 | 2.8 | 6.0 | [147.3, 1.74] | 0 | 2.11 |
| AhaTik_kacaurus_8e754a24-f0a8-4e80 | 89 | -13.9 | 3.3 | -2.1 | 17.9 | 2.5 | 3.4 | [85.55, 2.88] | 0 | - |
| AhaTik_kacaurus_a3bf889d-4a87-4690 | 133 | -14.1 | 3.6 | -2.0 | 19.9 | 2.9 | 5.9 | [129.76, 2.33] | 0 | - |
| AhaTik_kacaurus_abf8fb0e-5a4c-4f51 | 382 | -14.0 | 3.6 | -1.8 | 18.6 | 2.9 | 8.2 | [379.78, 1.06] | 0 | - |
| AhaTik_kacaurus_b6fa4e3d-c3ed-4898 | 120 | -14.1 | 3.7 | -1.9 | 18.8 | 2.4 | 4.5 | - | 0 | - |
| AhaTik_kacaurus_c373d940-e359-43bc | 167 | -14.1 | 3.9 | -1.7 | 18.0 | 2.3 | 7.5 | [165.26, 1.05] | 0 | - |
| AhaTik_kacaurus_c3ca6f3f-5587-481a | 116 | -13.8 | 4.0 | -2.1 | 16.8 | 3.3 | 3.6 | [113.5, 2.4] | 0 | - |
| AhaTik_kacaurus_d625afb7-d26c-41ec | 454 | -14.1 | 3.8 | -1.9 | 18.4 | 2.4 | 5.2 | - | 0 | 2.34 |
| AhaTik_kacaurus_e1c80cfa-2f9b-4927 | 148 | -13.9 | 3.8 | -1.1 | 17.4 | 2.9 | 11.8 | [136.96, 0.84] | 0 | - |
| AhaTik_kacaurus_f8bf7f4e-e984-4d3d | 53 | -14.0 | 8.3 | -0.3 | 19.0 | 6.2 | 3.4 | - | 4 | - |
| AhaTik_kacaurus_faf6bea0-6daf-4e0f | 76 | -13.4 | 3.0 | -1.1 | 23.7 | 3.1 | 8.7 | [73.63, 1.96] | 0 | 2.04 |
| Every Memory Has a Price | 78 | -14.1 | 1.9 | -2.0 | 12.2 | 2.4 | 0.0 | - | 0 | - |
| He Could Spot Winning Tickets Just | 63 | -14.0 | 2.1 | -2.0 | 14.9 | 3.7 | 0.0 | - | 0 | 3.65 |
| How One Cart Stopped an Entire Arm | 67 | -14.1 | 2.9 | -2.0 | 13.5 | 3.2 | 0.0 | - | 0 | 3.51 |
| How a Mirror Rigged a Horse Race | 64 | -14.0 | 2.6 | -2.1 | 15.2 | 3.9 | 0.0 | - | 0 | - |
| The Job Nobody Wants in Japan | 61 | -14.1 | 1.8 | -2.1 | 15.8 | 3.3 | 0.0 | - | 0 | - |
| The Pink Prison Cell Experiment | 65 | -14.2 | 2.2 | -1.9 | 15.2 | 3.6 | 0.0 | - | 0 | 3.63 |
| The Town Built Around a Button | 66 | -14.1 | 1.8 | -2.2 | 14.5 | 2.6 | 0.0 | - | 0 | 3.74 |
| This Shape Saved Roller Coasters | 63 | -14.0 | 1.7 | -2.1 | 17.2 | 3.5 | 0.0 | - | 0 | 3.75 |
| What the Grave Bell Really Meant | 60 | -14.0 | 2.3 | -1.9 | 15.2 | 3.1 | 0.0 | - | 0 | - |
| Why Cashiers Keep Winning The Lott | 58 | -15.1 | 2.0 | -3.5 | 14.1 | 3.0 | 0.0 | - | 0 | - |
| Why Drivers Started Filming The Ro | 62 | -14.1 | 2.2 | -1.9 | 14.1 | 3.2 | 0.0 | - | 0 | 3.82 |
| Why Perfect Railroads Don't Work | 65 | -14.1 | 3.2 | -2.2 | 17.0 | 3.9 | 0.0 | - | 0 | - |
| Why Sailors Carried Storm Oil | 65 | -14.0 | 2.4 | -2.1 | 14.2 | 3.7 | 0.0 | - | 0 | 3.82 |
| Why the Second Draw Always Wins | 56 | -14.0 | 1.7 | -2.4 | 15.2 | 3.0 | 0.0 | - | 0 | 3.9 |
| ep3_mix | 97 | -15.9 | 3.4 | -6.7 | 27.6 | 11.0 | 0.0 | - | 8 | 2.4 |
