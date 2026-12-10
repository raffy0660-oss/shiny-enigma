# Dr. Timo — catatan serah-terima (WIP)

Brief asli: `assets/Dr_Timo_Claude_Code_Prompt.docx` (karakter 3D orisinal, Blender, jaket cokelat, kemeja krem,
celana cargo, sneakers, jam tangan eksperimental, 8 ekspresi, showcase 4 sudut).
**Arah terbaru dari user:** buang kesan "absurd/aneh", buat lebih **friendly** (stylized, bukan semi-realistis),
nada **animasi, matte, tidak glossy**, dan model **ringan** supaya render cepat.

## Cara jalan
Blender 5.3.1 sebagai modul Python (download.blender.org diblokir, PyPI terbuka):
```
python3 -m venv /tmp/venv && /tmp/venv/bin/pip install bpy numpy pillow
cd dr-timo/scripts && /tmp/venv/bin/python test_head.py -- Neutral front   # atau: 34 / side, dan nama ekspresi
```
Render Cycles CPU + OIDN denoise: ~10 detik/frame (720x810, 20 sampel, adaptive, 3 bounce, view transform Standard).

## File
- `scripts/common.py` helper (loft, material, numpy util) · `scripts/studio.py` lampu/kamera/render
- `scripts/head.py` kepala: cube-sphere 36 cuts (~8.5k vert), lubang+kantung mata & mulut, bola mata prosedural
  (iris amber-teal), gigi/lidah, telinga, 9 shape key (`Blink, Curious, Surprised, Shocked, Confused, Excited, Worried, Laughing`)
- `scripts/test_head.py` render uji kepala · `renders/wip_head_*.png` hasil terakhir
- `../time-traveler/` = prototipe Three.js "Kala" (ditinggalkan, jangan di-commit `node_modules`)

## Bug yang sudah ditemukan & diperbaiki (jangan diulang)
1. Semua shape key dibuat dengan `value=1.0` -> wajah hancur. Sekarang `value=0`.
2. `conform()` (kulit membungkus bola mata) menarik titik **belakang kepala** ke depan -> permukaan dobel. Sekarang hanya `y < -0.04`.
3. Bump hidung saling menumpuk (tip maju 43 mm) -> amplitudo dikecilkan.
4. Parameter `narrow` bibir salah satuan (meter) -> sudah dikoreksi.
5. Ukuran kuad: `cuts=62` ≈ 1,75 mm (berat), `cuts=36` ≈ 3 mm (cukup).

## Sisa masalah di kepala (lanjutkan dari sini)
- Tepi alis & bibir masih bergerigi (warna dari vertex color pada resolusi 3 mm). Pilihan: alis sebagai mesh terpisah
  (loft pipih) + shape key sendiri, atau subdivide 1x sebelum mengecat warna.
- Bibir terlalu pucat; mata sedikit melotot (turunkan `EHU`, besarkan iris/kelopak); kepala masih agak lonjong.
- Belum ada rambut. Belum diuji tiap ekspresi secara visual (cek satu per satu setelah nilai key = 0).

## Rencana berikutnya
Badan (Skin modifier dari kerangka titik, ~1.78 m, kepala ~6.5–7 head) -> jaket (skin lebih tebal + V-opening, kerah, saku, ritsleting,
manset), kemeja krem, celana cargo, sneakers, jam tangan (cincin kuningan + inti teal menyala) -> rambut berantakan (lock pipih meruncing,
cokelat tua) -> armature + weight envelope (tanpa auto-weight) -> showcase: depan, 3/4, samping, belakang + lembar ekspresi -> simpan `blend/timo.blend`.

## Riset singkat
- Blender Studio facial rigging memakai shape key + driver; ada skrip `shapekeys_automatic_driver_assignment.py` di kursus mereka (belum dicek isinya).
  https://studio.blender.org/training/facial-rigging/local-controls/ · https://studio.blender.org/blog/proposal-facial-rigging-with-shape-keys
- Alur stylized resmi: https://studio.blender.org/training/stylized-character-workflow/ — topologi harus final sebelum bikin shape key.
- Cycles: adaptive sampling + noise threshold 0.1–0.001 jadi tuas utama; denoise menggantikan sampel tinggi.
  https://docs.blender.org/manual/en/dev/render/cycles/render_settings/sampling.html
- Base mesh gratis (CC0, belum diverifikasi isinya): https://opengameart.org/content/base-rigged-stylized-humanoid-character-yw
