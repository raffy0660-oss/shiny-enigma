# Keputusan Irav — film "Tiga Unsur dalam Satu Cahaya" (3 Des)
1. 16:9 1920x1080, voxel GajeLu, VO Siti 132.44 s (naskah+storyboard di iman/bahan).
2. Intro (sebelum narasi "Pagi itu..."): referensi video Drive "VID-20261203-WA0014(1).mp4" (iman/ref/intro_ref.mp4): intro logo SMA NEGERI 1 DAMPIT, KAB. MALANG — partikel bokeh gelap, ledakan asap, logo perisai biru-merah-bintang emas-tangan-buku muncul, asap/cahaya. Irav: buat intro serupa tapi LEBIH BAGUS, dibuat dengan skill remotion-best-practices. Lalu masuk narasi.
3. Aset sekolah + isi kelas dibuat (art director).
4. Setiap kali karakter MUNCUL PERTAMA KALI: overlay nama yang keren di badan mereka (label 3D menempel di badan/anchored, animasi masuk, hilang setelah ~2 s).
5. GURU = model baru "Bu Tuha" (iman/raw/BuTuha/*.glb, dikirim Irav 3 Des); amba TIDAK dipakai.
6. Aturan kamera: resep-kamera-ep4 (closeup pembicara, 1 kalimat = 1 shot), tangan memegang benda benar, kaki menapak tanah, saling berhadapan saat bicara.
7. Gerakan karakter SMOOTH seperti Mawar (motions/mawar_motions.glb), crossfade halus, tanpa pop.
8. Kamera setara sinematografi profesional (resep-kamera-ep4.md + web/gjcam.js, v4 Part 1 sebagai contoh yang sudah diperbaiki), BUKAN gaya dokumentasi ep4 versi pertama: closeup pembicara, 1 kalimat = 1 shot, insert, push-in halus.
9. Setiap karakter harus punya MULUT yang jelas dan lip-sync.
10. JEDA VO DIPERBOLEHKAN (Irav 3 Des) khusus film ini: bila ada momen visual yang perlu waktu (aksi/insert/reaksi) tapi VO sudah habis, SISIPKAN jeda hening pendek di batas kalimat (VO tetap utuh, tidak dipotong/dipercepat; hanya ditunda). Jangan sering; hanya yang benar-benar perlu (kira-kira 3–5 tempat, 0.5–1.5 s). Catat tiap jeda di docs/IMAN_ANALISA.md bagian 'Jeda' (pos VO asli, panjang), dan semua timing audio/caption/lip-sync memakai peta waktu VO->timeline (t_video = t_vo + total jeda sebelum t_vo). Ambience/musik tetap berjalan di jeda (tidak hening total).
11. Keputusan default saya (belum dibantah Irav): ekor teks penutup 4.5 s; label guru 'BU TUHA' + 'Guru PAI'; siswa berdiri mengelilingi meja.
