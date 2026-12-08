# Ep2 "Viral Banget" (Kampung GajeLu - Misi Jadi Terkenal 2) - catatan produksi (8 Des 2026)

Dibuat dalam satu sesi malam (Irav tidur; kuasa penuh: "potong-potong, volume VO, hasil terbaik"). Naskah: `terkenal/ep2/NASKAH_EP2_PARAGRAF.md`. VO: ElevenLabs Irav 150,674 s (`terkenal/audio2/vo_ep2_raw.mp3`).

## Alur kerja (ulang dari nol)
1. Model (tidak ada di git): `PROYEK GAJELU.zip` di Drive (Satria, Ucup, Adit, Ibu Wati, Reyhan, Budi, Mawar, lingkungan) -> `npx gltfpack -si 0.07 -noq` ke `web/lo/*.glb` (Tuan Buas + Koh Wilim dari 7z Irav: `-si 0.028`, 4,9 jt -> 137 rb segitiga) dan `web/tripo_env/*.glb` (10 aset rumah/pohon/pos/tiang; lembar aset umkm/jalanan tidak ada -> `gjtripo.js` kini melewati aset yang hilang). Kit Blender `web/assets`, `web/motions/mawar_motions.glb`, `web/lo/{mawar,kucing,...}` ada di `repo_lengkap_shiny-enigma.zip` (Drive).
2. Data VO: ASR Whisper (sherpa-onnx dari GitHub release; HuggingFace diblokir) per segmen hening -> `terkenal/ep2/vo_asr_segs.json`; `python3 -I scripts/tk2_align.py` mencocokkan naskah (98 % kata) -> `terkenal/ep2_{words,spk,env}.json`. Waktu video = waktu VO (tanpa jeda sisipan).
3. Halaman: `bash scripts/build_tk2.sh` -> `web/terkenal_ep2.html` = `_head5` + `_tk2_a` + `_main20_a` (helper) + `_tk2_b` + `tk/p3core` + `tk2/sets.js` + `tk2/sets2.js` + `tk2/s*.js` + `_tk2_z`. Scene: s01 hook, s02 jalan+Bu Wati+ember, s05 ruang TV (kacamata, nabrak pintu), s06 helikopter, s07 Tuan Buas+5 miliar, s08 bau+Koh Wilim, s09 rebutan+makan, s10 pintu+Diamond Play Button, s11 patah hati, s12 bisik Adit, s13 ngitung+mimpi, s14 meja+pengumuman, s15 badai+hujan+BYUR+BERSAMBUNG; s97 pratinjau, s98 klip HP "Ucup jatuh" (t >= 900/1000 supaya tidak ada caption).
4. Uji cepat: `PORT=8771 node tools/terkenal/rpc.cjs terkenal_ep2.html "w=540&h=960" /tmp/rpc &` memuat halaman SEKALI (±100 s) lalu `bash scripts/rpc.sh '{"frames":[12.0,14.5],"prefix":"out/r"}'` (+ `"cam":[x,y,z,tx,ty,tz,fov]`, `"after":"js"`), `python3 -I tools/terkenal/sheet.py out/r out/sheet.jpg 6 0.5 12.0 14.5` untuk contact sheet. JANGAN buka 2 halaman sekaligus: 1 halaman = ±7 GB (OOM 15 GB).
5. Klip HP: frame 96 x 540x960 di `web/terkenal/clips/ucup/` dirender dari scene s98 lewat rpc (kamera tripod, Ucup tersandung kabel jatuh ke ember). Counter penonton: `UCUP_VIEWS(t)` di `tk2/s01.js` (melewati 10.000.000 di 2,06 s), digambar di `gjtk_screens.js` (`VIDEO_META.ucup.views`).
6. Render: `bash scripts/render_tk2.sh 250` (1 worker, 3736 frame 1080x1920, ±4,2 s/frame, resumable, halaman dimuat ulang tiap 250 frame). Audio: `python3 -I sfxtk/mix_tk_ep2.py` (-14 LUFS, TP <= -3). Mux: `bash scripts/mux_tk2.sh` -> `out/ep2_final_1080x1920.mp4`.

## Wajah baru (jrig.js `FACES`, gaya 'beam' + opsi baru)
- Tuan Buas: mata biru-abu, alis cokelat tebal, senyum lebar bergigi (ref MrBeast 3D Irav); skala 1,92. Koh Wilim: mata SIPIT (`sipit:true`, kelopak tebal, celah putih tipis), senyum tertutup kecil (`defMouth:'smile'`), 'happy/laughing' = tawa lebar; skala 1,66 (topi ayam menyatu dengan model).
- Opsi baru `drawBeam0`: `iris, browCol, browH, browW, browY, dark, lip, lidH, sipit, defMouth`.

## Pelajaran
- Karakter chibi pendek (Bu Wati: pusat wajah y ≈ 0,94): konter warung 0,78 m; bingkai kamera pakai `fcp(C)` = pusat bidang wajah (`faceFrame`), bukan Head + offset.
- Kamera "depan wajah" sering terhalang lawan bicara: pakai `CUW(C,t0,t1,{az})` (arah absolut) dan OTS dengan `back >= 1.5`.
- `doorStop()` warung: hitung di bingkai induk (bukan `hinge.localToWorld` setelah engsel diputar).
- Kubah langit harus OPAQUE (ShaderMaterial, renderOrder -9); material `transparent` digambar setelah semua benda dan menutup layar.
- GTAO + uap/hujan/debu: patch `ao._overrideVisibility` (sudah di `_tk2_a.js`).
