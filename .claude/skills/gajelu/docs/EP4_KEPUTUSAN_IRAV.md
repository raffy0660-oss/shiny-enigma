# Keputusan Irav untuk ep4 "Berburu Harta Karun" (2 Des 2026)

Berlaku untuk semua staf. Menimpa storyboard bila bertabrakan.

1. Format 9:16 vertikal 1080x1920 (storyboard yang menulis 16:9 salah).
2. Pembuka Part 1: tidak ada gudang. Satria sudah di rumah, bingung, mengangkat dan memandangi botol berisi peta, lalu membukanya.
3. "Pemilik rumah" (1 baris Part 1): pakai model Pak Amba (amba.glb), tapi label caption BUKAN "PAK AMBA". Label peran saja, gaya Kacaurus: "PEMILIK RUMAH".
4. Cahaya: gaya Kacaurus (sore hangat, rim lavender, bayangan biru-lavender di bawah rambut/kepala/badan seperti ep3 terbaru), bukan siang netral.
5. Penutup: "BERSAMBUNG..." di akhir Part 1 dan Part 2 ditahan 3 s; foto di akhir Part 3 ditahan 4 s.
6. Warna caption: Mawar pink, Ucup ungu.
7. Ajakan teman-teman (Part 1 S4): di rumah Satria, di teras atau di depan toko Bu Wati.
8. VO Part 3 ±105 s: "Cup" (caption tulis "Cup").
9. Irav akan mengirim foto/video acuan air terjun.
10. Render 1080x1920 (bukan 2K).
11. Pohon beringin tinggi 9 m (buildBeringin({height: 9})), bukan 14 m.
12. Cahaya ep3 (versi terbaru) MASIH TERLALU TERANG dan kurang tenang warnanya: JANGAN dijadikan acuan untuk ep4. Ep3 dibiarkan apa adanya. Acuan cahaya ep4 = video Kacaurus langsung: bayangan dibuat seperti cahaya biru (shadow = cahaya berwarna biru, bukan abu/gelap), warna oranye terang tapi tidak menyakitkan mata dan tetap tenang. Resep ep4 dibuat ulang dari pengukuran Kacaurus, bukan dari TUNE ep3.
13. Air terjun: Irav suka hasil uji #1 (terutama sunset/sinar). Sekitar air terjun TIDAK boleh polos: harus terasa benar-benar di tengah hutan (pohon, semak, pakis, batu, akar, liana, kabut, burung/serangga halus bila perlu), air terjun di pusatnya.
14. Waktu hari di rangkaian hutan: mulai PAGI (cahaya pagi dingin-lembut), pelan-pelan berubah menjadi SORE; saat tiba di air terjun, cahaya sore dibuat PEAK (golden hour terbaik: sinar tembus pepohonan dan kabut, tirai air menyala hangat, bayangan biru-lavender), paling indah tepat di air terjun. Transisi halus dan deterministik (fungsi dari t), tetap gaya Kacaurus tenang (lihat nomor 12).
15. Bila ada layar grup WhatsApp di ep4 (belum ada di naskah/storyboard saat ini, tapi ep3 punya layar WA), nama kontak Mawar ditulis "Mawar My Bini 💕💕" (emoji love, dua buah). Pakai di semua tempat nama Mawar tampil di layar WA (daftar anggota, nama pengirim, bubble pesan).

## Koreksi kamera Part 1 (Irav, 2 Des) — berlaku untuk SEMUA part
16. Kamera Part 1 "seperti video dokumentasi, bukan sinematografi profesional". Ganti gaya: sinematik.
17. Setiap kali SATU orang bicara, kamera closeup ke karakter yang bicara (potong/geser ke pembicara berikutnya mengikuti VO; wide hanya untuk establishing dan aksi kelompok).
18. HOOK (awal): zoom perlahan ke setengah badan Satria yang mengangkat botol/peta (medium/waist-up, bukan wide).
19. Saat dua orang berinteraksi/bicara, mereka HARUS saling berhadapan (badan + kepala menghadap lawan bicara). Bug nyata: Satria menghadap sebaliknya saat bicara dengan Ucup.

