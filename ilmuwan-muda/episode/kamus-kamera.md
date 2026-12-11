# Kamus Kamera — hasil bedah 14 video referensi (inggris, ±1 menit, 9:16)

Sumber: folder "Referensi Detektif" (video kacaurus tidak dipakai). Analisis: optical flow per 2 frame
(zoom, geser, miring) + contact sheet 1 fps + strip 5–10 fps di momen penting.

## Angka kunci
| Ukuran | Nilai |
|---|---|
| Kamera diam total | **cuma 16%** waktu. Sisanya selalu gerak: pelan 29%, sedang 24%, cepat 31% |
| Arah zoom | push-in (maju) **54%** frame vs pull-out (mundur) 23% → default kamera = *mendekat* |
| Push-in tipikal | ±1,9 detik, total ×1,5 (±×1,25 per detik) |
| Easing push-in | 42% cepat→pelan, 32% pelan→cepat, 26% rata — campur, gak monoton |
| Roll (miring) | ±50% frame kamera ikut miring pelan (1–3°), sesekali 8–15° di momen kacau |
| Ganti gambar | tiap ±1,3 detik (median); shot panjang 5–14 detik cuma buat "perjalanan" kamera |
| Subtitle | **satu kata** besar putih ber-outline hitam, di tengah agak bawah (±57% tinggi layar) |

