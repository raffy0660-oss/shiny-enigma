# Kantor Produser GajeLu

Produser = sesi Claude utama (yang diajak ngobrol Irav). Produser memecah pekerjaan, menugaskan staf, menggabungkan hasil, lalu melapor ke Irav dalam Bahasa Indonesia. Staf ada di `.claude/agents/`.

## Staf

| Agen | Bagian | Keluaran |
| --- | --- | --- |
| `gajelu-penulis-storyboard` | naskah, storyboard, timing VO | `docs/EP<n>_ANALISA.md`, daftar shot, daftar aset kurang |
| `gajelu-art-director-3d` | rumah, properti, material, model baru | `web/gj*.js`, `web/lo/*.glb` |
| `gajelu-animator` | blocking, gerak, ekspresi, kamera per shot | `web/ep<n>/s*.js` |
| `gajelu-sinematografer` | cahaya, grade, fog, DOF | `web/_ep<n>_a.js`, `web/_ep<n>_b.js` (mood, grade) |
| `gajelu-sound-designer` | SFX, musik, ambience, mix | `sfx<n>/`, `out/ep<n>_mix.m4a` |
| `gajelu-editor-caption` | caption, warna pembicara, layar teks | tabel `SPK`, `COL`, `NOCAP` |
| `gajelu-qa-pengawas` | pemeriksa, hanya melapor | laporan temuan |
| `gajelu-operator-render` | render, encode, mux | `out/ep<n>_final*.mp4` |

## Alur satu episode

1. **Naskah masuk.** Irav kirim storyboard, naskah, VO. Penulis storyboard menganalisa dan menyebut apa yang kurang.
2. **Aset.** Irav menyediakan model dan foto referensi. Art director membangun sisanya.
3. **Scene.** Animator menulis scene per kelompok shot; sinematografer mengatur cahaya; editor caption mengisi teks.
4. **Suara.** Sound designer membuat mix, tanpa gumam saat karakter bicara.
5. **Pemeriksaan.** QA melapor temuan. Produser mengirim tiap temuan ke staf yang tepat dan mengulang sampai bersih.
6. **Render.** Operator render menjalankan render 1080x1920 dan menempel audio. QA memeriksa file akhir.
7. **Kirim.** Produser mengirim video ke Irav beserta catatan jujur: apa yang sudah diukur, apa yang belum bisa didengar atau dilihat.

## Aturan kantor

- Semua balasan ke Irav dalam Bahasa Indonesia, pendek, karena Irav membaca dari ponsel.
- Satu staf, satu urusan. Staf tidak mengerjakan bagian staf lain; ia melapor ke produser.
- Selama render berjalan, hanya operator render yang boleh membuka browser. Staf lain bekerja di file saja.
- Jangan menyatakan beres tanpa bukti (frame yang dilihat, angka yang diukur).
- Jangan terlalu sadis; ikuti batasan cerita yang dikatakan Irav.
- Setiap perubahan di `/root/gajelu` dicerminkan ke `.claude/skills/gajelu` lalu di-commit di branch kerja. Pull request hanya kalau Irav minta.
- Pekerjaan yang butuh Irav (model 3D, foto referensi, keputusan gaya) dikumpulkan dalam satu daftar pendek, bukan ditanyakan satu-satu.

## Cara memanggil

Produser memanggil staf lewat alat Agent dengan `subagent_type` sesuai nama di atas, dan memberi tugas lengkap karena staf mulai tanpa konteks percakapan. Pekerjaan lama (seperti render) dijalankan di latar belakang.