## Status 3 Des: render Part 1 v4 DITUNDA (Irav punya proyek lebih genting: animasi iman/islam/ihsan)
Lanjutkan besok: cd /root/gajelu && nohup bash scripts/render_ep4.sh 1 3 > /tmp/ep4p1.log 2>&1 &  (resumable; 1014/4541 frame sudah ada di out/ep4_p1_frames_1080x1920; server: bash scripts/serve.sh 8771). Audio v2 siap: out/ep4_p1_audio.wav; lalu bash scripts/mux_ep4.sh 1. Part 2: scene sebagian ada (web/ep4/p2_*.js), tunggu kamera/gerak v4 diterapkan.
20. (3 Des) Saat karakter menghadap ke lawan bicara: JANGAN memiringkan/membungkuk badan (lean/tilt). Cukup kepala saja yang berputar (neck/head yaw), atau badan ikut berputar (yaw pinggul/tulang belakang, tetap tegak). Tidak ada kemiringan badan ke samping/depan hanya untuk menoleh. Berlaku untuk Ep4 dan seterusnya.
21. (4 Des) EPISODE BERIKUTNYA (Part 3 Ep4 dan seterusnya; Part 1–2 tidak diubah): kamera JANGAN sering pindah/potong. Alasan Irav: render 24 fps sehingga banyak glitch (lompatan/judder/kedip) pada potongan & gerak kamera. Target: shot lebih panjang (median >= 4 s; <= ~14 shot/menit, bukan 28), banyak shot statis atau drift sangat pelan (push-in <= 2%/s, tanpa pan cepat), potong hanya pada gantian pembicara penting/insert benda yang perlu; satu shot boleh memuat 2 kalimat/dua pembicara (two-shot/OTS) bila mereka berhadapan; gerak kamera dengan easing halus dan kecepatan rendah agar tidak judder di 24 fps (hindari gerak 1–3 px/frame lambat yang berkedip: pakai gerak >= 0.5 px/frame atau diam); hindari jolt kecil, whip, shake; jangan bergerak sambil memotong. Tetap: closeup pembicara bila potong, hook zoom, WA.

## Keputusan gaya (5 Des) — berlaku untuk Ep5 dan seterusnya
22. Narator-sentris vs dialog: TERGANTUNG episode (Irav putuskan per naskah).
23. Kartu judul 0–1 s di awal episode: DIPAKAI.
24. JEDA BEAT: Irav mengirim VO TANPA jeda; Claude (produser) yang menyisipkan jeda sendiri dan memotong-motong sendiri (peta waktu VO->timeline seperti proyek Iman). Aturan: jeda di batas frasa/kalimat (tidak memotong kata), VO tidak dipercepat/diubah isinya; 2–3 jeda beat per menit (gambar ditahan lalu potong ke closeup reaksi, jeda 0.5–1.2 s), jeda terpanjang (~1.15 s) di 30% terakhir (sebelum punchline/akhir); catat tiap jeda (posisi VO asli, panjang) di dokumen analisa episode; ambience/musik tetap berjalan di jeda.
25. Perata level VO (leveler) disetujui untuk mix berikutnya (tidak mengubah isi/ timing).
Prioritas Irav: isi video (bayangan, cahaya, aksi, konteks) lebih dulu daripada audio. Sample 5–10 s 'pembenaran semua' diminta setelah analisis selesai.
26. (5 Des) Cahaya/bayangan: Irav lebih suka tampilan SEBELUM (default saat ini, golden hour hangat keunguan) daripada preset ?look=k2 (lebih kuning/terang). JANGAN pakai look=k2 sebagai default. Tetap boleh perbaikan kecil hanya jika Irav minta. Sample 'pembenaran' memakai cahaya default.