## 12 gerakan yang dipakai (dan kapan)
1. **Push-in pelan ke karakter** — dasar semua kalimat. Tiap kalimat baru, kamera mendekat ±×1,3.
2. **Punch-in (zoom cepat 0,2–0,4 dtk)** — kata kunci / punchline / reaksi kaget. Sering ke wajah full layar.
3. **Lunge lewat kepala (foreground wipe)** — kamera nyelonong melewati kepala karakter, kepala menutup layar, lalu buka di close-up benda yang dia pegang. Ganti shot tanpa cut.
4. **Insert close-up benda** — benda penting (alat, kertas, jam) dapat shot sendiri, sering dari atas (top-down) atau super dekat dengan latar blur.
5. **Ikuti objek (tracking)** — kamera nempel ke benda yang bergerak (percikan api di sumbu → menuju klimaks).
6. **Crane naik ke langit/gedung** → *dissolve* → **crane turun** di tempat baru, langsung meluncur ke karakter. Pola pindah lokasi.
7. **Pull-out ke udara (god's-eye)** — dari karakter mundur jauh sampai terlihat peta/kota. Buat "ini ternyata terjadi di mana-mana / skala besar".
8. **Establishing lebar + sapuan** — buka lokasi baru: lebar, kamera nyapu samping, berhenti di karakter.
9. **Low angle** — karakter yang sombong/berkuasa/percaya diri difoto dari bawah.
10. **Roll/miring (dutch)** — tegang, kacau, atau ada yang salah: kamera miring 8–15° sambil maju.
11. **Shake + retak** — benturan/ledakan/marah: getar singkat + efek retakan/serpihan.
12. **Dissolve bergerak** — perpindahan halus 0,2–0,3 dtk, kedua shot tetap bergerak saat bercampur (gak pernah fade diam).

## Aturan cahaya (ikut cerita)
- Tiap lokasi punya warna dominan sendiri (biru malam, pink, emas). Ganti mood = ganti warna.
- Momen penting: sekitar gelap, satu sumber cahaya kuat (lampu gantung, objek menyala).
- Klimaks: cahaya **memuncak** (objek makin terang, bloom) lalu dipotong ke shot tenang.

## Ritme satu video
`hook 0–3 dtk (aksi aneh + punch-in)` → `setup cepat, shot 1–2 dtk` → `tegang: kamera makin dekat + miring, lampu turun`
→ `klimaks: tracking objek + cahaya memuncak` → `rilis: pull-out lebar / tenang` → `punchline terakhir: punch-in wajah`.

## Penerapan ke mesin kita
Latar 3D three.js + Rafi 2D → semua gerakan di atas bisa, dengan batas: putar kamera mengitari Rafi maks ±30°
(lebih dari itu perlu gambar samping/belakang). Gerakan disimpan per shot sebagai: posisi/target awal-akhir, easing, roll, shake, transisi.

## Bagian 2 — bedah ZOOM (strip frame per 0,1–0,25 dtk dari 9 momen zoom terkuat)
Momen: Mirror 52.6 (terbang rumput→kaca pembesar), Mirror 18.8 (iris teropong), Railroads 8.9 (terbang gurun→stasiun),
Japan 24.9 (masuk layar HP), Memory 0.0 (push meja + insert top-down), Pink 39.2 (pull-out awan), Second Draw 44.4 (keluar dari lubang),
Mirror 12.3 (lewat kepala → masuk monokel), Storm Oil 19.0 (ikut kait terbang).

Temuan utama — "zoom" mereka hampir gak pernah zoom lensa, tapi **kamera beneran terbang**:
1. **Dolly, bukan FOV.** Kamera maju fisik → ada paralaks: rumput/kepala/awan lewat dekat lensa dan blur. FOV hampir tetap (lensa agak lebar).
2. **Rendah & cepat lalu ngerem.** Terbang setinggi rumput/atap, makin cepat (blur gerak kuat), lalu ngerem halus (expo-out) persis jadi close-up karakter pas kata kunci.
3. **Zoom tembus benda (portal).** Kamera masuk ke benda bulat/berlubang (kaca pembesar, teropong, layar HP, lubang, jendela) sampai benda menutup layar → keluar di adegan baru. Kebalikannya: mulai dari dalam lubang gelap lalu mundur keluar.
4. **Lewat kepala.** Kamera nyelonong melewati kepala karakter (kepala jadi wipe gelap di depan lensa) menuju benda yang dia pegang.
5. **Ikut benda.** Kamera nempel ke benda yang dilempar/terbang (kait, pulpen) satu tarikan tanpa cut, melengkung, lalu mendarat di close-up.
6. **Insert = DOF tipis.** Close-up benda (kartu, kertas) dari atas, pinggir frame blur (tilt-shift) + vinyet gelap.
7. **Pull-out god's-eye.** Dari gedung naik jauh sampai peta, awan lewat di depan lensa, lalu nukik lagi ke lokasi lain.
8. **Iris/lingkaran.** Pindah adegan lewat lingkaran yang menyempit/melebar (teropong, lensa).
9. **Blur gerak + over-exposure** saat transisi cepat (layar memutih/bloom sesaat).

Aturan buat mesin kita:
- Gerak kamera = jalur spline 3D (titik-titik), kecepatan diatur kurva (expo-in → expo-out), FOV cuma koreksi kecil.
- Tiap lokasi baru dibuka dengan terbang rendah / crane + paralaks benda depan, ditutup dengan portal ke lokasi berikutnya.
- Motion blur radial/arah sesuai kecepatan kamera; DOF aktif di insert & close-up wajah.

## Bagian 3 — kurva zoom per frame (optical flow, tiap frame, sumber asli 30 fps)
Semua 14 video referensi **30 fps** (tidak ada 60 fps asli). Kurva dihitung per frame: `tools/zoomcurve.py` (divergensi radial = zoom per frame).
Angka = skala per frame (0.05 = +5%/frame ≈ ×4,4 per detik).

| Momen | Pola kecepatan zoom (per frame) | Durasi |
|---|---|---|
| Mirror 12.3 (lewat kepala → monokel) | 0.04 → **0.12 puncak di frame 5–6** → turun 0.07 → 0.01 | ±1 dtk, pukulan di 0,2 dtk pertama |
| Storm Oil 19.0 (ikut kait) | 0 → naik halus → **0.09 puncak di frame ±24** → turun | ±1 dtk, **ramp lambat, rem mendadak** |
| Mirror 52.6 (rumput → kaca pembesar) | 0.00 (diam 1 dtk) → **0.05 tiba-tiba** → 0.02 lalu burst kedua 0.05 | 2 dtk, 2 burst |
| Railroads 8.9 | 0 lama → 0.01–0.02 merambat → **0.04 plateau 8 frame** → turun | 1,8 dtk |
| Japan 24.9 (masuk layar HP) | 0.05 di frame 6 → 0.02 plateau → **negatif −0.02** (mundur kecil = overshoot) | 1 dtk |
| Second Draw 44.3 (keluar lubang) | **0.06 di frame 0 → decay eksponensial** ke 0 | 0,8 dtk |
| Memory 0.0 | merambat 0.01–0.02 selama 1,5 dtk lalu **mundur −0.02** | 1,6 dtk |

Aturan yang bisa dipakai langsung:
1. **Zoom = ledakan**, bukan gerak konstan: diam dulu (0 zoom) → burst 0,3–0,8 dtk → decay. Rata-rata 40% shot gak zoom sama sekali.
2. **Tiga bentuk kurva**: (a) punch: lonjakan di frame 0–6 lalu decay eksponensial (kata kunci), (b) ramp: naik lambat 0,7 dtk lalu rem tiba-tiba (ikut benda), (c) double-burst: dua lonjakan berjarak ±0,4 dtk.
3. **Overshoot balik**: sehabis push-in, kamera sedikit mundur (−1–2%/frame) beberapa frame = terasa "mendarat" (pegas).
4. Kecepatan puncak 0.04–0.12/frame → ×3–×8 dalam 0,5 dtk. Jauh lebih agresif dari kamera kita sekarang (×1,25/dtk).
5. Karena sumber 30 fps, gerak cepat terlihat patah → di video kita **render 60 fps + motion blur** supaya zoom cepat tetap halus.
