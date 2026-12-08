# Ep2 (REWORK) "Viral Banget… Tapi Cuma Mimpi" (Satria Pengen Terkenal, bagian 2 dari 3)

**Status (8 Des 2026 malam): Ep2 SELESAI dibuat sekali jalan (VO Irav 150,7 s, 15 scene, render 1080x1920, audio -14 LUFS): lihat `docs/PELAJARAN_TERKENAL_EP2.md`. Hasil: `out/ep2_final_1080x1920.mp4`.**
Cerita Ep2 yang lama sudah dihapus. Jangan dipakai lagi.

## Mulai dari sini (untuk sesi baru)
Perintah awal yang disarankan:
> Baca `.claude/skills/gajelu/terkenal/ep2/README.md`, `NASKAH_EP2_PARAGRAF.md`, `NASKAH_EP2_REWORK.md` dan `.claude/skills/gajelu/docs/TERKENAL_EP2_ASET.md`. Lanjutkan Ep2. Jawab dalam Bahasa Indonesia. Pakai skill three.js sebelum membuat aset 3D (`threejs-aaa-graphics-builder`), jangan membuat dari kotak-kotak.

## File di folder ini
- `NASKAH_EP2_PARAGRAF.md`: naskah terbaru, narasi + dialog, tag ekspresi detail (siap rekam VO).
- `NASKAH_EP2_LENGKAP.md`: versi per baris, tag sederhana. `NASKAH_EP2_SATU_PARAGRAF.md`: seluruhnya satu paragraf.
- `NASKAH_EP2_REWORK.md`: naskah + rencana shot (S1-S15) + daftar aset + pertanyaan terbuka.
- `KONSEP_REWORK_EP2_EP3.docx` / `.txt`: konsep dari Irav (sumber utama; di akhir .txt ada catatan update Irav).
- `aset/`: lembar render aset (`ASET_EP2_RINGKASAN.jpg` + `sheet_*.jpg`).

## Keputusan Irav (jangan dibalik tanpa diminta)
- Ep2 diceritakan NYATA, tanpa kata mimpi/ketiduran/bangun. Twist (mimpi) baru di awal Ep3.
- Hook: "Video Ucup jatuh kemarin: sepuluh juta penonton." Nama: MrBeast = **Tuan Buas**, Willie Salim = **Koh Wilim** (model 3D dibuat Irav sendiri).
- Tuan Buas datang naik helikopter menanyakan Ucup, menawarkan kolaborasi + **5 miliar tunai**. Saat itu bau menyengat dari warung sebelah: **Koh Wilim masak 1000 kg gorengan**, juga ingin kolaborasi. Ucup direbutkan.
- Tuan Buas membawa **Diamond Play Button** dipakai buat ganjal pintu warung. Satria bisik ke Adit; Adit: Play Button dari subscriber, bukan dari like.
- Satria naik ke atas meja mau umumkan Ucup kolaborasi dengan siapa; langit cerah mendadak biru pekat, hujan deras. Satria TETAP berdiri; kamera zoom out kencang, orang-orang sibuk lari, lalu zoom in pelan ke wajah bingung: "Kok... kok... basah banget?" lalu byur, BERSAMBUNG.
- "Ucup selalu mendokumentasikan": cukup SATU kalimat narasi (setelah Koh Wilim masak): "Anehnya, di saat-saat kayak gini, Ucup selalu ngerekam..." Bukan teks layar, bukan gaya rekaman HP.
- Rasio narasi:dialog ±70:30. Mawar/Reyhan/Budi/bodyguard tidak ada di Ep2 (hapus semua cerita lama).
- Ep3 frame akhir: Satria bingung karena video itu ada di akun YouTube Ucup.

## Aset 3D (tahap 1, selesai, dokumentasi di `docs/TERKENAL_EP2_ASET.md`)
Helikopter, wajan raksasa + gorengan + minyak + tungku, Diamond Play Button, koper uang, meja warung, hujan deras. API: `web/gjterkenal2.js`. Uji: `web/terkenal_ep2_props.html`.
Setup lingkungan render: `cd .claude/skills/gajelu && npm install three@0.186.0 && ln -sfn ../node_modules web/node_modules && mkdir -p node_modules && ln -sfn $(readlink -f /opt/node22/lib/node_modules/playwright) node_modules/playwright && ln -sfn $PWD /root/gajelu && bash scripts/serve.sh 8771`, lalu `PORT=8771 node tools/terkenal/shot.cjs terkenal_ep2_props.html out.jpg "sheet=heli&w=540&h=405"`.

## Yang masih harus dikerjakan (urut)
1. **Dari Irav:** model 3D Tuan Buas dan Koh Wilim (glb/7z), jawaban: judul tampilan ("Viral Banget" atau tetap), sengatan listrik Ucup cukup di luar layar, "video itu" di frame akhir Ep3 itu video apa (saran: rekaman Satria mengigau soal jadi manajer), sumber suara 6 tokoh (ElevenLabs kuota habis di sesi lalu).
2. **Aset sisa:** warung Koh Wilim (bangunan sebelah warung Bu Wati), gerobak (jika masih dipakai), lapangan kampung, transisi langit cerah -> biru pekat, perbaikan Diamond Play Button (lebih banyak facet tajam seperti referensi), pintu helikopter bisa dibuka.
3. VO, `peta_waktu.json`, analisa shot (pola `docs/TERKENAL_EP1_ANALISA.md`).
4. Scene di `web/tk/` (mulai `s13.js`, jangan menyentuh Ep1), kamera hook bergerak dari awal, QA (qaScan, popscan, glitch.py, footqa, penetrasi), audio -14 LUFS, render resumable `scripts/render_terkenal.sh`, overlay BYUR + BERSAMBUNG (Remotion greenscreen).
5. Pastikan perbaikan AO (sembunyikan sprite/transparan dari pass GTAO) diterapkan juga di `_head5.js` bila scene memakai uap/kaca/api sprite.

## Catatan token (penting)
Pembuatan aset 3D paling boros karena banyak putaran coba-lihat. Hemat: beri referensi gambar di awal, kumpulkan koreksi dalam SATU pesan, batasi putaran perbaikan 1-2, turunkan resolusi pratinjau, mulai sesi baru (riwayat panjang ikut terbawa setiap giliran).

## Repo
Repo `raffy0660-oss/shiny-enigma` berstatus PUBLIK. Branch kerja: `ccr-18aecdd8-4lj9b8`. File besar yang sengaja tidak ikut (ada di Drive Irav): model `.glb`, `analisa_ref/`, rekaman suara, `tv_clip.mp4`. Zip lengkap: `repo_lengkap_shiny-enigma.zip` di Drive.
