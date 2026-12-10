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
